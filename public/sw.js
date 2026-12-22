
const CACHE_NAME = 'expense-tracker-shell-v1';

const APP_SHELL = [
  '/',
  '/index.html',
  '/pwa-192.png',
  '/pwa-512.png',
  '/apple-touch-icon.png',
  '/favicon-32.png'
];

// Install: cache the application shell.
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(APP_SHELL);
    })
  );

  self.skipWaiting();
});

// Activate: remove older application caches.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name.startsWith('expense-tracker-') && name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    })
  );

  self.clients.claim();
});

// Fetch: handle application navigation and static assets.
self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);

  // Only handle GET requests from this application.
  if (
    request.method !== 'GET' ||
    url.origin !== self.location.origin
  ) {
    return;
  }

  // Never intercept Firebase or other API requests.
  if (
    url.pathname.includes('/__/') ||
    url.pathname.includes('/api/') ||
    url.hostname.includes('firebase')
  ) {
    return;
  }

  // Navigation: network first, cached app shell as fallback.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();

            caches.open(CACHE_NAME).then((cache) => {
              cache.put('/index.html', copy);
            });
          }

          return response;
        })
        .catch(async () => {
          return (
            await caches.match('/index.html')
          ) || Response.error();
        })
    );

    return;
  }

  // Cache-first for same-origin static assets.
  if (
    ['script', 'style', 'image', 'font'].includes(request.destination)
  ) {
    event.respondWith(
      caches.match(request).then(async (cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse;
        }

        try {
          const response = await fetch(request);

          if (response.ok) {
            const copy = response.clone();

            const cache = await caches.open(CACHE_NAME);
            await cache.put(request, copy);
          }

          return response;
        } catch {
          return Response.error();
        }
      })
    );
  }
});
