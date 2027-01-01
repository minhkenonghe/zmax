// Giữ app mở được khi mất mạng. Có mạng thì lấy bản mới, không có thì dùng bản đã lưu.
const C = 'zmax-2', F = ['./', 'index.html', 'icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('zmax-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(C), old = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r });
    if (!old) return net.catch(() => c.match('index.html')); if (/\.(woff2|png)$/.test(e.request.url)) { net.catch(() => { }); return old }
    return Promise.race([net.catch(() => old), new Promise(r => setTimeout(() => r(old), 2500))]);
  })());
});
