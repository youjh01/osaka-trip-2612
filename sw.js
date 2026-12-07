// 오프라인용 서비스워커: 앱 파일은 미리 저장, 지도 타일은 본 것만 저장
const V = 'osaka-guide-v7';
const SHELL = ['./', './index.html', './data.js?v=7', './secret.js?v=7', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css', 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {}))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== 'tiles').map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.hostname.includes('arcgisonline.com')) {
    e.respondWith(caches.open('tiles').then(async c => { const hit = await c.match(e.request); if (hit) return hit;
      try { const r = await fetch(e.request); if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; } catch (_) { return hit || Response.error(); } }));
    return;
  }
  if (u.origin === location.origin || u.hostname === 'unpkg.com') {
    // 네트워크 우선(최신 정보), 실패하면 저장본
    e.respondWith(fetch(e.request, u.origin === location.origin ? { cache: 'no-cache' } : {}).then(r => { const cp = r.clone(); caches.open(V).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request).then(h => h || caches.match('./index.html'))));
  }
});
