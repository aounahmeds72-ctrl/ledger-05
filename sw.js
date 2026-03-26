const CACHE = 'ledger-v2';
const ASSETS = ['./', './index.html', './style.css', './auth.js', './app.js', './supabase.js', './manifest.json'];

self.addEventListener('install',  e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  e.respondWith(caches.match(e.request).then(cached => {
    if (cached) return cached;
    if (e.request.method !== 'GET') {
      return fetch(e.request).catch(() => caches.match('./index.html'));
    }
    return fetch(e.request).then(r => {
      if (r && r.status === 200 && r.type !== 'opaque' && !r.bodyUsed) {
        const responseClone = r.clone();
        caches.open(CACHE).then(c => c.put(e.request, responseClone)).catch(() => {});
      }
      return r;
    }).catch(() => caches.match('./index.html'));
  }));
});
