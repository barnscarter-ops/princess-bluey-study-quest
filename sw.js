// Service Worker - Princess Bluey's Study Quest
// Caches all app files so it works OFFLINE on a Chromebook

const CACHE_NAME = 'princess-bluey-study-quest-v2';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.json',
  './icon.svg',
  './images/birdie.jpg',
  './images/birdie-bed.jpg',
  './images/birdie-held.jpg',
  './images/birdie-up.jpg',
  './images/small-birdie.jpg',
  './images/maverick.jpg',
  './images/maverick-cone.jpg',
  './images/maverick-creep.jpg',
  './images/maverick-pose.jpg',
];

// Install: cache all assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// Activate: clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      );
    })
  );
  self.clients.claim();
});

// Fetch: serve from cache, fall back to network
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => {
      return cached || fetch(event.request).then((response) => {
        // Cache new responses too
        if (response && response.status === 200 && event.request.method === 'GET') {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return response;
      }).catch(() => {
        // If both cache and network fail, serve cached index.html
        return caches.match('./index.html');
      });
    })
  );
});
