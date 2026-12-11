/* CityNet service worker. Uygulama dosyalarını değiştirince SURUM'ü artır. */
var SURUM = 'citynet-v1';
var KABUK = [
  './',
  'index.html',
  'style.css?v=1',
  'app.js?v=1',
  'manifest.json',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
  'data/hesaplar.json',
  'data/gonderiler.json'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(SURUM).then(function (c) { return c.addAll(KABUK); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== SURUM; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function agOnce(req) {
  return fetch(req).then(function (res) {
    if (res && res.ok) { var kopya = res.clone(); caches.open(SURUM).then(function (c) { c.put(req, kopya); }); }
    return res;
  }).catch(function () {
    return caches.match(req, { ignoreSearch: true });
  });
}

function onbellekOnce(req) {
  return caches.match(req).then(function (hit) {
    return hit || fetch(req).then(function (res) {
      if (res && res.ok) { var kopya = res.clone(); caches.open(SURUM).then(function (c) { c.put(req, kopya); }); }
      return res;
    });
  });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // Veri ve sayfanın kendisi: önce internet, yoksa önbellek. Yeni gönderiler hemen görünsün.
  if (url.pathname.indexOf('/data/') !== -1 || req.mode === 'navigate') {
    e.respondWith(agOnce(req));
    return;
  }
  // Stil, kod, ikon, görseller: önce önbellek.
  e.respondWith(onbellekOnce(req));
});
