/* Second visits: files that carry a version, and photos, come from the phone itself.
   Pages always come fresh from the internet. The 3D tour keeps its own way of loading.
   To switch this off for everybody: publish this file with only the two lines marked OFF. */
const BOX = 'kbic-files-1', DAY = 864e5, MOST = 260;
self.addEventListener('install', () => self.skipWaiting()); /* OFF */
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('kbic-files-') && n !== BOX).map((n) => caches.delete(n)))).then(() => self.clients.claim()))); /* OFF: caches.keys().then(k => k.forEach(n => n.startsWith('kbic-files-') && caches.delete(n))); registration.unregister() */
async function keep(box, req, res) {
  if (!res || res.status !== 200 || res.type !== 'basic') return;
  await box.put(req, res);
  if (Math.random() < 0.05) { const all = await box.keys(); await Promise.all(all.slice(0, Math.max(0, all.length - MOST)).map((r) => box.delete(r))); }
}
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range') || r.cache === 'reload' || r.cache === 'no-store') return;
  if (u.pathname.startsWith('/assets/tour/') || !u.pathname.startsWith('/assets/')) return;
  const dated = /^[0-9a-f]{8,}[a-z]?$/.test(u.searchParams.get('v') || ''), photo = /\.(avif|webp|jpe?g|png|svg|woff2)$/.test(u.pathname);
  if (!dated && !photo) return;
  e.respondWith((async () => {
    let box, hit;
    try { box = await caches.open(BOX); hit = await box.match(r); } catch (x) { return fetch(r); }
    if (hit) {
      if (!dated && Date.now() - Date.parse(hit.headers.get('date') || 0) > DAY) e.waitUntil(fetch(r.url, { cache: 'no-cache' }).then((n) => keep(box, r, n)).catch(() => {}));
      return hit;
    }
    const n = await fetch(r); e.waitUntil(keep(box, r, n.clone()).catch(() => {})); return n;
  })());
});
