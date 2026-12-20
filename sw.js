// Lanternfox: keeps the game on the phone so it opens with no signal. bc0e822c8c60 changes with every build.
const V = 'lanternfox-bc0e822c8c60';
const SHELL = ['./', 'manifest.webmanifest', 'fredoka.woff2', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('lanternfox-') && k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== self.location.origin) return;
  // the page itself: the newest copy when there is signal (so updates arrive), the kept copy when there is none
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then((res) => { if (res.ok && !res.redirected) { const copy = res.clone(); caches.open(V).then((c) => c.put('./', copy)); } return res; }).catch(() => caches.match('./').then((m) => m || Response.error())));
    return;
  }
  e.respondWith(caches.match(r, { ignoreSearch: true }).then((m) => m || fetch(r)));
});
