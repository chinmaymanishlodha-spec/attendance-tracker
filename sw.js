/* Service worker — offline support for Attendance & Salary Tracker */
const CACHE = 'attendance-tracker-v2';

// Same-origin assets that make up the app shell.
const CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './favicon-32.png'
];

// Cross-origin runtime dependency (Tailwind Play CDN).
const TAILWIND = 'https://cdn.tailwindcss.com';

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(CORE);
    // Cache the CDN script with no-cors so it's available offline.
    try { await cache.add(new Request(TAILWIND, { mode: 'no-cors' })); } catch (e) { /* ignore */ }
    self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  event.respondWith((async () => {
    const cached = await caches.match(req, { ignoreSearch: true });
    if (cached) return cached;

    try {
      const res = await fetch(req);
      // Cache successful same-origin and the Tailwind CDN responses for next time.
      if (res && (res.ok || res.type === 'opaque')) {
        const url = new URL(req.url);
        if (url.origin === self.location.origin || req.url.startsWith(TAILWIND)) {
          const cache = await caches.open(CACHE);
          cache.put(req, res.clone());
        }
      }
      return res;
    } catch (err) {
      // Offline + not cached: for page navigations, fall back to the app shell.
      if (req.mode === 'navigate') {
        const shell = await caches.match('./index.html');
        if (shell) return shell;
      }
      throw err;
    }
  })());
});
