/* Agent // Constant City 2045: masanın ortak telefonu */
(function () {
  'use strict';

  // ---- Ayarlar: değiştirmesi kolay olsun diye en üstte ----
  var YIL = 2045;
  var DOCK = ['citynet', 'zarnet', 'bd-arsivi']; // dock'taki uygulamaların id'leri (sonuna Kilit düğmesi eklenir)
  var DUVARLAR = [
    { dosya: 'neon-sokak.jpg', ad: 'Neon Sokak' },
    { dosya: 'atesbocekleri.jpg', ad: 'Ateşböcekleri' },
    { dosya: 'pirana.jpg', ad: 'Pirana' }
  ];
  var CITYNET = '/citynet/';
  var ADMIN_RUMUZLAR = ['ask']; // admin girişleri: karakter seçmez, KROMBANK ve Krom Klinik'te her şeyi eski hâli gibi görür
  var ACIK_KAL_DK = 15; // açtıktan sonra bu kadar dakika içinde geri dönülürse kilit ekranı atlanır

  var $ = function (id) { return document.getElementById(id); };
  if (window.top !== window.self) {
    try { if (window.parent.AgentPencereKapat) { window.parent.AgentPencereKapat(); return; } } catch (e) {}
  }
  var telefon = $('telefon');

  function kacis(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function depo(k, v) {
    try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; }
  }

  // ---- Saat ve tarih: gerçek zaman, yıl hep 2045 ----
  function saatGuncelle() {
    var d = new Date();
    var hm = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    var gunAy = d.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' });
    $('kilit-saat').textContent = hm;
    $('durum-saat').textContent = hm;
    $('kilit-tarih').textContent = gunAy + ' ' + YIL;
    $('ana-alt').textContent = d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }).toLocaleUpperCase('tr-TR') + ' ' + YIL + ' // CONSTANT CITY';
  }
  saatGuncelle();
  setInterval(saatGuncelle, 1000);

  // Pil: cihaz söylüyorsa gerçek seviye, yoksa kurmaca
  if (navigator.getBattery) {
    navigator.getBattery().then(function (b) {
      function g() { var y = Math.round(b.level * 100); $('pil-yuzde').textContent = y; $('pil-ic').style.width = y + '%'; }
      g(); b.addEventListener('levelchange', g);
    }).catch(function () {});
  }

  // ---- Duvar kâğıdı ----
  function duvarAyarla(dosya) {
    if (!DUVARLAR.some(function (d) { return d.dosya === dosya; })) dosya = DUVARLAR[0].dosya;
    $('duvar').style.backgroundImage = 'url("gorseller/duvar/' + dosya + '")';
    depo('agent-duvar', dosya);
    Array.prototype.forEach.call($('duvar-secim').children, function (b) {
      b.classList.toggle('secili', b.dataset.dosya === dosya);
    });
  }
  DUVARLAR.forEach(function (d) {
    var b = document.createElement('button');
    b.type = 'button';
    b.dataset.dosya = d.dosya;
    b.style.backgroundImage = 'url("gorseller/duvar/' + d.dosya + '")';
    b.innerHTML = '<span>' + kacis(d.ad) + '</span>';
    b.addEventListener('click', function () { duvarAyarla(d.dosya); });
    $('duvar-secim').appendChild(b);
  });
  duvarAyarla(depo('agent-duvar'));

  $('ayar-dugme').addEventListener('click', function () { $('ayarlar').hidden = false; });
  $('ayar-kapat').addEventListener('click', function () { $('ayarlar').hidden = true; });
  $('ayarlar').addEventListener('click', function (e) { if (e.target === this) this.hidden = true; });

  // ---- Bildirimler: CityNet'in son 3 gönderisi ----
  function avatarHTML(h, sinif) {
    var renk = h && h.renk ? h.renk : '#7d84ad';
    if (h && h.avatar) {
      return '<img class="' + sinif + '" src="' + kacis(CITYNET + h.avatar) + '" alt="" loading="lazy" style="--renk:' + kacis(renk) + '">';
    }
    var harf = h && h.ad ? h.ad.charAt(0) : '?';
    return '<span class="' + sinif + '" style="--renk:' + kacis(renk) + '">' + kacis(harf) + '</span>';
  }

  function bildirimleriYukle() {
    var liste = $('bildirim-liste');
    Promise.all([
      fetch(CITYNET + 'data/gonderiler.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw r; return r.json(); }),
      fetch(CITYNET + 'data/hesaplar.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw r; return r.json(); })
    ]).then(function (sonuc) {
      var gonderiler = sonuc[0], hesaplar = {};
      sonuc[1].forEach(function (h) { hesaplar[h.id] = h; });
      var son = gonderiler.slice(-3).reverse();
      // CityNet gibi sadece saat (gün bilgisi şimdilik gösterilmiyor)
      var saatAl = function (z) {
        var m = String(z || '').match(/(\d{1,2})[:.](\d{2})/);
        if (m) return (m[1].length < 2 ? '0' : '') + m[1] + ':' + m[2];
        return /gece yar[ıi]s[ıi]/i.test(String(z || '')) ? '00:00' : '';
      };
      if (!son.length) { liste.innerHTML = '<div class="bildirim bos">Yeni bildirim yok.</div>'; return; }
      liste.innerHTML = son.map(function (g) {
        var h = hesaplar[g.hesap] || { id: g.hesap, ad: g.hesap };
        var metin = String(g.metin || '').replace(/\s+/g, ' ').trim();
        return '<a class="bildirim" href="' + CITYNET + '#/' + encodeURIComponent(h.id) + '" style="--renk:' + kacis(h.renk || '#22e3f0') + '">' +
          avatarHTML(h, 'avatar') +
          '<div class="bildirim-govde">' +
            '<div class="bildirim-ust"><span class="bildirim-ad">' + kacis(h.ad) + (h.dogrulanmis ? ' <span class="tik">✔</span>' : '') + '</span>' +
            '<span class="bildirim-zaman">' + kacis(saatAl(g.zaman)) + '</span></div>' +
            '<div class="bildirim-uygulama">CITYNET · @' + kacis(h.kullanici || h.id) + '</div>' +
            '<div class="bildirim-metin">' + kacis(metin) + '</div>' +
          '</div></a>';
      }).join('');
    }).catch(function () {
      liste.innerHTML = '<div class="bildirim bos">CityNet\'e bağlanılamadı. Sinyal zayıf.</div>';
    });
  }
  bildirimleriYukle();

  // ---- Kilit / açma ----
  var kilitli = true;
  var kimlikDogrulandi = false;
  function ac() {
    if (!kilitli || !kimlikDogrulandi) return;
    kilitli = false;
    pinKapat();
    telefon.classList.add('aciliyor');
    telefon.classList.remove('kilitli');
    $('kilit').style.transform = '';
    $('kilit').setAttribute('aria-hidden', 'true');
    $('ana').setAttribute('aria-hidden', 'false');
    try { sessionStorage.setItem('agent-acik', String(Date.now())); } catch (e) {}
    setTimeout(function () { telefon.classList.remove('aciliyor'); }, 500);
    sistemBildirimiPlanla();
  }
  function kilitle() {
    kimlikDogrulandi = false;
    kilitli = true;
    telefon.classList.add('kilitli');
    $('kilit').setAttribute('aria-hidden', 'false');
    $('ana').setAttribute('aria-hidden', 'true');
    $('uyari').hidden = true;
    $('ayarlar').hidden = true;
    try { sessionStorage.removeItem('agent-acik'); } catch (e) {}
    bildirimleriYukle();
    pinAc();
  }


  // ---- Uygulama penceresi ve iç ekranlar ----
  // Site içi uygulamalar Agent'ın içinde açılır, böylece Agent (ve çalan müzik) hiç kapanmaz.
  var pencere = $('pencere'), cerceve = $('pencere-cerceve');
  // Kapanınca iframe silinip yeniden kurulur: içinde gezinilen sayfalar tarayıcı geçmişinde kalmasın.
  function cerceveYenile() {
    var yeni = document.createElement('iframe');
    yeni.id = 'pencere-cerceve';
    yeni.setAttribute('allow', cerceve.getAttribute('allow') || '');
    yeni.addEventListener('load', cerceveYuklendi);
    cerceve.parentNode.replaceChild(yeni, cerceve);
    cerceve = yeni;
  }
  var EKRANLAR = { muzik: $('muzik-ekran'), fixerinden: $('fixerinden-ekran') };
  // Durum: bir iç ekran (Müzik, Fixerinden) açık olabilir, pencere de onun üstünde açılabilir.
  // Her adım tarayıcı geçmişine yazılır: geri tuşu bir adım geri, ev çubuğu doğrudan ana ekran.
  var acikEkran = null, pencereAcik = false;

  function olay() {
    telefon.dispatchEvent(new CustomEvent('agent:katman', { detail: pencereAcik ? 'pencere' : acikEkran }));
  }
  function pencereKapat() {
    if (!pencereAcik) return;
    pencere.hidden = true;
    cerceveYenile();
    telefon.classList.remove('pencerede');
    pencereAcik = false;
  }
  function ekranGoster(ad) {
    if (acikEkran === ad) return;
    if (acikEkran) EKRANLAR[acikEkran].hidden = true;
    acikEkran = ad && EKRANLAR[ad] ? ad : null;
    if (acikEkran) EKRANLAR[acikEkran].hidden = false;
  }
  function katmanKapat() { pencereKapat(); ekranGoster(null); olay(); }
  function gecmiseYaz(durum, yeniAdim) {
    var d = (history.state && history.state.agent && history.state.derinlik) || 0;
    try {
      if (d && !yeniAdim) { durum.derinlik = d; history.replaceState(durum, ''); }
      else { durum.derinlik = d + 1; history.pushState(durum, ''); }
    } catch (e) {}
  }
  function ekranAc(ad) {
    if (!EKRANLAR[ad]) return;
    pencereKapat();
    ekranGoster(ad);
    gecmiseYaz({ agent: 1, ekran: ad }, false);
    olay();
  }
  function pencereAc(url, ad) {
    var ekranUstune = !!acikEkran && !pencereAcik;
    cerceve.title = ad || 'Uygulama';
    cerceve.src = url;
    pencere.hidden = false;
    telefon.classList.add('pencerede');
    pencereAcik = true;
    gecmiseYaz({ agent: 1, ekran: acikEkran, pencere: 1 }, ekranUstune);
    olay();
  }
  // Geri tuşu: geçmişteki duruma dön (pencere kapanır, altındaki ekran kalır)
  window.addEventListener('popstate', function () {
    var st = history.state && history.state.agent ? history.state : null;
    if (!st || !st.pencere) pencereKapat();
    ekranGoster(st && st.ekran);
    olay();
  });
  // Ev çubuğu: her şeyi kapat, kendi geçmiş kayıtlarımızı da geri al
  function anaEkranaDon() {
    var d = (history.state && history.state.agent && history.state.derinlik) || 0;
    katmanKapat();
    if (d) history.go(-d);
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-ev]'), function (b) {
    b.addEventListener('click', anaEkranaDon);
  });
  window.AgentPencereKapat = anaEkranaDon;
  window.AgentEkranAc = ekranAc;

  // Pencerede açılan sayfaya küçük dokunuşlar: kendi "◂ AGENT" düğmesini gizle,
  // ses başlatırsa Agent'ın müziğini duraklat, Agent'ın kendisine giderse pencereyi kapat.
  cerceve.addEventListener('load', cerceveYuklendi);
  function cerceveYuklendi() {
    var w, d;
    try { w = cerceve.contentWindow; d = cerceve.contentDocument; } catch (e) { return; }
    if (!w || !d || w.location.href === 'about:blank') return;
    if (w.location.pathname === '/' || w.location.pathname === '/index.html') { katmanKapat(); return; }
    try {
      var st = d.createElement('style');
      st.textContent = '.agent-geri{display:none!important}';
      (d.head || d.documentElement).appendChild(st);
      var proto = w.HTMLMediaElement && w.HTMLMediaElement.prototype;
      if (proto && !proto.__agent) {
        var asil = proto.play;
        proto.play = function () {
          if (this.muted !== true && window.AgentMuzik) window.AgentMuzik.duraklat();
          return asil.apply(this, arguments);
        };
        proto.__agent = true;
      }
    } catch (e) {}
  }

  // Telefonun içindeki bağlantılar: #ekran → iç ekran, site içi yol → pencere, dış site → yeni sekme
  telefon.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]');
    if (!a || a.target === '_blank' || e.defaultPrevented) return;
    var href = a.getAttribute('href');
    if (href.charAt(0) === '#') {
      var ad = href.slice(1);
      if (EKRANLAR[ad]) { e.preventDefault(); if (kilitli && !kimlikDogrulandi) { pinAc(); return; } ekranAc(ad); }
      return;
    }
    var url;
    try { url = new URL(href, location.href); } catch (x) { return; }
    if (url.origin !== location.origin) return;
    if (url.pathname === '/' || url.pathname === '/index.html') return;
    e.preventDefault();
    if (kilitli && !kimlikDogrulandi) { pinAc(); return; }
    pencereAc(url.href, a.getAttribute('aria-label') || a.textContent.trim());
  });

  // Klavye: Enter/boşluk açar (masaüstünde denemek için)
  document.addEventListener('keydown', function (e) {
    if (!kilitli) return;
    if (!$('pin').hidden) {
      if (/^[0-9]$/.test(e.key)) tusBas(e.key);
      else if (e.key === 'Backspace') tusBas('sil');
      else if (e.key === 'Escape') tusBas('vazgec');
      return;
    }
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowUp') e.preventDefault();
  });

  // ---- Yerel oyuncu kimliği: PIN cihazda hash olarak saklanır ----
  var pin = '';
  var pinIsleniyor = false;
  function pinCiz() {
    Array.prototype.forEach.call($('pin-noktalar').children, function (n, i) { n.classList.toggle('dolu', i < pin.length); });
  }
  function pinAc() {
    pin = ''; pinCiz();
    $('kimlik-rumuz').value = depo('agent-kimlik') || '';
    $('pin-mesaj').textContent = depo('agent-pin-' + ($('kimlik-rumuz').value || '').trim().toLowerCase()) ? 'RUMUZUNU VE PIN KODUNU GİR' : 'İLK GİRİŞ: RUMUZUNU VE SEÇTİĞİN PIN KODUNU GİR';
    $('pin').hidden = false;
    setTimeout(function () { $('kimlik-rumuz').focus({ preventScroll: true }); }, 50);
  }
  function pinKapat() { $('pin').hidden = true; pin = ''; pinCiz(); }
  function pinHash(id, code, salt) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(id + ':' + salt + ':' + code)).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (b) { return b.toString(16).padStart(2, '0'); }).join('');
    });
  }
  function yeniTuz() {
    var bytes = new Uint8Array(16); crypto.getRandomValues(bytes);
    return Array.prototype.map.call(bytes, function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  }
  function kimlikKontrolEt(code) {
    if (pinIsleniyor) return;
    var id = $('kimlik-rumuz').value.trim().toLowerCase();
    if (!/^[a-z0-9_-]{2,32}$/.test(id)) { $('pin-mesaj').textContent = 'GEÇERLİ BİR RUMUZ GİR'; pin = ''; pinCiz(); return; }
    pinIsleniyor = true; $('pin-mesaj').textContent = 'KİMLİK KONTROL EDİLİYOR…';
    fetch('data/cuzdan.json', { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('hesaplar'); return r.json();
    }).then(function (d) {
      if (ADMIN_RUMUZLAR.indexOf(id) === -1 && !(d.hesaplar || []).some(function (h) { return h.id === id; })) throw new Error('rumuz');
      var key = 'agent-pin-' + id, kayit = depo(key);
      if (kayit) {
        var parca = kayit.split(':');
        if (parca.length !== 2) throw new Error('pin');
        return pinHash(id, code, parca[0]).then(function (hash) {
          if (hash !== parca[1]) throw new Error('pin'); return false;
        });
      }
      var salt = yeniTuz();
      return pinHash(id, code, salt).then(function (hash) { depo(key, salt + ':' + hash); return true; });
    }).then(function (ilkKurulum) {
      depo('agent-kimlik', id); kimlikDogrulandi = true;
      $('pin-mesaj').textContent = ilkKurulum ? 'CİHAZ KAYDEDİLDİ // HOŞ GELDİN' : 'KİMLİK DOĞRULANDI';
      setTimeout(ac, 450);
    }).catch(function (err) {
      $('pin-mesaj').textContent = err && err.message === 'rumuz' ? 'BU RUMUZ KAYITLI DEĞİL' : 'HATALI PIN // TEKRAR DENE';
      pin = ''; pinCiz();
    }).finally(function () { pinIsleniyor = false; });
  }
  function tusBas(t) {
    if (pinIsleniyor) return;
    if (t === 'vazgec') { pinKapat(); return; }
    if (t === 'sil') { pin = pin.slice(0, -1); pinCiz(); return; }
    if (pin.length >= 4 || !/^[0-9]$/.test(t)) return;
    pin += t; pinCiz(); if (pin.length === 4) kimlikKontrolEt(pin);
  }
  $('pin-ac').addEventListener('click', pinAc);
  $('tuslar').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) tusBas(b.dataset.t); });
  $('kimlik-rumuz').addEventListener('input', function () {
    pin = ''; pinCiz(); var id = this.value.trim().toLowerCase();
    $('pin-mesaj').textContent = depo('agent-pin-' + id) ? 'RUMUZUNU VE PIN KODUNU GİR' : 'İLK GİRİŞ: SEÇTİĞİN 4 HANELİ PIN KODUNU GİR';
  });
  pinAc();

  // ---- Uygulama ikonları ----
  var S = function (ic) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + ic + '</svg>'; };
  var IKON = {
    'citynet': S('<circle cx="12" cy="12" r="2.5"/><circle cx="5" cy="6" r="1.8"/><circle cx="19" cy="6" r="1.8"/><circle cx="5" cy="18" r="1.8"/><circle cx="19" cy="18" r="1.8"/><path d="M6.4 7.2 10 10.3M17.6 7.2 14 10.3M6.4 16.8 10 13.7M17.6 16.8 14 13.7"/>'),
    'bd-arsivi': S('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="12" cy="12" r="3.5"/><path d="M12 8.5v-1M3 9h2M19 9h2M3 15h2M19 15h2"/>'),
    'kacis': S('<circle cx="14.5" cy="4.5" r="1.8"/><path d="m9 21 2.5-6 3 2.5V22M7 11l3-3.5 4 1 2.5 3.5H20M11.5 15l1.5-6.5"/>'),
    'cenaze-isi': S('<path d="M9 2h6l3 6-2 14H8L6 8z"/><path d="M12 8v7M9.5 10.5h5"/>'),
    'zarnet': S('<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="8.5" cy="8.5" r=".9" fill="currentColor"/><circle cx="15.5" cy="8.5" r=".9" fill="currentColor"/><circle cx="12" cy="12" r=".9" fill="currentColor"/><circle cx="8.5" cy="15.5" r=".9" fill="currentColor"/><circle cx="15.5" cy="15.5" r=".9" fill="currentColor"/>'),
    'is-panosu': '<span class="ikon-harf">F</span>',
    'neyine': S('<rect x="2.5" y="8" width="10.5" height="10.5" rx="2" transform="rotate(-14 7.75 13.25)"/><circle cx="6" cy="11.6" r=".9" fill="currentColor"/><circle cx="9.4" cy="14.8" r=".9" fill="currentColor"/><circle cx="17" cy="8.5" r="4.5"/><circle cx="17" cy="8.5" r="2"/><path d="M17 4v1.6M17 11.4V13M12.5 8.5h1.6M19.9 8.5h1.6"/>'),
    'rap': S('<rect x="9" y="2.5" width="6" height="11" rx="3"/><path d="M9 7.5l1.5 1.6L12 7.5l1.5 1.6L15 7.5"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>'),
    'selfie': S('<path d="M3 8.5A1.5 1.5 0 0 1 4.5 7h2.8l1.6-2.2h6.2L16.7 7h2.8A1.5 1.5 0 0 1 21 8.5v9A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5z"/><circle cx="12" cy="13" r="3.8"/><path d="M10.2 13h3.6" stroke-width="2.4"/><circle cx="18.2" cy="9.6" r=".8" fill="currentColor"/>'),
    'harita': S('<path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>'),
    'muzik': S('<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>'),
    'terminal': S('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3M12 15h5"/>'),
    'krom-klinik': S('<path d="M9.5 3.5h5v6h6v5h-6v6h-5v-6h-6v-5h6z"/><path d="M12 7.5v2M12 14.5v2M7.5 12h2M14.5 12h2" stroke-width="1.2"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/>'),
    'cuzdan': S('<path d="M4 7h15a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M4 7l11-3v3M16 13.5h2"/>'),
    'kilit': S('<path d="M7 11V8a5 5 0 0 1 10 0v3"/><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M12 15v2"/>')
  };
  var KILIT_ROZET = '<span class="kilit-rozet"><svg viewBox="0 0 24 24"><path d="M7 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2.5"/><rect x="4.5" y="10" width="15" height="11" rx="2" fill="currentColor"/></svg></span>';
  var DIS_ROZET = '<span class="dis-rozet"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"><path d="M8 16 16 8M10 8h6v6"/></svg></span>';

  function harfIkonu(ad) {
    return '<svg viewBox="0 0 24 24"><text x="12" y="17" text-anchor="middle" font-family="Anton, Impact, sans-serif" font-size="15" fill="currentColor">' + kacis((ad || '?').charAt(0)) + '</text></svg>';
  }
  function disMi(url) { return /^https?:\/\//i.test(url) && url.indexOf(location.origin) !== 0; }

  function uygElemani(u) {
    var acik = u.durum === 'acik' && u.url;
    var el = document.createElement(acik ? 'a' : 'button');
    el.className = 'uyg' + (acik ? '' : ' yakinda');
    el.dataset.id = u.id;
    el.style.setProperty('--renk', u.renk || '#22e3f0');
    el.title = u.ad + (u.aciklama ? ' // ' + u.aciklama : '');
    el.setAttribute('aria-label', u.ad + (acik ? '' : ', kilitli, yakında'));
    if (acik) {
      el.href = u.url;
      if (disMi(u.url)) { el.target = '_blank'; el.rel = 'noopener'; }
    } else {
      el.type = 'button';
      el.addEventListener('click', function () { erisimYok(u); });
    }
    el.innerHTML = '<span class="uyg-ikon">' + (IKON[u.id] || harfIkonu(u.ad)) +
      (acik ? (disMi(u.url) ? DIS_ROZET : '') : KILIT_ROZET) + '</span>' +
      '<span class="uyg-ad">' + kacis(u.ad) + '</span>';
    return el;
  }

  var uyariZaman;
  function erisimYok(u) {
    $('uyari-alt').textContent = '// ' + u.ad.toLocaleUpperCase('tr-TR') + ' · yakında';
    var w = $('uyari');
    w.hidden = true; void w.offsetWidth; w.hidden = false;
    if (navigator.vibrate) navigator.vibrate([30, 40, 30]);
    clearTimeout(uyariZaman);
    uyariZaman = setTimeout(function () { w.hidden = true; }, 1600);
  }
  $('uyari').addEventListener('click', function () { this.hidden = true; });

  function uygulamalariCiz(liste) {
    var izgara = $('izgara'), dock = $('dock');
    izgara.innerHTML = ''; dock.innerHTML = '';
    liste.forEach(function (u) { izgara.appendChild(uygElemani(u)); });
    DOCK.forEach(function (id) {
      var u = liste.filter(function (x) { return x.id === id; })[0];
      if (u) dock.appendChild(uygElemani(u));
    });
    var k = document.createElement('button');
    k.type = 'button'; k.className = 'uyg'; k.style.setProperty('--renk', '#ff3d9a');
    k.setAttribute('aria-label', 'Kilitle');
    k.innerHTML = '<span class="uyg-ikon">' + IKON.kilit + '</span><span class="uyg-ad">Kilitle</span>';
    k.addEventListener('click', kilitle);
    dock.appendChild(k);
  }

  fetch('data/uygulamalar.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw r; return r.json(); })
    .then(uygulamalariCiz)
    .catch(function () {
      $('izgara').innerHTML = '<div class="bildirim bos" style="grid-column:1/-1">Uygulama listesi yüklenemedi.</div>';
    });

  // ---- Ara sıra sahte sistem bildirimleri ----
  var SISTEM = [
    { kim: 'SMASH!', avatar: 'gorseller/avatar/smash.jpg', renk: '#ff3e9e', metin: 'Nefesin mi daraldı choom? Bir SMASH! çek, şehri hisset. 💨 Şimdi 2 al 1 öde.', link: '/smash/' },
    { kim: 'CC METRO', renk: '#fce20a', metin: 'HAT 204 gecikmeli. Raylarda "kimliği belirsiz bir cisim" var. Tahmini bekleme: 40 dk.' },
    { kim: 'ReBoot', avatar: 'gorseller/avatar/reboot.jpg', renk: '#7de0c2', metin: 'Kafanızı sıfırlayın. Kapımız açık, duvarımız beyaz, çayımız ılık. SADECE 1000 eb.', link: '/reboot/' },
    { kim: 'AGENT OS', renk: '#22e3f0', metin: 'Güncelleme 20.45.7 hazır. Yeni: daha az reklam. (yalan)' },
    { kim: 'NCPD', renk: '#e01e37', metin: 'Bölgenizde sokağa çıkma uyarısı: 02:00 sonrası devriye yoğun.' },
    { kim: 'CC-TV', avatar: 'gorseller/avatar/cc-tv.jpg', renk: '#00d1ff', metin: 'Asit yağmuru uyarısı: şemsiyesiz dışarı çıkmayın. Krom parlatın.' }
  ];
  var sistemZaman, tostZaman;
  function sistemBildirimiPlanla() {
    clearTimeout(sistemZaman);
    sistemZaman = setTimeout(sistemBildirimiGoster, 40000 + Math.random() * 70000);
  }
  function sistemBildirimiGoster() {
    if (kilitli || document.hidden) { sistemBildirimiPlanla(); return; }
    var s = SISTEM[Math.floor(Math.random() * SISTEM.length)];
    var t = $('tost');
    t.classList.remove('gidiyor');
    t.dataset.link = s.link || '';
    t.dataset.ad = s.kim;
    t.innerHTML = avatarHTML({ ad: s.kim, avatar: s.avatar, renk: s.renk }, 'avatar') +
      '<div class="tost-govde"><div class="tost-ust"><b>' + kacis(s.kim) + '</b> · şimdi</div>' + kacis(s.metin) + '</div>';
    t.hidden = false;
    clearTimeout(tostZaman);
    tostZaman = setTimeout(tostKapat, 5000);
    sistemBildirimiPlanla();
  }
  function tostKapat() {
    var t = $('tost'); t.classList.add('gidiyor');
    setTimeout(function () { t.hidden = true; t.classList.remove('gidiyor'); }, 300);
  }
  $('tost').addEventListener('click', function () {
    var link = this.dataset.link;
    tostKapat();
    if (link && !kilitli) pencereAc(link, this.dataset.ad || 'Uygulama');
  });

  // ---- Service worker ----
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(function () {});
    });
  }
})();
