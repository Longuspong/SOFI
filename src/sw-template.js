/* Service Worker (Review A5). Vorlage: Platzhalter füllt vite.config.ts beim Bauen.
   - Alle Dateien des Builds werden beim Installieren abgelegt → Spiel startet ohne Netz.
   - Seitenaufruf: erst Netz, sonst Ablage. Übrige Dateien: erst Ablage, sonst Netz.
   - Neue Version wartet, bis das Spiel „SKIP_WAITING“ schickt (Hinweis „Neue Version – neu laden“). */
const VERSION = '__VERSION__';
const FILES = __FILES__;
const CACHE = 'xarc-' + VERSION;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('xarc-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (e) => {
  if (e.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put('./', copy));
          return res;
        })
        .catch(() => caches.match('./', { cacheName: CACHE }).then((r) => r || caches.match('./'))),
    );
    return;
  }
  e.respondWith(caches.match(req, { cacheName: CACHE, ignoreSearch: true }).then((r) => r || fetch(req)));
});
