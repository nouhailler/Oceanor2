/**
 * Service Worker pour Oceanor (PWA Offline First)
 * Version 4.0 - Détection iframe & nettoyage automatique preview
 */

const CACHE_VERSION = 'oceanor-v4-cleanup';
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const DATA_CACHE = `${CACHE_VERSION}-data`;

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(keys.map((k) => caches.delete(k)));
    }).then(() => {
      // Sur les domaines de preview AI Studio et dev, désinscrire immédiatement
      if (
        self.location.hostname.includes('run.app') ||
        self.location.hostname === 'localhost' ||
        self.location.hostname.includes('webcontainer')
      ) {
        return self.registration.unregister();
      }
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Ne JAMAIS intercepter en dev, preview AI Studio (run.app), localhost, requêtes non-GET ou scripts internes
  if (
    request.method !== 'GET' ||
    url.protocol.startsWith('chrome-extension') ||
    url.hostname === 'localhost' ||
    url.hostname.includes('run.app') ||
    url.pathname.startsWith('/@') ||
    url.pathname.startsWith('/src') ||
    url.pathname.startsWith('/node_modules') ||
    url.pathname.startsWith('/_aistudio') ||
    url.searchParams.has('v') ||
    url.searchParams.has('t')
  ) {
    return;
  }

  // Requêtes API ou NOAA (Network First avec fallback Cache)
  if (url.pathname.startsWith('/api/') || url.hostname.includes('coastwatch.pfeg.noaa.gov')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(DATA_CACHE).then((cache) => {
              cache.put(request, copy);
            });
          }
          return response;
        })
        .catch(() => {
          return caches.match(request).then((cached) => {
            if (cached) return cached;
            return new Response(JSON.stringify({
              offline: true,
              message: 'Mode hors-ligne actif. Données non disponibles en cache.'
            }), {
              status: 503,
              headers: { 'Content-Type': 'application/json' }
            });
          });
        })
    );
    return;
  }

  // Actifs statiques de production (Stale-While-Revalidate avec fallback réseau direct garanti)
  event.respondWith(
    caches.match(request).then((cached) => {
      const fetchPromise = fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const copy = networkResponse.clone();
            caches.open(STATIC_CACHE).then((cache) => {
              cache.put(request, copy);
            });
          }
          return networkResponse;
        })
        .catch(() => cached || new Response('Hors-ligne', { status: 503 }));

      return cached || fetchPromise;
    })
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
