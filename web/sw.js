// Offline cache for "בין עיניך"
const CACHE = 'bein-einecha-__BUILD__';
const CORE = [
  './', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png',
  'lib/vision_bundle.mjs',
  'lib/wasm/vision_wasm_internal.js', 'lib/wasm/vision_wasm_internal.wasm',
  'lib/wasm/vision_wasm_nosimd_internal.js', 'lib/wasm/vision_wasm_nosimd_internal.wasm',
  'models/face_landmarker.task'
];

self.addEventListener('install', e => {
  // cache each file separately: one blocked file must not stop the others
  e.waitUntil(caches.open(CACHE)
    .then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {}))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const isPage = req.mode === 'navigate';
  if (isPage){
    // the page itself: network first, so updates arrive; cache when offline
    e.respondWith(fetch(req).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return r; })
      .catch(() => caches.match(req).then(r => r || caches.match('index.html'))));
  } else {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(resp => {
      if (resp.ok){ const copy = resp.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return resp;
    })));
  }
});
