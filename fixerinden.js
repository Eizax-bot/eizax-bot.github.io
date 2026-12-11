/* Agent // Fixerinden: fixer ilanları. Veri: data/isler.json (her ilan bir satır). */
(function () {
  'use strict';

  var VERI = 'data/isler.json';
  var kutu = document.getElementById('fx-icerik');
  if (!kutu) return;

  // Bölümler bu sırayla görünür. "acik" boşken bekleme yazısı çıkar.
  var BOLUMLER = [
    { id: 'alinan', ad: 'ALINAN İŞ', bos: 'Elinde iş yok.' },
    { id: 'acik', ad: 'AÇIK İŞLER', bos: '<b>Yeni iş yok.</b>Fixer\'ını bekle.' },
    { id: 'biten', ad: 'BİTEN İŞLER', bos: 'Henüz biten iş yok.' },
    { id: 'sehir', ad: 'ŞEHİRDEN İLANLAR', bos: 'Şehir bugün sessiz.' }
  ];
  var RISK = { dusuk: 'DÜŞÜK RİSK', orta: 'ORTA RİSK', yuksek: 'YÜKSEK RİSK', olumcul: 'ÖLÜMCÜL' };

  function kacis(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function portre(x) {
    if (x.portre) return '<img class="fx-portre" src="' + kacis(x.portre) + '" alt="" loading="lazy">';
    if (x.simge) return '<span class="fx-portre simge" aria-hidden="true">' + kacis(x.simge) + '</span>';
    return '<span class="fx-portre" aria-hidden="true">' + kacis((x.fixer || x.marka || '?').charAt(0)) + '</span>';
  }

  function kart(x, one) {
    var stil = ' style="--renk:' + kacis(x.renk || '#22e3f0') + '"';
    if (x.tur === 'reklam') {
      var etiket = x.link ? 'a' : 'article';
      return '<' + etiket + ' class="fx-kart reklam"' + stil + (x.link ? ' href="' + kacis(x.link) + '" aria-label="' + kacis(x.marka + ': ' + x.baslik) + '"' : '') + '>' +
        '<span class="fx-sponsor">SPONSORLU</span>' + portre(x) +
        '<div class="fx-govde"><div class="fx-fixer">' + kacis(x.marka) + '</div>' +
        '<h4>' + kacis(x.baslik) + '</h4><p class="fx-aciklama">' + kacis(x.aciklama) + '</p></div>' +
        (x.slogan || x.link ? '<div class="fx-slogan">' + kacis(x.slogan || '') + (x.link ? '<span class="fx-git">İNCELE ›</span>' : '') + '</div>' : '') +
        '</' + etiket + '>';
    }
    return '<article class="fx-kart' + (one ? ' one' : '') + '"' + stil + '>' +
      (one && x.durum ? '<span class="fx-damga">' + kacis(x.durum) + '</span>' : '') +
      portre(x) +
      '<div class="fx-govde">' +
        '<div class="fx-fixer">' + kacis(x.fixer) + '</div>' +
        '<h4>' + kacis(x.baslik) + '</h4>' +
        '<p class="fx-aciklama">' + kacis(x.aciklama) + '</p>' +
        (x.not ? '<p class="fx-not">' + kacis(x.not) + '</p>' : '') +
      '</div>' +
      '<div class="fx-alt-satir">' +
        (x.odul ? '<span class="fx-odul">' + kacis(x.odul) + '</span>' : '<span class="fx-odul">—</span>') +
        (x.risk && RISK[x.risk] ? '<span class="fx-risk ' + x.risk + '">' + RISK[x.risk] + '</span>' : '') +
        (x.durum && !one ? '<span class="fx-durum">' + kacis(x.durum) + '</span>' : '') +
      '</div>' +
    '</article>';
  }

  function ciz(isler) {
    kutu.innerHTML = BOLUMLER.map(function (b) {
      var liste = isler.filter(function (x) { return x && x.bolum === b.id; });
      var sayi = liste.filter(function (x) { return x.tur !== 'reklam'; }).length;
      var ic = sayi
        ? liste.map(function (x) { return kart(x, b.id === 'alinan'); }).join('')
        : '<p class="fx-bos">' + b.bos + '</p>' + liste.map(function (x) { return kart(x); }).join('');
      return '<section class="fx-bolum ' + b.id + '"><h3 class="fx-baslik">' + b.ad + ' <span class="sayi">' + sayi + '</span></h3>' +
        '<div class="fx-liste">' + ic + '</div></section>';
    }).join('');
  }

  fetch(VERI, { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw r; return r.json(); })
    .then(ciz)
    .catch(function () { kutu.innerHTML = '<p class="fx-bos"><b>Bağlantı yok.</b>Fixerinden şu an ulaşılamıyor.</p>'; });
})();
