/* Service worker: เก็บหน้าเว็บไว้ในเครื่องให้เปิดเร็ว (ข้อมูลยายังดึงจาก Google Sheets ทุกครั้ง) */
const CACHE = 'rxstock-v2';
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './index.html', './manifest.json', './icon-192.png']))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // ไม่ยุ่งกับ Apps Script / CDN
  // network-first: ได้เวอร์ชันล่าสุดเสมอเมื่อออนไลน์ ออฟไลน์ใช้ของที่เก็บไว้
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});
