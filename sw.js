// Service worker: cache offline di tutta l'app. Incrementa VERSION quando modifichi i file.
const VERSION = 'cucina-d937b34f47';
const FILES = [
  './',
  './FARAONA/DASHBOARD-FARAONA.html',
  './FARAONA/assets/dish_final.jpg',
  './FIORI_DI_ZUCCA/DASHBOARD-FIORI-DI-ZUCCA.html',
  './FIORI_DI_ZUCCA/assets/dish_final.jpg',
  './FIORI_DI_ZUCCA/assets/ingredients_flatlay.jpg',
  './OLIVE/DASHBOARD-OLIVE.html',
  './POLLO_AL_CURRY/DASHBOARD-POLLO-AL-CURRY.html',
  './POLLO_AL_CURRY/assets/dish_final.jpg',
  './POLLO_AL_CURRY/assets/ingredients_flatlay.jpg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './index.html',
  './manifest.json',
  './versione.json'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('cucina-') && k !== VERSION).map(k => caches.delete(k)))) // solo le proprie: il dominio ospita altre app
      .then(() => self.clients.claim())
  );
});

// Rete prima (contenuti sempre aggiornati se online), cache come ripiego fuori rete.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (e.request.url.includes('versione.json')) return; // il controllo aggiornamenti non usa mai copie salvate
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }) // chiede sempre al sito: senza, il browser tiene la copia per 10 minuti
      .then(res => {
        const copy = res.clone();
        caches.open(VERSION).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
  );
});
