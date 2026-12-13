const CACHE_NAME = 'jazzcash-offline-v3';

const CORE_FILES = [
  '/',
  '/index.html',
  '/receipt.html',
  '/statement.html',
  '/manifest.json',
  '/1.mp3',
  '/100.png',
  '/111.png',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
  'https://cdn.tailwindcss.com',
  'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'
];

// Install: Cache all core files immediately
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.allSettled(
        CORE_FILES.map((url) => cache.add(url).catch(() => {}))
      );
    })
  );
  self.skipWaiting();
});

// Activate: Clean old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Fetch: CACHE-FIRST for instant speed + offline support, with background update
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  // Skip Firebase realtime DB API calls from cache
  if (event.request.url.includes('firebaseio.com')) return;

  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && (networkResponse.status === 200 || networkResponse.type === 'opaque')) {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return networkResponse;
        })
        .catch(() => cached || caches.match('/index.html'));

      // Return cached instantly if available (0ms load + works offline!)
      return cached || networkFetch;
    })
  );
});
