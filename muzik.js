/* Agent // Müzik: Ateşböcekleri çaları, ses görselleştirici, kilit ekranı ve Media Session */
(function () {
  'use strict';

  var VERI = 'data/muzik.json';
  var DEPO = 'agent-muzik';
  var $ = function (id) { return document.getElementById(id); };
  var telefon = $('telefon');
  var ses = $('ses');
  var ekran = $('muzik-ekran');
  var tuval = $('mz-gorsel');
  var cubuk = $('mz-cubuk');
  if (!telefon || !ses) return;

  // iPhone'da ses Web Audio'dan geçerse kilit ekranında susabiliyor: orada görselleştirici taklit.
  var IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  var sarkilar = [], sira = 0, aktif = false, surukleniyor = false;
  var bekleyenKonum = 0; // kayıtlı konum: şarkının bilgisi yüklenince gidilir, o zamana kadar kayıtta korunur

  function kacis(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function sure(sn) {
    if (!isFinite(sn) || sn < 0) sn = 0;
    var d = Math.floor(sn / 60), s = Math.floor(sn % 60);
    return d + ':' + (s < 10 ? '0' : '') + s;
  }
  // CSS ve tr-TR büyük harfi "Single"ı "SİNGLE" yapar: İngilizce kelime önce elle büyütülür
  function buyuk(t) { return String(t || '').replace(/Single/g, 'SINGLE').toLocaleUpperCase('tr-TR'); }
  function hepsi(sec) { return document.querySelectorAll(sec); }
  function herBirine(sec, fn) { Array.prototype.forEach.call(hepsi(sec), fn); }

  function kaydet() {
    try { localStorage.setItem(DEPO, JSON.stringify({ id: sarkilar[sira] && sarkilar[sira].id, t: Math.floor(bekleyenKonum || ses.currentTime || 0) })); } catch (e) {}
  }

  // ---- Arayüzü güncelle ----
  function bilgiCiz() {
    var s = sarkilar[sira];
    if (!s) return;
    herBirine('[data-mz-ad]', function (el) { el.textContent = s.ad; });
    herBirine('[data-mz-sanatci]', function (el) { el.textContent = s.sanatci + (el.closest('.ekran') && s.album ? ' · ' + buyuk(s.album) : ''); });
    herBirine('[data-mz-kapak]', function (el) { if (el.getAttribute('src') !== s.kapak) el.src = s.kapak; el.alt = s.ad + ' kapağı'; });
    herBirine('.mz-liste button', function (b) { b.classList.toggle('secili', b.dataset.i === String(sira)); });
    $('kilit-muzik').hidden = !aktif;
    $('mini-calar').hidden = !aktif;
    medyaBilgisi();
  }
  function durumCiz() {
    var caliyor = !ses.paused && !ses.ended;
    telefon.classList.toggle('caliyor', caliyor);
    herBirine('[data-mz="oynat"]', function (b) { b.setAttribute('aria-label', caliyor ? 'Duraklat' : 'Çal'); });
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = caliyor ? 'playing' : 'paused';
  }
  var sonKayit = 0;
  function ilerlemeCiz() {
    var d = ses.duration, t = ses.currentTime;
    var oran = d > 0 ? t / d : 0;
    herBirine('[data-mz-ilerleme]', function (el) { el.style.width = (oran * 100).toFixed(2) + '%'; });
    if (!surukleniyor) {
      cubuk.value = Math.round(oran * 1000);
      cubuk.style.setProperty('--p', (oran * 100).toFixed(2) + '%');
      $('mz-gecen').textContent = sure(t);
    }
    $('mz-sure').textContent = sure(d);
    var simdi = Date.now();
    if (simdi - sonKayit > 4000) { sonKayit = simdi; kaydet(); konumBildir(); }
  }

  // ---- Çalma ----
  function yukle(i, cal, baslangic) {
    if (!sarkilar.length) return;
    sira = (i + sarkilar.length) % sarkilar.length;
    var s = sarkilar[sira];
    bekleyenKonum = baslangic > 0 ? baslangic : 0;
    ses.src = s.ses;
    bilgiCiz();
    ilerlemeCiz();
    kaydet();
    if (cal) oynat();
  }
  function oynat() {
    if (!sarkilar.length) return;
    aktif = true;
    grafikKur();
    var p = ses.play();
    if (p && p.catch) p.catch(function () { durumCiz(); });
    bilgiCiz();
  }
  function duraklat() { if (!ses.paused) ses.pause(); }
  function degistir() { if (ses.paused) oynat(); else duraklat(); }
  function onceki() {
    if (ses.currentTime > 4) { ses.currentTime = 0; return; }
    yukle(sira - 1, true);
  }
  function sonraki() { yukle(sira + 1, true); }

  ses.addEventListener('play', function () { durumCiz(); gorselBaslat(); });
  ses.addEventListener('pause', function () { durumCiz(); kaydet(); });
  ses.addEventListener('ended', function () { yukle(sira + 1, true); });
  ses.addEventListener('timeupdate', ilerlemeCiz);
  ses.addEventListener('loadedmetadata', function () {
    var b = bekleyenKonum;
    bekleyenKonum = 0;
    if (b && b < ses.duration - 2) ses.currentTime = b;
    ilerlemeCiz();
  });
  window.addEventListener('pagehide', kaydet);
  ses.addEventListener('durationchange', ilerlemeCiz);

  // Düğmeler: kilit ekranı, mini çalar ve Müzik ekranı aynı data-mz değerlerini kullanır
  telefon.addEventListener('click', function (e) {
    var b = e.target.closest('[data-mz]');
    if (!b) return;
    var is = b.dataset.mz;
    if (is === 'oynat') degistir();
    else if (is === 'onceki') onceki();
    else if (is === 'sonraki') sonraki();
    else if (is === 'ekran' && window.AgentEkranAc) window.AgentEkranAc('muzik');
  });

  // İlerleme çubuğu
  cubuk.addEventListener('input', function () {
    surukleniyor = true;
    var oran = cubuk.value / 1000;
    cubuk.style.setProperty('--p', (oran * 100) + '%');
    $('mz-gecen').textContent = sure(oran * (ses.duration || 0));
  });
  function surukleBitti() {
    if (!surukleniyor) return;
    if (ses.duration) ses.currentTime = (cubuk.value / 1000) * ses.duration;
    surukleniyor = false;
    ilerlemeCiz();
  }
  cubuk.addEventListener('change', surukleBitti);
  // Çubuk başladığı yerde bırakılırsa "change" gelmez: ilerleme donmasın diye bırakma da izlenir
  ['pointerup', 'touchend'].forEach(function (ad) {
    cubuk.addEventListener(ad, function () { setTimeout(surukleBitti, 0); });
  });

  // ---- Telefonun kendi kilit ekranı: Media Session ----
  function medyaBilgisi() {
    if (!('mediaSession' in navigator) || !sarkilar[sira]) return;
    var s = sarkilar[sira];
    var kapak = new URL(s.kapak, location.href).href;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: s.ad,
        artist: s.sanatci,
        album: (s.album ? s.album + ' · ' : '') + 'Agent // Constant City',
        artwork: [{ src: kapak, sizes: '160x160', type: 'image/jpeg' }]
      });
    } catch (e) {}
  }
  function konumBildir() {
    if (!('mediaSession' in navigator) || !navigator.mediaSession.setPositionState) return;
    if (!isFinite(ses.duration) || ses.duration <= 0) return;
    try { navigator.mediaSession.setPositionState({ duration: ses.duration, position: Math.min(ses.currentTime, ses.duration), playbackRate: ses.playbackRate || 1 }); } catch (e) {}
  }
  if ('mediaSession' in navigator) {
    var islem = function (ad, fn) { try { navigator.mediaSession.setActionHandler(ad, fn); } catch (e) {} };
    islem('play', oynat);
    islem('pause', duraklat);
    islem('previoustrack', onceki);
    islem('nexttrack', sonraki);
    islem('seekto', function (d) { if (d && isFinite(d.seekTime)) { ses.currentTime = d.seekTime; konumBildir(); } });
    islem('seekbackward', function (d) { ses.currentTime = Math.max(0, ses.currentTime - ((d && d.seekOffset) || 10)); });
    islem('seekforward', function (d) { ses.currentTime = Math.min(ses.duration || 0, ses.currentTime + ((d && d.seekOffset) || 10)); });
  }

  // ---- Neon ses görselleştirici ----
  var aCtx = null, analiz = null, frekans = null, kare = 0;
  function grafikKur() {
    if (IOS || analiz) { if (aCtx && aCtx.state === 'suspended') aCtx.resume(); return; }
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      aCtx = new AC();
      var kaynak = aCtx.createMediaElementSource(ses);
      analiz = aCtx.createAnalyser();
      analiz.fftSize = 128;
      analiz.smoothingTimeConstant = 0.8;
      kaynak.connect(analiz);
      analiz.connect(aCtx.destination);
      frekans = new Uint8Array(analiz.frequencyBinCount);
    } catch (e) { analiz = null; }
  }
  function gorselBaslat() { if (!kare) kare = requestAnimationFrame(ciz); }
  function ciz(zaman) {
    kare = 0;
    var gorunur = !ekran.hidden && !telefon.classList.contains('kilitli');
    if (gorunur) cizCubuklar(zaman || 0);
    if (!ses.paused) kare = requestAnimationFrame(ciz);
    else if (gorunur) cizCubuklar(0, true);
  }
  var tepeler = [];
  function cizCubuklar(zaman, sustur) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = tuval.clientWidth, h = tuval.clientHeight;
    if (!w || !h) return;
    if (tuval.width !== Math.round(w * dpr)) { tuval.width = Math.round(w * dpr); tuval.height = Math.round(h * dpr); }
    var c = tuval.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);
    var adet = 32, yari = adet / 2, aralik = 3;
    var gen = (w - aralik * (adet - 1)) / adet;
    if (analiz && !sustur) analiz.getByteFrequencyData(frekans);
    var grad = c.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, '#22e3f0'); grad.addColorStop(0.5, '#ff3d9a'); grad.addColorStop(1, '#22e3f0');
    c.fillStyle = grad;
    c.shadowColor = '#ff3d9a';
    c.shadowBlur = 10;
    for (var i = 0; i < yari; i++) {
      var deger;
      if (sustur) deger = 0.04;
      else if (analiz) deger = frekans[Math.min(frekans.length - 1, Math.floor(i * 1.6))] / 255;
      else deger = 0.25 + 0.55 * Math.abs(Math.sin(zaman / (260 + i * 37) + i * 1.3)) * (0.6 + 0.4 * Math.sin(zaman / 470 + i));
      deger = Math.max(0.04, deger);
      tepeler[i] = Math.max(deger, (tepeler[i] || 0) - 0.02);
      var bh = deger * (h - 6);
      // Ortadan iki yana ayna
      var x1 = (yari - 1 - i) * (gen + aralik), x2 = (yari + i) * (gen + aralik);
      c.fillRect(x1, (h - bh) / 2, gen, bh);
      c.fillRect(x2, (h - bh) / 2, gen, bh);
      var th = tepeler[i] * (h - 6);
      c.fillRect(x1, (h - th) / 2 - 2, gen, 1.5);
      c.fillRect(x2, (h - th) / 2 - 2, gen, 1.5);
    }
  }
  telefon.addEventListener('agent:katman', function (e) {
    if (e.detail === 'muzik') { gorselBaslat(); if (ses.paused) requestAnimationFrame(function () { cizCubuklar(0, true); }); }
  });

  // ---- Listeler ----
  function listeCiz(veri) {
    // Şarkılar sanatçıya göre gruplanır, her grubun başında sanatçı ve albüm adı
    $('mz-liste').innerHTML = sarkilar.map(function (s, i) {
      var onceki = sarkilar[i - 1];
      var baslik = (!onceki || onceki.sanatci !== s.sanatci)
        ? '<li class="mz-grup"><h3 class="mz-baslik">' + kacis(buyuk(s.sanatci)) +
          (s.album ? ' <small>// ' + kacis(buyuk(s.album)) + '</small>' : '') + '</h3></li>'
        : '';
      return baslik + '<li><button type="button" data-i="' + i + '">' +
        '<img src="' + kacis(s.kapak) + '" alt="" loading="lazy">' +
        '<span><span class="ad">' + kacis(s.ad) + '</span><span class="alt">' + kacis(s.sanatci) + (s.album ? ' · ' + kacis(s.album) : '') + '</span></span>' +
        '<span class="sag"><span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span></span>' +
        '</button></li>';
    }).join('');
    var top = (veri && veri.top10) || [];
    $('mz-top').innerHTML = top.map(function (t) {
      if (t.ara) return '<li class="ara" aria-hidden="true">· · ·</li>';
      var d = String(t.degisim || ''), dSinif = '', dYazi = '';
      if (d === 'yeni') { dSinif = 'yeni'; dYazi = 'YENİ'; }
      else if (/^\+/.test(d)) { dSinif = 'yukari'; dYazi = '▲' + d.slice(1); }
      else if (/^-/.test(d)) { dSinif = 'asagi'; dYazi = '▼' + d.slice(1); }
      else if (d) dYazi = '–';
      var bizimki = t.sarki && sarkilar.some(function (s) { return s.id === t.sarki; });
      var sinif = (bizimki ? 'biz' : '') + (t.sira == null ? ' dip' : '');
      return '<li class="' + sinif.trim() + '">' +
        '<span class="sira">' + (t.sira == null ? '—' : t.sira) + '</span>' +
        '<span class="govde"><span class="ad">' + kacis(t.ad) + '</span><span class="alt">' + kacis(t.sanatci) + (t.not ? ' · <em>' + kacis(t.not) + '</em>' : '') + '</span></span>' +
        (bizimki ? '<button type="button" data-sarki="' + kacis(t.sarki) + '" aria-label="' + kacis(t.ad) + ' çal"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></button>' : '') +
        '<span class="degisim ' + dSinif + '">' + dYazi + '</span>' +
        '</li>';
    }).join('');
  }
  $('mz-liste').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-i]');
    if (!b) return;
    var i = Number(b.dataset.i);
    if (i === sira && aktif) degistir(); else yukle(i, true);
  });
  $('mz-top').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-sarki]');
    if (!b) return;
    for (var i = 0; i < sarkilar.length; i++) if (sarkilar[i].id === b.dataset.sarki) { yukle(i, true); return; }
  });

  // ---- Başlat ----
  fetch(VERI, { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw r; return r.json(); })
    .then(function (veri) {
      sarkilar = (veri.sarkilar || []).filter(function (s) { return s && s.ses; });
      listeCiz(veri);
      if (!sarkilar.length) return;
      var kayit = null;
      try { kayit = JSON.parse(localStorage.getItem(DEPO) || 'null'); } catch (e) {}
      var i = 0;
      if (kayit && kayit.id) sarkilar.forEach(function (s, n) { if (s.id === kayit.id) i = n; });
      // Daha önce dinlenmişse kaldığı yerden, duraklatılmış olarak hazır beklesin
      if (kayit && kayit.id) aktif = true;
      yukle(i, false, kayit && kayit.t);
      durumCiz();
    })
    .catch(function () {
      $('mz-liste').innerHTML = '<li class="mz-dipnot">Şarkı listesi yüklenemedi. Sinyal zayıf.</li>';
    });

  window.AgentMuzik = { oynat: oynat, duraklat: duraklat, sonraki: sonraki, onceki: onceki };
})();
