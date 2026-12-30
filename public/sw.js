/**
 * Service Worker pour Oceanor (PWA Offline First)
 * Version 4.0 - Détection iframe & nettoyage automatique preview
 */

const CACHE_VERSION = 'oceanor-v7';
const STATIC_CACHE = `${CACHE_VERSION}-static`;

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

  // Requêtes API : réseau uniquement, jamais servies depuis le cache du Service Worker.
  // La copie hors ligne est gérée par l'application (localStorage, src/services/api.ts), qui conserve
  // la date réelle de récupération et affiche « Copie locale ». Servir ici une réponse en cache avec
  // un statut 200 ferait passer des données anciennes pour fraîches (défaut corrigé en v3.1).
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(request).catch(
        () =>
          new Response(JSON.stringify({ success: false, offline: true, error: 'Hors ligne' }), {
            status: 503,
            headers: { 'Content-Type': 'application/json' }
          })
      )
    );
    return;
  }

  // Page HTML (navigation) : réseau d'abord, cache seulement hors ligne.
  // Servie depuis le cache, la page rechargée restait l'ancienne version après « Mettre à jour maintenant »,
  // qui annonçait alors de nouveau la mise à jour (PROD-08, 2026-12-30).
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const copy = networkResponse.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put('/', copy));
          }
          return networkResponse;
        })
        .catch(() => caches.match('/').then((cached) => cached || new Response('Hors-ligne', { status: 503 })))
    );
    return;
  }

  // Autres actifs statiques (fichiers /assets/ à nom versionné, icônes) : Stale-While-Revalidate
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
