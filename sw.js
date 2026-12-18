const CACHE_NAME = 'stanley-hide-seek-v15';
const ASSETS = [
  './',
  './index.html',
  './join.html',
  './game.html',
  './capture.html',
  './chat.html',
  './pixel.css',
  './config.js',
  './store.js',
  './stanley-map.jpg',
  './manifest.json'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (
    req.url.includes('firebasedatabase.app') ||
    req.url.includes('arcgisonline.com') ||
    req.url.includes('tile.openstreetmap.org') ||
    req.url.includes('nominatim.openstreetmap.org') ||
    req.url.includes('api.qrserver.com')
  ) {
    return;
  }
  e.respondWith(
    fetch(req).catch(() => caches.match(req))
  );
});
