const GUARDADOS = ['./', 'manifest.json', 'icone.png', 'icone-192.png'].map(a => new URL(a, location).pathname);
const abrir = () => caches.open('controle');

addEventListener('install', e => { skipWaiting(); e.waitUntil(abrir().then(c => c.addAll(GUARDADOS))); });
addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('fetch', e => {
  const { origin, pathname } = new URL(e.request.url);
  if (e.request.method !== 'GET' || origin !== location.origin || !GUARDADOS.includes(pathname)) return;
  e.respondWith(fetch(e.request).then(r => {
    const copia = r.clone();
    if (r.ok) e.waitUntil(abrir().then(c => c.put(pathname, copia)));
    return r;
  }, () => caches.match(pathname)));
});
