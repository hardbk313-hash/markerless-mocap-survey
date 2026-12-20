/* 人工関節術後 リハビリ満足度アンケート — offline cache (scope = this folder only) */
const CACHE_PREFIX = 'markerless-mocap-survey-pwa-';
const CACHE = CACHE_PREFIX + 'v1-1';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './apple-touch-icon.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(CACHE_PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(req.mode === 'navigate' ? new Request(req, { cache: 'no-cache' }) : req);
      if (res && res.ok) { cache.put(req.mode === 'navigate' ? './index.html' : req, res.clone()).catch(() => {}); return res; }
      throw new Error('bad response');
    } catch (err) {
      if (req.mode === 'navigate') {
        const f = (await cache.match('./index.html')) || (await cache.match('./'));
        if (f) return f;
      }
      const hit = await cache.match(req, { ignoreSearch: true });
      return hit || Response.error();
    }
  })());
});
