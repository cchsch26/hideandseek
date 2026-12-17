const CACHE_NAME = 'stanley-hide-seek-v2';
const ASSETS = [
  './',
  './index.html',
  './join.html',
  './game.html',
  './capture.html',
  './rules.html',
  './css/pixel.css',
  './js/config.js',
  './js/store.js',
  './manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = event.request.url;
  if (url.startsWith('http') && (
    url.includes('arcgisonline') ||
    url.includes('firebasedatabase.app') ||
    url.includes('firebaseio') ||
    url.includes('fonts.googleapis') ||
    url.includes('qrserver.com')
  )) {
    event.respondWith(fetch(event.request).catch(() => caches.match(event.request)));
    return;
  }
  event.respondWith(caches.match(event.request).then((cached) => cached || fetch(event.request)));
});
