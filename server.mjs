import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import net from 'node:net';
import dgram from 'node:dgram';
import { exec, spawn } from 'node:child_process';
import { renderSVG } from 'uqr';
import WebSocket from 'ws';

const PORTA = Number(process.env.PORTA) || 2027;
const pasta = new URL('./', import.meta.url);
const ARQUIVO = process.env.CONFIG || new URL('config.json', pasta);
const NOME = 'ControleCasa';
const PAGINA = 'https://kaeve1.github.io';

const TECLAS = new Set(('POWER HOME RETURN EXIT MENU SOURCE GUIDE INFO CH_LIST AMBIENT UP DOWN LEFT RIGHT ENTER ' +
  'VOLUP VOLDOWN MUTE CHUP CHDOWN PLAY_BACK PLAY PAUSE STOP REWIND FF RED GREEN YELLOW BLUE CAPTION PLUS100 ' +
  '0 1 2 3 4 5 6 7 8 9').split(' '));

const CATALOGO = ['3201907018807', '111299001912', '3201910019365', '3201606009684', '3201901017640',
  '3202301029760', '3201807016597', '3202010022079', '3201702011851', '3201512006963'];

const cfg = {
  apps: [
    { id: '3201907018807', nome: 'Netflix' },
    { id: '111299001912', nome: 'YouTube' },
    { id: '3201910019365', nome: 'Prime Video' },
    { id: '3201606009684', nome: 'Spotify' },
  ],
};
try { Object.assign(cfg, JSON.parse(fs.readFileSync(ARQUIVO, 'utf8'))); } catch { }
const salvar = () => fs.writeFileSync(ARQUIVO, JSON.stringify(cfg, null, 2));

class Aviso extends Error {}
const espera = ms => new Promise(r => setTimeout(r, ms));
const b64 = t => Buffer.from(t, 'utf8').toString('base64');
const privado = ip => net.isIPv4(ip) && /^(10|127|192\.168|172\.(1[6-9]|2\d|3[01]))\./.test(ip);
const redes = () => Object.values(os.networkInterfaces()).flat()
  .filter(r => r.family === 'IPv4' && !r.internal && privado(r.address));

const telas = new Set();
const estado = { estado: cfg.ip ? 'conectando' : 'sem-tv', cursor: false, campo: false };

function retrato() {
  const rede = (cfg.ip || '').replace(/\d+$/, '');
  const locais = redes().map(r => r.address);
  const boas = locais.filter(ip => ip.startsWith(rede));
  return {
    ...estado, nome: cfg.nome, ip: cfg.ip, apps: cfg.apps,
    enderecos: (boas.length ? boas : locais).map(ip => `http://${ip}:${PORTA}`),
  };
}
function mudar(novo) {
  Object.assign(estado, novo);
  const linha = `data: ${JSON.stringify(retrato())}\n\n`;
  for (const t of telas) t.write(linha);
}

async function info(ip, limite = 2500) {
  const r = await fetch(`http://${ip}:8001/api/v2/`, { signal: AbortSignal.timeout(limite) });
  const { device } = await r.json();
  if (!/samsung/i.test(device?.type ?? '')) throw new Error('não é uma TV Samsung');
  return device;
}

let ws = null;
let abrindo = null;
let listaDaTV = [];
const pronto = () => ws?.readyState === WebSocket.OPEN;

function conectar() {
  if (pronto()) return Promise.resolve();
  return abrindo ??= new Promise((ok, falha) => {
    mudar({ estado: 'conectando' });
    const token = cfg.token ? `&token=${encodeURIComponent(cfg.token)}` : '';
    const s = new WebSocket(`wss://${cfg.ip}:8002/api/v2/channels/samsung.remote.control` +
      `?name=${encodeURIComponent(b64(NOME))}${token}`,
    { rejectUnauthorized: false, perMessageDeflate: false });
    let conectou = false, acabou = false;
    const acabar = negada => {
      if (acabou) return;
      acabou = true;
      clearTimeout(limite);
      s.terminate();
      if (conectou) {
        if (ws === s) { ws = null; vigiar(); }
        return;
      }
      mudar({ estado: negada ? 'negada' : 'falhou' });
      falha(new Aviso(negada ? 'A TV não autorizou este controle.' : 'A TV não respondeu.'));
    };
    const limite = setTimeout(() => acabar(false), cfg.token ? 8000 : 60000);

    s.onopen = () => { if (!cfg.token) mudar({ estado: 'autorize' }); };
    s.onerror = () => {};
    s.onclose = () => acabar(false);
    s.onmessage = e => {
      if (acabou) return;
      let m;
      try { m = JSON.parse(e.data); } catch { return; }
      switch (m.event) {
        case 'ms.channel.connect':
          clearTimeout(limite);
          conectou = true;
          if (m.data?.token) { cfg.token = String(m.data.token); salvar(); }
          ws = s;
          mudar({ estado: 'conectada', cursor: false, campo: false });
          canal('ed.installedApp.get', 'host').catch(() => {});
          ok();
          break;
        case 'ms.channel.unauthorized':
        case 'ms.channel.timeOut':
          delete cfg.token;
          salvar();
          acabar(true);
          break;
        case 'ms.remote.imeStart': mudar({ campo: true }); break;
        case 'ms.remote.imeEnd': mudar({ campo: false }); break;
        case 'ms.remote.touchEnable': mudar({ cursor: true }); break;
        case 'ms.remote.touchDisable': mudar({ cursor: false }); break;
        case 'ed.installedApp.get':
          listaDaTV = (m.data?.data ?? []).map(a => ({ id: a.appId, nome: a.name }));
          break;
      }
    };
  }).finally(() => { abrindo = null; });
}

async function mandar(method, params) {
  if (!pronto()) {
    if (!cfg.token) throw new Aviso('A TV ainda não está pareada.');
    await conectar();
  }
  ws.send(JSON.stringify({ method, params }));
}
const remoto = params => mandar('ms.remote.control', params);
const canal = (event, to, data) => mandar('ms.channel.emit', { event, to, ...(data && { data }) });
const tecla = t => remoto({ Cmd: 'Click', DataOfCmd: `KEY_${t}`, Option: 'false', TypeOfRemote: 'SendRemoteKey' });

let vigiando = false;
let falhas = 0;
async function vigiar() {
  if (vigiando || abrindo || !telas.size || !cfg.ip) return;
  vigiando = true;
  try {
    const tv = await info(cfg.ip).catch(() => null);
    falhas = tv ? 0 : falhas + 1;
    if (abrindo) return;
    if (tv ? tv.PowerState === 'standby' : falhas > 1) {
      if (estado.estado !== 'desligada') mudar({ estado: 'desligada' });
      if (!tv && ws) { const s = ws; ws = null; s.close(); }
    } else if (tv && pronto()) {
      if (estado.estado !== 'conectada') mudar({ estado: 'conectada' });
    } else if (tv && cfg.token) {
      conectar().catch(() => {});
    } else if (tv && estado.estado !== 'negada') {
      mudar({ estado: 'parear' });
    }
  } finally { vigiando = false; }
}
setInterval(vigiar, 4000);

function acordar() {
  if (!cfg.mac) return;
  const mac = Buffer.from(cfg.mac.replace(/[^\da-f]/gi, ''), 'hex');
  const pacote = Buffer.concat([Buffer.alloc(6, 0xff), ...Array(16).fill(mac)]);
  for (const r of redes()) {
    const mascara = r.netmask.split('.');
    const todos = r.address.split('.').map((o, i) => (o | ~mascara[i]) & 255).join('.');
    const s = dgram.createSocket('udp4');
    s.on('error', () => {});
    s.bind(0, r.address, () => {
      s.setBroadcast(true);
      for (const destino of [todos, '255.255.255.255', cfg.ip]) s.send(pacote, 9, destino, () => {});
      setTimeout(() => s.close(), 1000);
    });
  }
}

async function energia() {
  if (!cfg.ip) throw new Aviso('Escolha uma TV primeiro.');
  let tv = await info(cfg.ip).catch(() => null);
  if (tv?.PowerState === 'on') return tecla('POWER');
  for (let i = 0; i < 4; i++) {
    acordar();
    await espera(1500);
    tv = await info(cfg.ip, 1500).catch(() => null);
    if (tv?.PowerState === 'on') return vigiar();
  }
  if (!tv) throw new Aviso('A TV não acordou pela rede. Ligue pelo botão dela.');
  await tecla('POWER');
}

async function procurar() {
  const prefixos = [...new Set(redes().map(r => r.address.replace(/\d+$/, '')))];
  const ips = prefixos.flatMap(p => Array.from({ length: 254 }, (_, i) => p + (i + 1)));
  const achadas = (await Promise.all(ips.map(ip => info(ip, 3500).then(d => ({ ip, d }), () => null)))).filter(Boolean);
  const mesma = achadas.find(a => a.d.id === cfg.id);
  if (mesma && mesma.ip !== cfg.ip) await escolher(mesma.ip);
  else if (achadas.length === 1 && !cfg.ip) await escolher(achadas[0].ip);
  return achadas.map(({ ip, d }) => ({ ip, nome: d.name, modelo: d.modelName }));
}

async function escolher(ip) {
  if (!privado(ip)) throw new Aviso('Esse IP não é da sua rede. Exemplo: 192.168.0.10');
  const tv = await info(ip, 4000).catch(() => { throw new Aviso('Nenhuma TV Samsung ligada nesse IP.'); });
  if (tv.id !== cfg.id) { delete cfg.token; listaDaTV = []; }
  Object.assign(cfg, { ip, id: tv.id, nome: tv.name, mac: tv.wifiMac });
  salvar();
  if (ws) { const s = ws; ws = null; s.close(); }
  mudar({ estado: 'parear' });
  if (cfg.token) conectar().catch(() => {});
}

async function abrirApp(id) {
  const r = await fetch(`http://${cfg.ip}:8001/api/v2/applications/${id}`,
    { method: 'POST', signal: AbortSignal.timeout(5000) }).catch(() => null);
  if (r?.ok) return;
  if (r?.status === 404) throw new Aviso('Esse app não está instalado na TV.');
  await canal('ed.apps.launch', 'host', { action_type: 'DEEP_LINK', appId: id, metaTag: '' });
}

async function instalados() {
  const doCatalogo = await Promise.all(CATALOGO.map(id =>
    fetch(`http://${cfg.ip}:8001/api/v2/applications/${id}`, { signal: AbortSignal.timeout(5000) })
      .then(async r => r.ok ? { id, nome: (await r.json()).name } : null).catch(() => null)));
  const porNome = new Map();
  for (const a of [...listaDaTV, ...doCatalogo.filter(Boolean), ...cfg.apps]) {
    if (![...porNome.values()].some(b => b.id === a.id) && !porNome.has(a.nome)) porNome.set(a.nome, a);
  }
  return [...porNome.values()].sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));
}

const idValido = id => typeof id === 'string' && /^[\w.-]{3,80}$/.test(id);
const passo = n => Math.max(-400, Math.min(400, Math.round(Number(n) || 0)));

const acoes = {
  tecla({ tecla: t }) {
    if (!TECLAS.has(t)) throw new Aviso('Tecla desconhecida.');
    return t === 'POWER' ? energia() : tecla(t);
  },
  async texto({ texto, primeiro }) {
    if (typeof texto !== 'string' || texto.length > 500) throw new Aviso('Texto longo demais.');
    if (primeiro) await canal('custom.remote.textReceived', 'broadcast');
    await remoto({ Cmd: b64(texto), DataOfCmd: 'base64', TypeOfRemote: 'SendInputString' });
  },
  concluir: () => remoto({ TypeOfRemote: 'SendInputEnd' }),
  mover: ({ x, y }) => remoto({
    Cmd: 'Move', Position: { x: passo(x), y: passo(y), Time: '0' }, TypeOfRemote: 'ProcessMouseDevice',
  }),
  clicar: () => remoto({ Cmd: 'LeftClick', TypeOfRemote: 'ProcessMouseDevice' }),
  app({ id }) {
    if (!idValido(id)) throw new Aviso('ID de app inválido.');
    return abrirApp(id);
  },
  instalados,
  atalhos({ apps }) {
    if (apps?.length > 11) throw new Aviso('Cabem até 11 apps. Tire um para colocar outro.');
    if (!Array.isArray(apps) ||
      !apps.every(a => idValido(a?.id) && typeof a.nome === 'string' && a.nome.trim() && a.nome.length <= 40)) {
      throw new Aviso('Confira o nome e o ID do app.');
    }
    cfg.apps = apps.map(({ id, nome }) => ({ id, nome: nome.trim() }));
    salvar();
    mudar({});
  },
  procurar,
  tv: ({ ip }) => escolher(String(ip).trim()),
  conectar() {
    if (!cfg.ip) throw new Aviso('Escolha uma TV primeiro.');
    return conectar();
  },
};

const ARQUIVOS = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/icone.png': ['icone.png', 'image/png'],
  '/icone-192.png': ['icone-192.png', 'image/png'],
  '/icone-mascara.png': ['icone-mascara.png', 'image/png'],
  '/entrada-alta.mp4': ['entrada-alta.mp4', 'video/mp4'],
  '/entrada-larga.mp4': ['entrada-larga.mp4', 'video/mp4'],
  '/sw.js': ['sw.js', 'text/javascript; charset=utf-8'],
  '/manifest.json': ['manifest.json', 'application/manifest+json'],
};

const servidor = http.createServer(async (req, res) => {
  const json = (codigo, dados) => {
    res.writeHead(codigo, { 'content-type': 'application/json' });
    res.end(JSON.stringify(dados ?? null));
  };
  const host = (req.headers.host ?? '').replace(/:\d+$/, '');
  if (host !== 'localhost' && !net.isIPv4(host)) return json(403, { erro: 'Endereço não permitido.' });

  if (req.headers.origin === PAGINA) {
    res.setHeader('access-control-allow-origin', PAGINA);
    res.setHeader('access-control-allow-headers', 'content-type');
    if (req.method === 'OPTIONS') return res.writeHead(204).end();
  }
  if (req.method === 'GET' && req.url === '/api/eventos') {
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' });
    res.write(`data: ${JSON.stringify(retrato())}\n\n`);
    telas.add(res);
    req.on('close', () => telas.delete(res));
    return vigiar();
  }
  if (req.method === 'GET' && (req.url === '/qr' || req.url === '/qr.svg')) {
    const endereco = retrato().enderecos[0], url = endereco ?? `http://localhost:${PORTA}`;
    if (req.url === '/qr.svg') {
      if (!endereco) return json(404, { erro: 'Este PC está sem rede.' });
      res.writeHead(200, { 'content-type': 'image/svg+xml', 'cache-control': 'no-store', 'x-endereco': url });
      return res.end(renderSVG(url, { border: 4 }));
    }
    const html = await fs.promises.readFile(new URL('qr.html', pasta), 'utf8');
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
    return res.end(html.replaceAll('{{URL}}', url).replace('{{QR}}', renderSVG(url, { border: 1 })));
  }
  if (req.method === 'GET') {
    const [arquivo, tipo] = ARQUIVOS[req.url.split('?')[0]] ?? [];
    const conteudo = arquivo && await fs.promises.readFile(new URL(arquivo, pasta)).catch(() => null);
    if (!conteudo) return json(404, { erro: 'Não encontrado.' });
    const guardar = /^(index|icone|entrada)/.test(arquivo) && !/^(localhost|127\.)/.test(host);
    const { mtime } = await fs.promises.stat(new URL(arquivo, pasta));
    res.writeHead(200, { 'content-type': tipo, 'cache-control': guardar ? 'max-age=31536000' : 'no-cache', 'last-modified': mtime.toUTCString() });
    return res.end(conteudo);
  }
  if (req.method !== 'POST' || req.headers['content-type'] !== 'application/json') return json(415, { erro: 'Use JSON.' });
  if (req.url === '/api/sair' && /^(::1|(::ffff:)?127\.)/.test(req.socket.remoteAddress)) {
    res.on('finish', () => process.exit(0));
    return json(200);
  }

  try {
    let corpo = '';
    for await (const parte of req) {
      corpo += parte;
      if (corpo.length > 10_000) return json(413, { erro: 'Pedido grande demais.' });
    }
    const nome = req.url.replace('/api/', '');
    if (!Object.hasOwn(acoes, nome)) return json(404, { erro: 'Ação desconhecida.' });
    json(200, await acoes[nome](JSON.parse(corpo || '{}') ?? {}));
  } catch (e) {
    if (!(e instanceof Aviso)) console.error(e);
    json(e instanceof Aviso ? 409 : 500, { erro: e instanceof Aviso ? e.message : 'Algo deu errado. Tente de novo.' });
  }
});

function abrirJanela() {
  if (!process.argv.includes('--abrir')) return;
  const url = `http://localhost:${PORTA}/qr`;
  const edge = `${process.env['ProgramFiles(x86)']}\\Microsoft\\Edge\\Application\\msedge.exe`;
  if (fs.existsSync(edge)) spawn(edge, [`--app=${url}`, '--window-size=440,740'], { detached: true, stdio: 'ignore' }).unref();
  else exec(`start "" ${url}`);
}
let tentativas = 0;
servidor.on('error', async e => {
  const jaAberto = e.code === 'EADDRINUSE';
  if (jaAberto && tentativas++ < 10) {
    const saiu = await fetch(`http://localhost:${PORTA}/api/sair`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, signal: AbortSignal.timeout(3000),
    }).then(r => r.ok, () => tentativas > 1);
    if (saiu) return setTimeout(() => servidor.listen(PORTA), 300);
  }
  if (jaAberto) abrirJanela();
  console.log(jaAberto ? `O MyRemote já está aberto em http://localhost:${PORTA}` : e.message);
  process.exit(jaAberto ? 0 : 1);
});
servidor.listen(PORTA, () => {
  console.log('\n  MyRemote no ar. Deixe esta janela aberta.\n');
  console.log(`  Neste PC:    http://localhost:${PORTA}`);
  for (const url of retrato().enderecos) console.log(`  No celular:  ${url}  (mesmo Wi-Fi)`);
  if (!cfg.ip) procurar().catch(() => {});
  abrirJanela();
});
