/* Agent service worker. Sadece bu sitenin kendi dosyalarını yönetir.
   /citynet/ ve /ZAR-NET/ altındaki yollara hiç dokunmaz: onların kendi service worker'ları var.
   Uygulama dosyalarını değiştirince SURUM'ü artır. */
var SURUM = 'agent-v32-duzeltmeler';
var KABUK = [
  '/', '/index.html', '/style.css?v=7', '/app.js?v=19', '/muzik.js?v=3',
  '/fixerinden.js?v=2', '/agent-os-2.css?v=6', '/agent-os-2.js?v=8',
  '/agent-ai.js?v=4', '/manifest.json', '/data/uygulamalar.json',
  '/data/muzik.json', '/data/isler.json', '/data/cuzdan.json',
  '/data/bahisler.json', '/data/krom-klinik.json', '/data/rap.json',
  '/bd-arsivi/index.html', '/icons/icon-192.png', '/icons/icon-512.png',
  '/icons/apple-touch-icon.png',
  '/gorseller/duvar/neon-sokak.jpg', '/gorseller/duvar/atesbocekleri.jpg',
  '/gorseller/duvar/pirana.jpg', '/gorseller/duvar/cc-yumruk.webp',
  '/gorseller/duvar/cc-yumruk-k.webp', '/gorseller/duvar/cc-humvee-k.webp',
  '/gorseller/duvar/cc-sahne-k.webp', '/gorseller/duvar/cc-drift-k.webp',
  '/gorseller/duvar/cc-sokak-k.webp', '/gorseller/duvar/neon-sokak-k.webp',
  '/gorseller/duvar/atesbocekleri-k.webp', '/gorseller/duvar/pirana-k.webp',
  '/gorseller/ikon/citynet.webp', '/gorseller/ikon/bd-arsivi.webp',
  '/gorseller/ikon/kacis.webp',
  '/gorseller/ikon/zarnet.webp', '/gorseller/ikon/is-panosu.webp',
  '/gorseller/ikon/neyine.webp', '/gorseller/ikon/rap.webp',
  '/gorseller/ikon/selfie.webp', '/gorseller/ikon/harita.webp',
  '/gorseller/ikon/muzik.webp', '/gorseller/ikon/terminal.webp',
  '/gorseller/ikon/krom-klinik.webp', '/gorseller/ikon/cuzdan.webp',
  '/gorseller/ikon/agent-ai.webp',
  '/gorseller/ikon/tepegoz.webp',
  '/cctv/', '/cctv/index.html', '/cctv/style.css?v=3', '/cctv/app.js?v=4', '/cctv/images/tepegoz-logo.webp',
  '/cctv/data/cameras.json',
  '/cctv/images/cam-001.jpg', '/cctv/images/cam-002.jpg',
  '/cctv/images/cam-003.jpg', '/cctv/images/cam-004.jpg'
];
var BASKA_SITELER = ['/citynet/', '/ZAR-NET/', '/citynet', '/ZAR-NET'];
self.addEventListener('install', function(e) {
  // cache:'reload': tarayıcının kendi önbelleğindeki eski kopya yeni sürüme girmesin
  e.waitUntil(caches.open(SURUM).then(function(c){return c.addAll(KABUK.map(function(u){return new Request(u,{cache:'reload'});}));}).then(function(){return self.skipWaiting();}));
});
self.addEventListener('activate', function(e) {
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){return k.indexOf('agent-')===0&&k!==SURUM;}).map(function(k){return caches.delete(k);}));
  }).then(function(){return self.clients.claim();}));
});
function bizimMi(url) {
  if(url.origin!==location.origin)return false;
  for(var i=0;i<BASKA_SITELER.length;i++){var b=BASKA_SITELER[i];if(url.pathname===b||url.pathname.indexOf(b.replace(/\/?$/,'/'))===0)return false;}
  return true;
}
function kaydet(req,res){if(res&&res.ok&&res.type==='basic'){var k=res.clone();caches.open(SURUM).then(function(c){return c.put(req,k);}).catch(function(){});}return res;}
// Çevrimdışı: önbellekteki kopya, ana sayfa için Agent, hiç açılmamış uygulama için kısa bir uyarı sayfası.
// (Uygulama yolunda Agent'ın kendisi verilmez: pencerenin içinde bozuk ikinci bir Agent açılıyordu.)
var BAGLANTI_YOK='<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bağlantı yok</title><style>html,body{height:100%;margin:0}body{display:grid;place-content:center;gap:10px;padding:24px;text-align:center;background:#06070d;color:#d6daf5;font:13px/1.6 "IBM Plex Mono",ui-monospace,monospace}b{font:400 30px/1 Anton,Impact,sans-serif;letter-spacing:.06em;color:#ff3d9a}a{color:#22e3f0;text-decoration:none}</style></head><body><b>BAĞLANTI YOK</b><span>Bu uygulama bu telefonda henüz açılmamış.<br>Sinyal gelince tekrar dene.</span><a class="agent-geri" href="/">◂ AGENT</a></body></html>';
function cevrimdisi(req,url){
  return caches.match(req,{ignoreSearch:true}).then(function(hit){
    if(hit)return hit;
    if(req.mode!=='navigate')return Response.error();
    return caches.match(url.pathname.replace(/\/$/,'/index.html')).then(function(sayfa){
      return sayfa||new Response(BAGLANTI_YOK,{status:503,headers:{'Content-Type':'text/html; charset=utf-8'}});
    });
  });
}
self.addEventListener('fetch',function(e){
  var req=e.request;if(req.method!=='GET')return;var url=new URL(req.url);if(!bizimMi(url))return;
  if(/\.(mp4|mp3|webm|m4a)$/i.test(url.pathname))return; // Video ve müzik akışları önbelleğe alınmaz.
  if(req.mode==='navigate'||url.pathname.indexOf('/data/')===0){
    e.respondWith(fetch(req).then(function(res){return kaydet(req,res);}).catch(function(){return cevrimdisi(req,url);}));return;
  }
  e.respondWith(caches.match(req).then(function(hit){return hit||fetch(req).then(function(res){return kaydet(req,res);});}));
});