/* O celular só oferece "Instalar aplicativo" se existir este arquivo respondendo pedidos.
   Ele guarda a casca (ícone, moldura) e NUNCA guarda o sistema em si: o sistema é sempre
   buscado ao vivo no Apps Script, para ninguém trabalhar com tela velha. */
const CASCA = 'mca-casca-1';
const DELA = ['./', './index.html', './manifest.json', './icone-192.png', './icone-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CASCA).then(c => c.addAll(DELA)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(l => Promise.all(l.filter(n => n !== CASCA).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(r => { const c = r.clone(); caches.open(CASCA).then(x => x.put(e.request, c)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
