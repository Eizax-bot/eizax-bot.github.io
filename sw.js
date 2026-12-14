/* Agent service worker. Sadece bu sitenin kendi dosyalarını yönetir.
   /citynet/ ve /ZAR-NET/ altındaki yollara hiç dokunmaz: onların kendi service worker'ları var.
   Uygulama dosyalarını değiştirince SURUM'ü artır. */
var SURUM = 'agent-v26-agent-ai-timeout';
var KABUK = [
  '/',
  '/index.html',
  '/style.css?v=6',
  '/app.js?v=18',
  '/muzik.js?v=2',
  '/fixerinden.js?v=2',
  '/agent-os-2.css?v=5',
  '/agent-os-2.js?v=7',
  '/agent-ai.js?v=3',
  '/manifest.json',
  '/data/uygulamalar.json',
  '/data/muzik.json',
  '/data/isler.json',
  '/data/cuzdan.json',
  '/data/bahisler.json',
  '/data/krom-klinik.json',
  '/data/rap.json',
  '/bd-arsivi/index.html',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/apple-touch-icon.png',
  '/gorseller/duvar/neon-sokak.jpg',
  '/gorseller/duvar/atesbocekleri.jpg',
  '/gorseller/duvar/pirana.jpg',
  // Constant City paketi: varsayılan duvar ve tüm küçük önizlemeler baştan önbellekte (toplam ~130 KB).
  // Diğer 4 paket duvarı (~400 KB) ilk seçildiğinde indirilip önbelleğe girer, veri boşa harcanmaz.
  '/gorseller/duvar/cc-yumruk.webp',
  '/gorseller/duvar/cc-yumruk-k.webp',
  '/gorseller/duvar/cc-humvee-k.webp',
  '/gorseller/duvar/cc-sahne-k.webp',
  '/gorseller/duvar/cc-drift-k.webp',
  '/gorseller/duvar/cc-sokak-k.webp',
  '/gorseller/duvar/neon-sokak-k.webp',
  '/gorseller/duvar/atesbocekleri-k.webp',
  '/gorseller/duvar/pirana-k.webp',
  // Ana ekran uygulama ikonları (15 adet, toplam ~300 KB): çevrimdışıyken de ana ekran eksiksiz görünsün.
  '/gorseller/ikon/citynet.webp',
  '/gorseller/ikon/bd-arsivi.webp',
  '/gorseller/ikon/kacis.webp',
  '/gorseller/ikon/cenaze-isi.webp',
  '/gorseller/ikon/zarnet.webp',
  '/gorseller/ikon/is-panosu.webp',
  '/gorseller/ikon/neyine.webp',
  '/gorseller/ikon/rap.webp',
  '/gorseller/ikon/selfie.webp',
  '/gorseller/ikon/harita.webp',
  '/gorseller/ikon/muzik.webp',
  '/gorseller/ikon/terminal.webp',
  '/gorseller/ikon/krom-klinik.webp',
  '/gorseller/ikon/cuzdan.webp',
  '/gorseller/ikon/agent-ai.webp'
];
var BASKA_SITELER = ['/citynet/', '/ZAR-NET/', '/citynet', '/ZAR-NET'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(SURUM).then(function (c) { return c.addAll(KABUK); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    // Sadece kendi önbelleklerimizi temizle (agent-*), başkalarınınkine dokunma.
    return Promise.all(keys.filter(function (k) { return k.indexOf('agent-') === 0 && k !== SURUM; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function bizimMi(url) {
  if (url.origin !== location.origin) return false;
  for (var i = 0; i < BASKA_SITELER.length; i++) {
    var b = BASKA_SITELER[i];
    if (url.pathname === b || url.pathname.indexOf(b.replace(/\/?$/, '/')) === 0) return false;
  }
  return true;
}

function kaydet(req, res) {
  if (res && res.ok && res.type === 'basic') {
    var kopya = res.clone();
    caches.open(SURUM).then(function (c) { c.put(req, kopya); });
  }
  return res;
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (!bizimMi(url)) return; // CityNet, ZAR//NET ve dış siteler: tarayıcıya bırak
  if (/\.(mp4|mp3|webm|m4a)$/i.test(url.pathname)) return; // video ve müzik: önbelleğe alma, tarayıcı parça parça çeksin

  // Sayfa ve veri: önce internet (yeni uygulamalar hemen görünsün), yoksa önbellek
  if (req.mode === 'navigate' || url.pathname.indexOf('/data/') === 0) {
    e.respondWith(fetch(req).then(function (res) { return kaydet(req, res); }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (hit) {
        return hit || (req.mode === 'navigate' ? caches.match('/index.html') : Response.error());
      });
    }));
    return;
  }

  // Diğer dosyalar: önce önbellek
  e.respondWith(caches.match(req).then(function (hit) {
    return hit || fetch(req).then(function (res) { return kaydet(req, res); });
  }));
});
