/* Saku Mahasiswa — service worker (PWA offline + install) */

const CACHE = 'saku-mahasiswa-v7';

const CORE = [
  './',
  'index.html',
  'tabungan.html',
  'styles.css',
  'app.js',
  'tabungan.js',
  'common.js',
  'pwa.js',
  'logout.js',
  'supabase-config.js',
  'supabase-auth.js',
  'auth-gate.js',
  'login.html',
  'login.js',
  'admin-login.html',
  'admin-login.js',
  'admin.html',
  'admin.js',
  'logo.svg',
  'tujuan-bg.jpg',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png',
  'apple-touch-icon.png',
  'manifest.webmanifest',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(CORE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // mis. Google Fonts → langsung jaringan

  if (req.mode === 'navigate') {
    // halaman: network-first, fallback cache, fallback index
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('index.html')))
    );
  } else {
    // aset: cache-first, fallback jaringan + simpan
    event.respondWith(
      caches.match(req).then((cached) =>
        cached ||
        fetch(req)
          .then((res) => {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
            return res;
          })
          .catch(() => cached)
      )
    );
  }
});
