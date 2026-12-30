// internetsiz açılış: şifreli sayfanın son hali telefonda durur. İnternet varsa her zaman yenisi alınır. Kayıtlar ve eşitleme buradan geçmez.
const AD = 'es-1', FONT = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(AD).then(c => c.addAll(['/es/', '/es/ikon.png', '/es/ikon-180.png'].map(u => new Request(u, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('es-') && k !== AD).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), font = FONT.includes(u.origin); if (e.request.method !== 'GET' || !font && !(u.origin === location.origin && u.pathname.startsWith('/es/') && !u.pathname.startsWith('/es/yds'))) return;
  const anahtar = font ? e.request.url : u.origin + u.pathname;
  e.respondWith((async () => { const c = await caches.open(AD), eski = await c.match(anahtar); if (font && eski) return eski;
    const ag = fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') e.waitUntil(c.put(anahtar, r.clone())); return r; }); if (!eski) return ag;
    return Promise.race([ag.then(r => r.ok ? r : eski, () => eski), new Promise(r => setTimeout(r, 3000, eski))]); })());
});
