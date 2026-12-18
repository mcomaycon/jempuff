// Troque a versão ao publicar mudanças no jogo, para forçar a atualização do cache.
const VERSAO = 'JeMPuff-v13';
const CASCA = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/base.css',
  './css/minigames.css',
  './js/config.js',
  './js/persistencia.js',
  './js/regras.js',
  './js/desenho.js',
  './js/interface.js',
  './js/som.js',
  './js/resultado.js',
  './js/memoria.js',
  './js/caca.js',
  './js/bolhas.js',
  './js/pescaria.js',
  './js/minigames.js',
  './js/tema.js',
  './js/colecao.js',
  './js/pwa.js',
  './js/main.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(VERSAO)
      .then(cache => cache.addAll(CASCA))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(chaves => Promise.all(chaves.filter(c => c !== VERSAO).map(c => caches.delete(c))))
      .then(() => self.clients.claim())
  );
});

// Stale-while-revalidate: responde na hora com o cache e atualiza em segundo plano.
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;

  event.respondWith(
    caches.match(req).then(emCache => {
      const rede = fetch(req)
        .then(resp => {
          if (resp.ok) {
            const copia = resp.clone();
            caches.open(VERSAO).then(cache => cache.put(req, copia));
          }
          return resp;
        })
        .catch(() => emCache || caches.match('./index.html'));
      return emCache || rede;
    })
  );
});
