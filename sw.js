const CACHE_NAME = 'jazzcash-offline-v2';

const CORE_FILES = [
  '/',
  '/index.html',
  '/receipt.html',
  '/statement.html',
  '/bill-payments.html',
  '/history.html',
  '/mobile-load.html',
  '/profile.html',
  '/offline.html',
  '/manifest.json',
  '/1.mp3',
  '/100.png',
  '/111.png'
];

// Install: Har file ko alag save karega taake kisi 1 file ke error se offline fail na ho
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

// Activate: Purana cache saaf karega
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

// Fetch: Net ho to live laaye + cache update kare; net na ho to offline cache se chalaye
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const clone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return networkResponse;
      })
      .catch(() => {
        return caches.match(event.request, { ignoreSearch: true }).then((cached) => {
          return cached || caches.match('/index.html');
        });
      })
  );
});
