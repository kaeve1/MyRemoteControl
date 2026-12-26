import assert from 'node:assert/strict';
import http from 'node:http';
import https from 'node:https';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync, spawn } from 'node:child_process';
import { renderSVG } from 'uqr';

const TV = '127.0.0.2', PORTA = 3999;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'controle-'));
const espera = ms => new Promise(r => setTimeout(r, ms));
const ate = async (cond, oque) => {
  for (let i = 0; i < 100; i++) { if (cond()) return; await espera(50); }
  assert.fail('não aconteceu a tempo: ' + oque);
};

const openssl = ['C:/Program Files/Git/usr/bin/openssl.exe', 'C:/Program Files/Git/mingw64/bin/openssl.exe'].find(fs.existsSync) ?? 'openssl';
execFileSync(openssl, ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '1', '-subj', '/CN=tv',
  '-keyout', path.join(dir, 'k.pem'), '-out', path.join(dir, 'c.pem')], { stdio: 'ignore', env: { ...process.env, MSYS_NO_PATHCONV: '1' } });

const recebido = [], conexoes = [], appsAbertos = [];
let permitir = false, socketTV;
const quadro = o => {
  const d = Buffer.from(JSON.stringify(o));
  return Buffer.concat([d.length < 126 ? Buffer.from([0x81, d.length]) : Buffer.from([0x81, 126, d.length >> 8, d.length & 255]), d]);
};
const rest = http.createServer((req, res) => {
  const id = req.url.split('/applications/')[1];
  if (!id) return res.end(JSON.stringify({ device: { type: 'Samsung SmartTV', id: 'uuid:teste', name: 'TV Teste', modelName: 'X', PowerState: 'on', wifiMac: 'AA:BB:CC:DD:EE:FF' } }));
  if (id !== '111299001912') { res.statusCode = 404; return res.end('{}'); }
  if (req.method === 'POST') appsAbertos.push(id);
  res.end(JSON.stringify({ id, name: 'YouTube' }));
}).listen(8001, TV);
const segura = https.createServer({ key: fs.readFileSync(path.join(dir, 'k.pem')), cert: fs.readFileSync(path.join(dir, 'c.pem')) }).listen(8002, TV);
segura.on('upgrade', (req, s) => {
  conexoes.push(new URL(req.url, 'https://tv').searchParams);
  s.write(Buffer.concat([
    Buffer.from('HTTP/1.1 101 Switching Protocols\r\nUpgrade: WebSocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' +
      createHash('sha1').update(req.headers['sec-websocket-key'] + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64') + '\r\n\r\n'),
    quadro(permitir ? { event: 'ms.channel.connect', data: { token: '12345678' } } : { event: 'ms.channel.unauthorized' }),
  ]));
  socketTV = s;
  s.on('error', () => {});
  let b = Buffer.alloc(0);
  s.on('data', d => {
    b = Buffer.concat([b, d]);
    while (b.length > 6) {
      let n = b[1] & 127, p = 2;
      if (n === 126) { n = b.readUInt16BE(2); p = 4; }
      if (b.length < p + 4 + n) return;
      const m = b.subarray(p, p + 4), texto = Buffer.from(b.subarray(p + 4, p + 4 + n).map((x, i) => x ^ m[i % 4]));
      if ((b[0] & 15) === 1) recebido.push(JSON.parse(texto));
      b = b.subarray(p + 4 + n);
    }
  });
});

const config = path.join(dir, 'config.json');
fs.writeFileSync(config, JSON.stringify({ ip: '127.0.0.1', id: 'outra' }));
const abrir = async () => {
  const s = spawn(process.execPath, ['--no-warnings', 'server.mjs'],
    { cwd: import.meta.dirname, env: { ...process.env, PORTA, CONFIG: config }, stdio: ['ignore', 'pipe', 'inherit'] });
  s.saida = String(await new Promise(r => s.stdout.once('data', r)));
  return s;
};
let servidor = await abrir();

const base = `http://127.0.0.1:${PORTA}`;
const pedir = async (acao, dados = {}, extra = {}) => {
  const r = await fetch(`${base}/api/${acao}`, { method: 'POST', headers: { 'content-type': 'application/json', ...extra }, body: JSON.stringify(dados), signal: AbortSignal.timeout(6000) });
  return { codigo: r.status, ...(await r.json() ?? {}) };
};
const params = () => recebido.filter(m => m.method === 'ms.remote.control').map(m => m.params);
let estado = {};

try {
  assert.equal((await pedir('tv', { ip: '8.8.8.8' })).codigo, 409, 'recusa IP de fora da rede');
  assert.equal((await pedir('tv', { ip: TV })).codigo, 200);
  const vivo = await fetch(`${base}/api/eventos`);
  (async () => { try { for await (const p of vivo.body) for (const l of Buffer.from(p).toString().split('\n\n')) if (l) estado = JSON.parse(l.slice(6)); } catch {} })();

  assert.equal((await pedir('tecla', { tecla: 'UP' })).codigo, 409, 'sem parear, não manda tecla');
  assert.equal((await pedir('conectar')).codigo, 409);
  await ate(() => estado.estado === 'negada', 'estado negada');
  permitir = true;
  assert.equal((await pedir('conectar')).codigo, 200);
  await ate(() => estado.estado === 'conectada', 'estado conectada');
  assert.equal(JSON.parse(fs.readFileSync(config)).token, '12345678');
  assert.ok(!JSON.stringify(estado).includes('12345678'), 'token não vai para a página');

  for (const t of ['1', '2', 'HOME', 'RETURN']) assert.equal((await pedir('tecla', { tecla: t })).codigo, 200);
  await ate(() => params().length === 4, 'quatro teclas');
  assert.deepEqual(params().map(p => p.DataOfCmd), ['KEY_1', 'KEY_2', 'KEY_HOME', 'KEY_RETURN']);
  assert.equal((await pedir('tecla', { tecla: 'FACTORY' })).codigo, 409, 'menu de fábrica bloqueado');

  recebido.length = 0;
  await pedir('texto', { texto: 'ação 123 ❤', primeiro: true });
  await pedir('concluir');
  await pedir('mover', { x: 12.6, y: -9999 });
  await pedir('clicar');
  await ate(() => params().length === 4, 'texto e touchpad');
  assert.equal(recebido[0].params.event, 'custom.remote.textReceived');
  const [texto, fim, mover, clique] = params();
  assert.equal(Buffer.from(texto.Cmd, 'base64').toString(), 'ação 123 ❤');
  assert.equal(fim.TypeOfRemote, 'SendInputEnd');
  assert.deepEqual(mover.Position, { x: 13, y: -400, Time: '0' });
  assert.equal(clique.Cmd, 'LeftClick');
  assert.equal((await pedir('app', { id: '111299001912' })).codigo, 200);
  assert.deepEqual(appsAbertos, ['111299001912']);
  assert.match((await pedir('app', { id: '999999' })).erro, /não está instalado/);
  assert.equal((await pedir('app', { id: '../../x' })).codigo, 409);

  assert.equal((await pedir('atalhos', { apps: [{ id: '111299001912', nome: ' YouTube ' }] })).codigo, 200);
  assert.deepEqual(JSON.parse(fs.readFileSync(config)).apps, [{ id: '111299001912', nome: 'YouTube' }]);
  assert.equal((await pedir('atalhos', { apps: [{ id: 'x', nome: '' }] })).codigo, 409);
  assert.match((await pedir('atalhos', { apps: Array(12).fill({ id: 'abc', nome: 'a' }) })).erro, /até 11/);

  socketTV.write(quadro({ event: 'ms.remote.imeStart' }));
  socketTV.write(quadro({ event: 'ms.remote.touchEnable' }));
  await ate(() => estado.campo && estado.cursor, 'campo de texto e ponteiro');
  const antes = conexoes.length;
  socketTV.destroy();
  await ate(() => conexoes.length > antes, 'reconexão');
  assert.equal(conexoes.at(-1).get('token'), '12345678');

  assert.equal((await fetch(`${base}/api/tecla`, { method: 'POST', body: '{"tecla":"UP"}' })).status, 415, 'site de fora barrado');
  const previa = origin => fetch(`${base}/api/tecla`, { method: 'OPTIONS', headers: { origin } });
  const nossa = await previa('https://kaeve1.github.io');
  assert.equal(nossa.status, 204, 'app instalado no Android pode mandar comandos');
  assert.equal(nossa.headers.get('access-control-allow-origin'), 'https://kaeve1.github.io');
  const outra = await previa('https://site-falso.com');
  assert.equal(outra.status, 415);
  assert.equal(outra.headers.get('access-control-allow-origin'), null, 'outros sites continuam barrados');
  const falso = await new Promise(r => http.get({ host: '127.0.0.1', port: PORTA, path: '/', headers: { host: 'site-falso.com' } }, x => { x.resume(); r(x.statusCode); }));
  assert.equal(falso, 403);
  assert.equal((await fetch(`${base}/config.json`)).status, 404, 'configuração não é pública');
  assert.equal((await fetch(`${base}/`)).headers.get('cache-control'), 'no-cache');
  const tipo = async (caminho, esperado) => {
    const r = await fetch(base + caminho);
    assert.equal(r.status, 200, caminho);
    assert.ok(r.headers.get('content-type').startsWith(esperado), caminho);
    return r;
  };
  await tipo('/sw.js', 'text/javascript');
  for (const filme of ['alta', 'larga']) await tipo(`/entrada-${filme}.mp4`, 'video/mp4');
  const { icons } = await (await tipo('/manifest.json', 'application/manifest+json')).json();
  for (const { src } of icons) await tipo(`/${src}`, 'image/png');
  const qr = await (await fetch(`${base}/qr`)).text();
  assert.ok(qr.includes('<svg') && /<code>http:\/\/[\d.]+:3999<\/code>/.test(qr) && !qr.includes('{{'), 'janela do QR code');
  const imagem = await fetch(`${base}/qr.svg`), endereco = imagem.headers.get('x-endereco');
  assert.equal(imagem.headers.get('content-type'), 'image/svg+xml');
  assert.equal(imagem.headers.get('cache-control'), 'no-store');
  assert.ok(qr.includes(`<code>${endereco}</code>`), 'mesmo endereço na janela e na imagem');
  assert.equal(await imagem.text(), renderSVG(endereco, { border: 4 }), 'a imagem guarda o endereço informado');
  const noCelular = await fetch(`${endereco}/`);
  assert.equal(noCelular.headers.get('cache-control'), 'max-age=31536000', 'o celular guarda a página para abrir com o servidor desligado');
  assert.ok(Date.parse(noCelular.headers.get('last-modified')), 'data da página, para o celular saber que mudou');
  assert.equal((await fetch(`${endereco}/api/sair`, { method: 'POST', headers: { 'content-type': 'application/json' } })).status, 404, 'só este PC fecha o programa');
  const velho = servidor;
  servidor = await abrir();
  assert.match(servidor.saida, /no ar/, 'abrir de novo assume a porta');
  await ate(() => velho.exitCode === 0, 'programa antigo fecha sozinho');
  assert.equal((await fetch(`${base}/qr.svg`)).status, 200, 'programa novo responde');
  console.log('Tudo certo.');
} finally {
  servidor.kill();
  rest.close(); segura.close();
  fs.rmSync(dir, { recursive: true, force: true });
}
process.exit(0);
