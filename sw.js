/* 30 Minutes Out: keeps the page on the device so it opens offline */
const CACHE = 'cp30-v4';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.add(new Request('./', {cache:'reload'}))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('cp30-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if(e.request.mode !== 'navigate') return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const saved = await c.match('./');
    const fresh = fetch(e.request).then(r => { if(r.ok) c.put('./', r.clone()); return r; });
    if(!saved) return fresh;
    e.waitUntil(fresh.catch(() => {}));
    return saved;
  }));
});
