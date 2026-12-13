/* HalalCheck – offline app shell. Bump VERSION when files change. */
const VERSION = 'halalcheck-v1.0.0';
const SHELL = ['./', 'index.html', 'manifest.json', 'icon.svg', 'js/data-ingredients.js', 'js/data-products.js', 'js/analyser.js', 'js/app.js'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // OCR CDN & Open Food Facts go straight to network
  // network-first so updates show immediately; fall back to cache offline
  e.respondWith(fetch(e.request).then((r) => { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request).then((r) => r || caches.match('index.html'))));
});
