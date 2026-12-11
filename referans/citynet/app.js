/* CityNet: Constant City sosyal ağı. Sade JS, veri data/ altındaki JSON dosyalarından gelir. */
(function () {
  'use strict';

  var app = document.getElementById('app');
  var backBtn = document.getElementById('back');
  var titleEl = document.getElementById('topbar-title');

  var hesaplar = {};   // id -> hesap
  var gonderiler = []; // dosyadaki sıra: sona eklenen en yenisi
  var byId = {};       // id -> gönderi
  var feedScroll = 0;  // profilden dönünce akışta kalınan yer

  /* ---------- yardımcılar ---------- */

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function sayi(n) {
    n = Number(n) || 0;
    function kisa(x) { return (Math.round(x * 10) / 10).toString().replace('.', ','); }
    if (n >= 1e6) return kisa(n / 1e6) + 'Mn';
    if (n >= 1e4) return Math.round(n / 1e3) + 'B';
    if (n >= 1e3) return kisa(n / 1e3) + 'B';
    return String(n);
  }

  function basHarf(ad) {
    var t = String(ad || '?').trim();
    return t ? t.charAt(0).toLocaleUpperCase('tr-TR') : '?';
  }

  function hesapAl(id) {
    return hesaplar[id] || { id: id, ad: id, kullanici: id, bio: '', avatar: null, renk: '#888', dogrulanmis: false, _yok: true };
  }

  // Zincirin en üstündeki ana gönderiyi bul (döngü ve kayıp ebeveyne karşı korumalı).
  function kokBul(g) {
    var seen = {};
    var cur = g;
    while (cur.yanit_to && byId[cur.yanit_to] && !seen[cur.id]) {
      seen[cur.id] = true;
      cur = byId[cur.yanit_to];
    }
    return cur;
  }

  /* ---------- parçalar ---------- */

  function avatarHTML(h, boyut) {
    var cls = 'avatar' + (boyut ? ' avatar-' + boyut : '');
    var renk = esc(h.renk || '#888');
    var harf = esc(basHarf(h.ad));
    if (h.avatar) {
      return '<span class="' + cls + '" style="--c:' + renk + '">' +
        '<img src="' + esc(h.avatar) + '" alt="" loading="lazy" ' +
        'onerror="this.remove()"><b>' + harf + '</b></span>';
    }
    return '<span class="' + cls + '" style="--c:' + renk + '"><b>' + harf + '</b></span>';
  }

  var TIK = '<svg class="tik" viewBox="0 0 24 24" aria-label="Doğrulanmış hesap"><path d="M12 1.5l2.6 2 3.2-.3 1 3.1 2.8 1.6-.8 3.1 1.4 2.9-2.5 2-.3 3.2-3.2.6-1.9 2.6-3-1.2-3 1.2-1.9-2.6-3.2-.6-.3-3.2-2.5-2 1.4-2.9-.8-3.1 2.8-1.6 1-3.1 3.2.3z"/><path class="tik-i" d="M7.5 12.3l3 3 6-6.3"/></svg>';

  var IKON_YANIT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>';
  var IKON_YENIDEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4L3 8l4 4M3 8h13a4 4 0 014 4v1M17 20l4-4-4-4M21 16H8a4 4 0 01-4-4v-1"/></svg>';
  var IKON_BEGENI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/></svg>';

  function yanitSayisi(g) {
    var n = 0;
    for (var i = 0; i < gonderiler.length; i++) if (gonderiler[i].yanit_to === g.id) n++;
    return n;
  }

  // opts.etiket: "@x'e yanıt" satırını göster; opts.zincir: altta zincir çizgisi
  function kartHTML(g, opts) {
    opts = opts || {};
    var h = hesapAl(g.hesap);
    var link = '#/' + encodeURIComponent(h.id);
    var cls = 'post' + (opts.yanit ? ' post-reply' : '') + (opts.zincir ? ' has-thread' : '');

    var etiket = '';
    if (opts.etiket && g.yanit_to) {
      var ebeveyn = byId[g.yanit_to];
      if (ebeveyn) {
        var eh = hesapAl(ebeveyn.hesap);
        etiket = '<div class="replying">↳ <a href="#/' + encodeURIComponent(eh.id) + '">@' +
          esc(eh.kullanici) + "</a> gönderisine yanıt</div>";
      }
    }

    var gorsel = '';
    if (g.gorsel) {
      gorsel = '<figure class="media"><img src="' + esc(g.gorsel) + '" alt="" loading="lazy" ' +
        'onerror="this.parentNode.remove()"></figure>';
    }

    return '' +
      '<article class="' + cls + '" style="--c:' + esc(h.renk || '#888') + '" id="g-' + esc(g.id) + '">' +
        '<a class="post-av" href="' + link + '" aria-label="' + esc(h.ad) + ' profili">' + avatarHTML(h) + '</a>' +
        '<div class="post-body">' +
          '<header class="post-head">' +
            '<a class="name" href="' + link + '">' + esc(h.ad) + '</a>' +
            (h.dogrulanmis ? TIK : '') +
            '<a class="handle" href="' + link + '">@' + esc(h.kullanici) + '</a>' +
          '</header>' +
          '<div class="post-time">' + esc(g.zaman) + '</div>' +
          etiket +
          '<p class="text">' + esc(g.metin) + '</p>' +
          gorsel +
          '<footer class="stats">' +
            '<span title="Yanıt">' + IKON_YANIT + sayi(yanitSayisi(g)) + '</span>' +
            '<span class="st-re" title="Yeniden paylaşım">' + IKON_YENIDEN + sayi(g.yeniden) + '</span>' +
            '<span class="st-like" title="Beğeni">' + IKON_BEGENI + sayi(g.begeni) + '</span>' +
          '</footer>' +
        '</div>' +
      '</article>';
  }

  /* ---------- görünümler ---------- */

  function akisGoster() {
    backBtn.hidden = true;
    titleEl.textContent = '';
    document.title = 'CityNet';

    // Ana gönderiler ve onlara bağlı yanıtlar (dosya sırasıyla, eskiden yeniye).
    var zincir = {};
    var kokler = [];
    gonderiler.forEach(function (g) {
      var kok = kokBul(g);
      if (kok === g) { kokler.push(g); zincir[g.id] = zincir[g.id] || []; }
      else (zincir[kok.id] = zincir[kok.id] || []).push(g);
    });
    kokler.reverse(); // en yeni ana gönderi üstte

    if (!kokler.length) {
      app.innerHTML = '<div class="state">Ağ sessiz. Henüz gönderi yok.</div>';
      return;
    }

    var html = '<div class="feed">';
    kokler.forEach(function (kok) {
      var yanitlar = zincir[kok.id] || [];
      html += '<section class="thread">';
      html += kartHTML(kok, { zincir: yanitlar.length > 0 });
      yanitlar.forEach(function (y, i) {
        html += kartHTML(y, {
          yanit: true,
          zincir: i < yanitlar.length - 1,
          etiket: y.yanit_to !== kok.id // yanıta yanıtsa kime yazıldığını göster
        });
      });
      html += '</section>';
    });
    html += '<div class="feed-end">// akışın sonu //</div></div>';
    app.innerHTML = html;
    window.scrollTo(0, feedScroll);
  }

  function profilGoster(id) {
    var h = hesaplar[id];
    backBtn.hidden = false;
    if (!h) {
      titleEl.textContent = '';
      app.innerHTML = '<div class="state">Bu hesap ağda bulunamadı.<br><a href="#/">Akışa dön</a></div>';
      window.scrollTo(0, 0);
      return;
    }
    titleEl.textContent = h.ad;
    document.title = h.ad + ' (@' + h.kullanici + ') · CityNet';

    var kendi = gonderiler.filter(function (g) { return g.hesap === id; }).reverse();
    var toplamBegeni = kendi.reduce(function (t, g) { return t + (Number(g.begeni) || 0); }, 0);

    var html = '' +
      '<section class="profile" style="--c:' + esc(h.renk || '#888') + '">' +
        '<div class="cover" aria-hidden="true"></div>' +
        '<div class="profile-main">' +
          avatarHTML(h, 'xl') +
          '<h1 class="p-name">' + esc(h.ad) + (h.dogrulanmis ? TIK : '') + '</h1>' +
          '<div class="p-handle">@' + esc(h.kullanici) + '</div>' +
          (h.bio ? '<p class="p-bio">' + esc(h.bio) + '</p>' : '') +
          '<div class="p-stats"><span><b>' + kendi.length + '</b> gönderi</span>' +
          '<span><b>' + sayi(toplamBegeni) + '</b> beğeni</span></div>' +
        '</div>' +
        '<div class="tabs"><span class="tab-on">Gönderiler</span></div>' +
      '</section>';

    if (!kendi.length) {
      html += '<div class="state">Bu hesap henüz bir şey paylaşmadı.</div>';
    } else {
      html += '<div class="feed">';
      kendi.forEach(function (g) { html += '<section class="thread">' + kartHTML(g, { etiket: true }) + '</section>'; });
      html += '</div>';
    }
    app.innerHTML = html;
    window.scrollTo(0, 0);
  }

  /* ---------- yönlendirme ---------- */

  var sonRota = null;
  function rota() {
    var hash = location.hash.replace(/^#\/?/, '');
    var id = decodeURIComponent(hash.split('/')[0] || '');
    if (sonRota === '' && id) feedScroll = window.scrollY; // akıştan çıkarken yeri hatırla
    sonRota = id;
    if (id) profilGoster(id); else akisGoster();
  }

  // Uygulama içinde gezildiyse geri git; profile doğrudan linkle gelindiyse akışa dön.
  var icGezinti = 0;
  backBtn.addEventListener('click', function () {
    if (icGezinti > 0) { icGezinti -= 2; history.back(); }
    else location.hash = '#/';
  });
  window.addEventListener('hashchange', function () { icGezinti++; rota(); });

  /* ---------- açılış ---------- */

  function jsonAl(yol) {
    return fetch(yol, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(yol + ' okunamadı (' + r.status + ')');
      return r.json();
    });
  }

  Promise.all([jsonAl('data/hesaplar.json'), jsonAl('data/gonderiler.json')])
    .then(function (sonuc) {
      (sonuc[0] || []).forEach(function (h) { hesaplar[h.id] = h; });
      gonderiler = (sonuc[1] || []).filter(function (g) { return g && g.id; });
      gonderiler.forEach(function (g) { byId[g.id] = g; });
      rota();
    })
    .catch(function (err) {
      var yerel = location.protocol === 'file:';
      app.innerHTML = '<div class="state err">BAĞLANTI KOPTU<br><small>' +
        (yerel ? 'Dosyayı doğrudan açınca veri okunmuyor. Klasörde <code>python -m http.server</code> çalıştırıp <code>localhost:8000</code> adresini aç.'
               : esc(err.message)) + '</small></div>';
    });

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', function () {
      try { navigator.serviceWorker.register('sw.js').catch(function () {}); } catch (e) { /* yoksay */ }
    });
  }
})();
