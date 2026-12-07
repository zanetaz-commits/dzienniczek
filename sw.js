// Działanie bez internetu: pliki aplikacji w pamięci telefonu.
// Dane wpisów są w localStorage, nie tutaj.
const WERSJA = 'dz-v1';
const PLIKI = ['./', './index.html', './manifest.json', './ikona-180.png', './ikona-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(WERSJA).then(c => c.addAll(PLIKI)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(k => Promise.all(k.filter(n => n !== WERSJA).map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

// Najpierw sieć (żeby poprawki docierały), bez sieci pamięć.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(r => { const kopia = r.clone(); caches.open(WERSJA).then(c => c.put(e.request, kopia)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
