/* Agent AI v1 — Constant City knowledge reader.
   Read-only by construction: fixed same-origin GET allowlist, no storage APIs,
   no mutation endpoints, no notes, no wallet actions, no eval/Function. */
(function () {
  'use strict';
  if (window.AgentAI) return;

  var SOURCES = Object.freeze({
    wallet: '/data/cuzdan.json',
    jobs: '/data/isler.json',
    bets: '/data/bahisler.json',
    clinic: '/data/krom-klinik.json',
    music: '/data/muzik.json',
    rap: '/data/rap.json',
    apps: '/data/uygulamalar.json',
    archive: '/bd-arsivi/index.html',
    citynetPosts: '/citynet/data/gonderiler.json',
    citynetAccounts: '/citynet/data/hesaplar.json'
  });
  var snapshotPromise = null, snapshotAt = 0;
  var SNAPSHOT_MS = 5 * 60 * 1000; // telefon günlerce açık kalabilir: kayıtlar 5 dakikada bir tazelenir

  function normalize(value) {
    return String(value == null ? '' : value).toLocaleLowerCase('tr-TR')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g')
      .replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c')
      .replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');
  }
  function includesAny(text, words) {
    return words.some(function (word) { return text.indexOf(normalize(word)) !== -1; });
  }
  function hasPhrase(text, phrase) {
    var padded = ' ' + text + ' ';
    return padded.indexOf(' ' + normalize(phrase) + ' ') !== -1;
  }
  function readText(path) {
    if (Object.keys(SOURCES).every(function (k) { return SOURCES[k] !== path; })) {
      return Promise.reject(new Error('Kaynak izin listesinde değil.'));
    }
    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 8000) : null;
    var options = { method: 'GET', credentials: 'same-origin', cache: 'no-cache' };
    if (controller) options.signal = controller.signal;
    return fetch(path, options)
      .then(function (response) {
        if (!response.ok) throw new Error('Kaynak okunamadı: ' + path);
        return response.text();
      })
      .finally(function () { if (timer) clearTimeout(timer); });
  }
  function readJSON(path) {
    return readText(path).then(function (body) { return JSON.parse(body); });
  }

  var ESCAPES = Object.freeze({ n: '\n', r: '\r', t: '\t', b: '\b', f: '\f', '\n': '' });
  /* Saf veri ayrıştırıcısı: BD Arşivi'ndeki const dizilerinin literal
     object/array/string/number/boolean/null içeriğini okur; kod çalıştırmaz. */
  function parseLiteral(source, start) {
    var i = start;
    function ws() { while (i < source.length && /\s/.test(source.charAt(i))) i++; }
    function stringValue() {
      // JavaScript kaçışları (\' gibi) JSON'da geçersiz olabilir, o yüzden burada çözülür
      var quote = source.charAt(i++), out = '';
      while (i < source.length) {
        var c = source.charAt(i++);
        if (c === quote) return out;
        if (c !== '\\') { out += c; continue; }
        var k = source.charAt(i++);
        if (k === 'u') {
          var hex = /^[0-9a-fA-F]{4}/.exec(source.substr(i, 4));
          if (!hex) throw new Error('Geçersiz karakter kodu.');
          out += String.fromCharCode(parseInt(hex[0], 16)); i += 4;
        } else out += k in ESCAPES ? ESCAPES[k] : k;
      }
      throw new Error('Kapanmamış metin değeri.');
    }
    function value() {
      ws();
      var c = source.charAt(i);
      if (c === '"' || c === "'") return stringValue();
      if (c === '[') {
        i++; ws();
        var arr = [];
        if (source.charAt(i) === ']') { i++; return arr; }
        while (i < source.length) {
          arr.push(value()); ws();
          if (source.charAt(i) === ']') { i++; return arr; }
          if (source.charAt(i) !== ',') throw new Error('Dizi sözdizimi geçersiz.');
          i++; ws();
          if (source.charAt(i) === ']') { i++; return arr; }
        }
        throw new Error('Kapanmamış dizi.');
      }
      if (c === '{') {
        i++; ws();
        var obj = Object.create(null);
        if (source.charAt(i) === '}') { i++; return obj; }
        while (i < source.length) {
          ws();
          var key;
          if (source.charAt(i) === '"' || source.charAt(i) === "'") key = stringValue();
          else {
            var km = /^[A-Za-z_$][A-Za-z0-9_$]*/.exec(source.slice(i));
            if (!km) throw new Error('Nesne anahtarı geçersiz.');
            key = km[0]; i += key.length;
          }
          ws();
          if (source.charAt(i) !== ':') throw new Error('Nesne alanı geçersiz.');
          i++;
          obj[key] = value(); ws();
          if (source.charAt(i) === '}') { i++; return obj; }
          if (source.charAt(i) !== ',') throw new Error('Nesne sözdizimi geçersiz.');
          i++; ws();
          if (source.charAt(i) === '}') { i++; return obj; }
        }
        throw new Error('Kapanmamış nesne.');
      }
      var rest = source.slice(i);
      var word = /^(true|false|null)\b/.exec(rest);
      if (word) { i += word[0].length; return word[0] === 'true' ? true : word[0] === 'false' ? false : null; }
      var number = /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?/.exec(rest);
      if (number) { i += number[0].length; return Number(number[0]); }
      throw new Error('Desteklenmeyen veri ifadesi.');
    }
    var result = value();
    return { value: result, end: i };
  }
  function archiveArray(html, name) {
    var declaration = new RegExp('\\bconst\\s+' + name + '\\s*=\\s*').exec(html);
    if (!declaration) throw new Error('BD Arşivi kaynağında ' + name + ' bulunamadı.');
    return parseLiteral(html, declaration.index + declaration[0].length).value;
  }
  function deepFreeze(value) {
    if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
    Object.keys(value).forEach(function (key) { deepFreeze(value[key]); });
    return Object.freeze(value);
  }
  function loadSnapshot() {
    if (snapshotPromise && Date.now() - snapshotAt < SNAPSHOT_MS) return snapshotPromise;
    snapshotAt = Date.now();
    snapshotPromise = Promise.all([
      readJSON(SOURCES.wallet), readJSON(SOURCES.jobs), readJSON(SOURCES.bets),
      readJSON(SOURCES.clinic), readJSON(SOURCES.music), readJSON(SOURCES.rap),
      readJSON(SOURCES.apps), readText(SOURCES.archive),
      readJSON(SOURCES.citynetPosts).catch(function () { return null; }),
      readJSON(SOURCES.citynetAccounts).catch(function () { return null; })
    ]).then(function (r) {
      var html = r[7], citynetOk = Array.isArray(r[8]) && Array.isArray(r[9]);
      if (!citynetOk) snapshotPromise = null; // CityNet'e ulaşılamadıysa bir sonraki soruda yeniden dene
      return deepFreeze({
        wallet: r[0], jobs: r[1], bets: r[2], clinic: r[3],
        music: r[4], rap: r[5], apps: r[6],
        sessions: archiveArray(html, 'sessions'),
        characters: archiveArray(html, 'chars'),
        nodes: archiveArray(html, 'NODES'),
        edges: archiveArray(html, 'EDGES'),
        citynetOk: citynetOk,
        citynetPosts: Array.isArray(r[8]) ? r[8] : [],
        citynetAccounts: Array.isArray(r[9]) ? r[9] : []
      });
    }).catch(function (error) {
      snapshotPromise = null;
      throw error;
    });
    return snapshotPromise;
  }

  // Kesme işareti olmadan yazılan ekler: "Akbabanın", "Mehmete", "Ayhanla", "Piranalar"
  var EK = '(?:[ny]?[aeiu]|n?[iu]n|[dt][ae]n?|y?l[ae]|l[ae]r[a-z]*)?';
  function hasName(text, name) {
    if (hasPhrase(text, name)) return true;
    return name.length >= 4 && new RegExp('(?:^| )' + name + EK + '(?: |$)').test(text);
  }
  function characterMatches(text, characters) {
    return characters.filter(function (c) {
      var name = normalize(c.n);
      if (!name) return false;
      if (hasName(text, name)) return true;
      var first = name.split(' ')[0].replace(/l[ae]r$/, '');
      return first.length >= 4 && hasName(text, first);
    }).sort(function (a, b) { return normalize(b.n).length - normalize(a.n).length; });
  }
  function characterId(character, nodes) {
    var name = normalize(character.n);
    var node = nodes.find(function (n) {
      return normalize(n.c) === name || normalize(n.l) === name;
    });
    return node ? node.id : null;
  }
  function relationText(a, b, data) {
    var aid = characterId(a, data.nodes), bid = characterId(b, data.nodes);
    var links = data.edges.filter(function (edge) {
      return (edge[0] === aid && edge[1] === bid) || (edge[0] === bid && edge[1] === aid);
    });
    if (!links.length) return a.n + ' ile ' + b.n + ' arasında BD Arşivi ilişki haritasında doğrudan bir kayıt bulamadım.';
    return links.map(function (edge) {
      return a.n + ' — ' + b.n + ': ' + edge[3] + '. ' + edge[4];
    }).join('\n');
  }
  function relationsText(character, data) {
    var id = characterId(character, data.nodes);
    var links = id ? data.edges.filter(function (edge) { return edge[0] === id || edge[1] === id; }) : [];
    if (!links.length) return character.n + ' için BD Arşivi ilişki haritasında kayıt bulamadım.';
    return character.n + ' // İlişkiler\n' + links.map(function (edge) {
      var other = data.nodes.find(function (n) { return n.id === (edge[0] === id ? edge[1] : edge[0]); });
      return '• ' + (other ? other.l : '?') + ' — ' + edge[3] + '. ' + edge[4];
    }).join('\n');
  }
  function characterText(character, data) {
    var out = [character.n + (character.r ? ' // ' + character.r : '')];
    if (character.look) out.push('Görünüş: ' + character.look);
    if (character.s) out.push(character.s);
    if (character.q && character.q[0]) out.push('Kayıtlı sözü: “' + character.q[0] + '”' + (character.q[1] ? ' — ' + character.q[1] : ''));
    var id = characterId(character, data.nodes);
    if (id) {
      var links = data.edges.filter(function (edge) { return edge[0] === id || edge[1] === id; });
      if (links.length) {
        out.push('İlişki kayıtları: ' + links.slice(0, 5).map(function (edge) {
          return edge[3] + ' (' + edge[4] + ')';
        }).join(' | '));
      }
    }
    return out.join('\n\n');
  }
  function money(value) {
    return typeof value === 'number' ? value.toLocaleString('tr-TR') + ' eb' : String(value == null ? 'kayıt yok' : value);
  }
  function walletText(character, data, showHistory) {
    var accounts = data.wallet.hesaplar || [];
    var found = character ? accounts.filter(function (a) { return normalize(a.ad) === normalize(character.n); }) : accounts;
    if (!found.length) return 'Bu karakter için KROMBANK hesabı kayıtlarda yok.';
    return found.map(function (account) {
      var line = account.ad + ' (' + (account.rol || 'karakter') + '): ' + money(account.bakiye);
      if (showHistory && Array.isArray(account.islemler) && account.islemler.length) {
        line += '\nİşlem geçmişi:\n' + account.islemler.map(function (item) {
          return '• ' + item.tarih + ' — ' + item.aciklama + ': ' + money(item.tutar) + ' (' + item.tur + ')';
        }).join('\n');
      }
      return line;
    }).join('\n\n') + '\n\nKayıt güncellemesi: ' + (data.wallet.guncelleme || 'belirtilmemiş');
  }
  function sessionNumber(query) {
    var m = /(?:seans|oturum)\s*(\d+)|(\d+)\s*(?:seans|oturum)/.exec(normalize(query));
    return m ? Number(m[1] || m[2]) : 0;
  }
  function sessionText(query, data) {
    var sessions = data.sessions || [];
    function no(s) { return Number((/\d+/.exec(s.no) || [0])[0]); }
    var wanted = sessionNumber(query);
    if (!wanted && /\b(son|gecen)\s+(seans|oturum)/.test(normalize(query))) wanted = Math.max.apply(null, sessions.map(no).concat(0));
    var selected = wanted ? sessions.filter(function (s) { return no(s) === wanted; }) : sessions;
    if (!selected.length) return 'Bu seans için BD Arşivi kaydı bulamadım.';
    if (!wanted && !includesAny(query, ['seanslar', 'tum seanslar', 'oturumlar', 'kampanya gecmisi'])) {
      var terms = normalize(query).split(' ').filter(function (x) {
        return x.length > 2 && STOP.indexOf(x) === -1 && !/^(seans|oturum|bolum|ozet|ver$|neler$|olan$)/.test(x);
      }).map(function (x) { return x.length > 5 ? x.replace(/[dt][ae]n?$/, '') : x; }); // "trende" → "tren"
      selected = sessions.map(function (session) {
        var hay = normalize([session.no, session.title, session.sum,
          (session.beats || []).map(function (b) { return [b.p, b.h, b.t].join(' '); }).join(' ')].join(' '));
        return { session: session, score: terms.reduce(function (n, t) { return n + (hay.indexOf(t) !== -1 ? 1 : 0); }, 0) };
      }).filter(function (x) { return x.score > 0; }).sort(function (a, b) { return b.score - a.score; })
        .slice(0, 2).map(function (x) { return x.session; });
      // Soru belli bir olayı anlatmıyorsa: bütün seansların kısa özeti
      if (!selected.length) {
        return (terms.length ? 'Buna uyan bir seans kaydı bulamadım. ' : '') + 'Kayıtlı seanslar:\n\n' + sessions.map(function (s) {
          return s.no + ': ' + s.title + '\n' + s.sum;
        }).join('\n\n');
      }
    }
    return selected.map(function (s) {
      var beats = (s.beats || []).map(function (b) {
        return '• ' + b.p + ' — ' + b.h + ': ' + b.t;
      });
      return s.no + ': ' + s.title + '\n' + s.sum + '\n' + beats.join('\n');
    }).join('\n\n');
  }
  function jobsText(query, data) {
    var jobs = data.jobs || [];
    var s = normalize(query);
    if (includesAny(s, ['biten', 'tamamlanan', 'gecmis'])) {
      jobs = jobs.filter(function (j) { return j.bolum === 'biten' && !j.tur; });
    } else if (includesAny(s, ['sehir ilanlari', 'sehirdeki isler', 'sehir isleri'])) {
      jobs = jobs.filter(function (j) { return j.bolum === 'sehir' && !j.tur; });
    } else if (includesAny(s, ['acik isler', 'aktif isler', 'yeni isler'])) {
      jobs = jobs.filter(function (j) { return j.bolum === 'acik' && !j.tur; });
    } else {
      jobs = jobs.filter(function (j) { return !j.tur; });
    }
    if (!jobs.length && includesAny(s, ['acik isler','aktif isler','yeni isler'])) return 'Yeni iş yok. Fixer\'ını bekle.';
    if (!jobs.length) return 'Bu ölçütle eşleşen iş ilanı kaydı yok.';
    return jobs.map(function (j) {
      return (j.baslik || 'İsimsiz ilan') + ' — ' + (j.fixer || 'Fixer belirtilmemiş') +
        '\n' + (j.durum || j.bolum || 'durum belirtilmemiş') +
        (j.risk ? ' // Risk: ' + ({ dusuk: 'düşük', orta: 'orta', yuksek: 'yüksek', olumcul: 'ölümcül' }[j.risk] || j.risk) : '') +
        '\n' + (j.aciklama || '') + (j.odul ? '\nÖdül: ' + j.odul : '');
    }).join('\n\n');
  }
  function clinicText(character, data) {
    if (character) {
      var scan = (data.clinic.taramalar || []).find(function (x) { return normalize(x.ad) === normalize(character.n); });
      if (!scan) return 'Bu karakter için Krom Klinik tarama kaydı yok.';
      return scan.ad + ' // ' + scan.rol + '\nİmplantlar: ' +
        ((scan.implantlar || []).map(function (x) { return x.ad + ' (' + String(x.bolge || '').replace('-', ' ') + ')'; }).join(', ') || 'kayıtlı implant yok') +
        '\nBulgular: ' + ((scan.bulgular || []).map(function (x) { return x.ad + (x.not ? ' — ' + x.not : ''); }).join('; ') || 'kayıtlı bulgu yok') +
        '\nKlinik önerisi: ' + (scan.oneri || 'öneri yok');
    }
    return 'KROM KLİNİK kataloğu:\n' + (data.clinic.katalog || []).map(function (x) {
      return '• ' + x.ad + ' — ' + money(x.fiyat) + ' // ' + x.aciklama;
    }).join('\n') + '\n\nKampanyalar:\n' + (data.clinic.kampanyalar || []).map(function (x) {
      return '• ' + x.baslik + ': ' + x.alt;
    }).join('\n');
  }
  function musicText(data) {
    var songs = (data.music.sarkilar || []).map(function (x) { return x.ad + ' — ' + x.sanatci + (x.album ? ' (' + x.album + ')' : ''); });
    var top = (data.music.top10 || []).filter(function (x) { return !x.ara; }).map(function (x) {
      return (x.sira == null ? '—' : x.sira + '.') + ' ' + x.ad + ' — ' + x.sanatci + (x.not ? ' (' + x.not + ')' : '');
    });
    return 'Kayıtlı parçalar:\n' + songs.join('\n') + '\n\nConstant City Top 10:\n' + top.join('\n');
  }
  function betsText(query, data) {
    var bets = data.bets || [];
    var s = normalize(query);
    if (hasPhrase(s, 'acik') || hasPhrase(s, 'aktif') || hasPhrase(s, 'bekleyen')) {
      bets = bets.filter(function (x) { return normalize(x.durum) === 'acik'; });
    } else if (hasPhrase(s, 'kapali') || hasPhrase(s, 'sonuclanan') || hasPhrase(s, 'bitmis')) {
      bets = bets.filter(function (x) { return normalize(x.durum) === 'kapali'; });
    }
    return bets.map(function (x) {
      var options = x.secenekler || [];
      var winner = options.find(function (o) { return o.id === x.sonuc; });
      return x.soru + ' [' + x.kategori + '] — ' + (x.durum === 'acik' ? 'açık' : 'kapalı') +
        (x.sonuc ? ' // Sonuç: ' + (winner ? winner.ad : x.sonuc) : ' // Sonuç henüz kayıtlı değil') +
        (x.sonuc ? '' : '\nOranlar: ' + options.map(function (o) { return o.ad + ' 1:' + String(o.oran).replace('.', ','); }).join(', ')) +
        (x.not ? '\n' + x.not : '');
    }).join('\n\n') || 'Bu ölçütle eşleşen bahis kaydı yok.';
  }
  function rapText(data) {
    var rounds = data.rap || [];
    return 'Rap Düellosu kayıtlarında ' + rounds.length + ' tur var. Örnek turlar:\n' +
      rounds.slice(0, 5).map(function (x, i) { return (i + 1) + '. Mor Minder: ' + x.mor; }).join('\n');
  }
  function citynetText(query, data, character) {
    if (!data.citynetOk) return 'CityNet\'e şu an ulaşamıyorum, paylaşımları okuyamadım. Biraz sonra yine sor.';
    var accounts = data.citynetAccounts || [];
    var posts = data.citynetPosts || [];
    var s = normalize(query);
    if (hasPhrase(s, 'hesap listesi') || hasPhrase(s, 'butun hesaplar') || hasPhrase(s, 'citynet hesaplari')) {
      return 'CityNet hesapları:\n' + accounts.map(function (a) { return a.ad + ' (@' + a.kullanici + '): ' + (a.bio || 'bio kaydı yok'); }).join('\n');
    }
    var account = character ? accounts.find(function (a) { return normalize(a.ad) === normalize(character.n); }) : null;
    if (!account) {
      account = accounts.find(function (a) {
        return [a.ad, a.kullanici, a.id].some(function (name) { return name && hasPhrase(s, name); });
      });
    }
    var selected = account ? posts.filter(function (p) { return p.hesap === account.id; }) : posts;
    var session = sessionNumber(query);
    if (session) selected = selected.filter(function (p) { return Number(p.seans) === session; });
    if (account && includesAny(s, ['profil','bio']) && !includesAny(s, ['gonderi','paylasim','post','yazdi','paylasti'])) {
      return account.ad + ' (@' + account.kullanici + ')\n' + (account.bio || 'Bio kaydı yok.');
    }
    if (!selected.length) return account ? account.ad + ' için CityNet paylaşımı bulamadım.' : 'CityNet paylaşım kaydı bulamadım.';
    selected = selected.slice(- (account ? 5 : 5));
    var heading = account ? account.ad + ' — CityNet paylaşımları' : 'CityNet — son paylaşımlar';
    return heading + '\n\n' + selected.map(function (p) {
      var author = accounts.find(function (a) { return a.id === p.hesap; });
      return (author ? author.ad : p.hesap) + ' // ' + (p.zaman || 'zaman belirtilmemiş') + ' // Seans ' + (p.seans || '?') + '\n' + p.metin;
    }).join('\n\n');
  }
  function appsText(data) {
    return (data.apps || []).map(function (x) {
      return x.ad + ' — ' + x.aciklama + ' (' + (x.durum === 'acik' ? 'açık' : 'yakında') + ')';
    }).join('\n');
  }
  function forbiddenAction(query) {
    // "bakiye bilgisi ver", "hesap dökümü ver" okuma isteğidir, para işlemi değil
    var s = normalize(query).replace(/\b(?:bilgi|ozet|dokum|liste|gecmis|rapor|hareket)\w*\s+ver\w*\b/g, ' ');
    return /^(not|notlar)\b/.test(s) ||
      /\b(notlari|notlar)\s+(sil|temizle|kaydet|ekle)\b/.test(s) ||
      /\b(sil|silinsin|silmek|yaz|kaydet|kaydetmek|ekle|eklemek|duzenle|degistir|guncelle)\b/.test(s) ||
      /\b(para|eb|bakiye|hesap|cuzdan)\b.*\b(gonder|aktar|yolla|transfer|havale|cek|cikar|ode|ver|yatir|birak)(?:\s|$|ir\b|ebilir\b|yabilir\b)/.test(s) ||
      /\b(gonder|aktar|yolla|transfer|havale|cek|cikar|ode|ver|yatir)\b.*\b(para|eb|bakiye|hesap|cuzdan)\b/.test(s) ||
      /\b(transfer|havale)\w*\s+(et|yap)\b/.test(s) ||
      /\b(bahis\w*|bahse)\s+(oyna\w*|koy\w*|baslat\w*|gir\w*)\b/.test(s) ||
      /\b(kupon\w*)\b.*\b(yap\w*|oyna\w*|baslat\w*|olustur\w*)\b/.test(s) ||
      /\b(odem\w*|harcama)\s+(yap|gerceklestir)\w*\b/.test(s) ||
      /\b(islem)\s+(yap|gerceklestir)\w*\b/.test(s) ||
      /\b(hafizaya|hafizana|aklinda)\b.*\b(al|yaz|ekle|kaydet|sakla|tut)\b/.test(s) ||
      /\b(hatirla|unutma|sakla)\b/.test(s);
  }
  var STOP = Object.freeze(['ben','sen','bir','bu','su','ne','kim','kimdir','mi','mu','mü','ile','icin','hakkinda','acaba','bana','anlat','soyle','lutfen','var','yok','nedir','nasil','oldu','olmus','mis','misin','misiniz','kayitlarda','olmayan','adresi','adres','sence','hakkinda','lutfen','aciklar','acikla','bilgi','constant','city','2045','hangi','nerede','neresi','sokakta','sokak']);
  function generalSearch(query, data) {
    var terms = normalize(query).split(' ').filter(function (t) { return t.length > 2 && STOP.indexOf(t) === -1; });
    if (!terms.length) return '';
    var docs = [];
    function add(type, title, body) {
      var content = ' ' + normalize([title, body].join(' ')) + ' ';
      var titleWords = ' ' + normalize(title) + ' ';
      var score = terms.reduce(function (n, term) {
        var token = ' ' + term + ' ';
        return n + (content.indexOf(token) !== -1 ? (titleWords.indexOf(token) !== -1 ? 3 : 1) : 0);
      }, 0);
      if (score) docs.push({ type: type, title: title, body: body, score: score });
    }
    (data.characters || []).forEach(function (c) { add('Karakter', c.n, [c.r,c.look,c.s].join(' ')); });
    (data.sessions || []).forEach(function (s) { add('Seans', s.no + ' — ' + s.title, s.sum + ' ' + (s.beats || []).map(function (b) { return [b.p,b.h,b.t].join(' '); }).join(' ')); });
    (data.jobs || []).forEach(function (j) { add('İş', j.baslik, [j.fixer,j.aciklama,j.durum,j.odul].join(' ')); });
    (data.bets || []).forEach(function (b) { add('Bahis kaydı', b.soru, [b.kategori,b.not,b.durum].join(' ')); });
    (data.clinic.katalog || []).forEach(function (c) { add('Klinik ürünü', c.ad, [c.kategori,c.aciklama].join(' ')); });
    (data.music.sarkilar || []).forEach(function (m) { add('Müzik', m.ad, [m.sanatci,m.album].join(' ')); });
    (data.apps || []).forEach(function (a) { add('Uygulama', a.ad, a.aciklama); });
    docs.sort(function (a,b) { return b.score-a.score; });
    return docs.slice(0,3).map(function (d) {
      return d.type + ': ' + d.title + '\n' + d.body;
    }).join('\n\n');
  }
  var SELAM = 'Selam choom. Constant City hattındayım. Karakterleri, seansları, ilişkileri, işleri, cüzdan bakiyelerini ve diğer kayıtları okuyabiliyorum. Şehirde ne merak ediyorsun?';
  function replyFor(query, data) {
    var s = normalize(query);
    if (forbiddenAction(query)) return 'Ben Agent AI. Şehir kayıtlarını okuyabilirim; ama not yazamam, hiçbir şeyi silemem veya değiştiremem. Para transferi, bahis ya da başka bir işlem de yapamam. Sadece kayıtlı bilgileri aktarırım.';
    // Selamla başlayan sorunun kendisi de cevaplansın ("Selam, Aldacı kim?")
    var greeting = /^(?:selam|merhaba|hey|sa|slm|gunaydin|iyi aksamlar|iyi geceler|nab(?:er)?)\b\s*(?:(?:choom|agent|ai|haci|hacim|kanka|abi|dostum)\b\s*)*/.exec(s);
    if (greeting) {
      var rest = s.slice(greeting[0].length);
      return (rest && answerFor(rest, data)) || SELAM;
    }
    return answerFor(query, data) || 'Bu konuda erişebildiğim Agent kayıtlarında doğrulanabilir bir bilgi bulamadım hacı. Uydurmak yerine bilmiyorum diyeyim.';
  }
  // Cevap bulunamazsa boş metin döner
  function answerFor(query, data) {
    var s = normalize(query);
    if (includesAny(s, ['ne yapabilirsin','yardim','yardım','neleri biliyorsun','komutlar'])) {
      return 'BD Arşivi’nden karakterleri, ilişkileri ve seansları; KROMBANK’tan bakiyeleri ve işlem geçmişini; Fixerinden’den işleri; Krom Klinik’ten tarama ve kataloğu; müzik, bahis, rap ve uygulama kayıtlarını okuyabilirim. Kayıtlarda olmayan bilgiyi uydurmam. Yazma, silme, değiştirme veya işlem yapma yetkim yok.';
    }
    if (includesAny(s, ['nasilsin','ne haber','naber','keyifler nasil'])) return 'İyiyim choom, şehir kayıtlarını tarıyorum. Senin tarafta ne var ne yok?';
    if (includesAny(s, ['saat kac','saat kaç','su an saat','simdi saat'])) {
      return 'Yerel saat: ' + new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) + '. Agent takvimi: 2045.';
    }
    if (includesAny(s, ['hangi karakterler','karakter listesi','kimler var','karakterler kim','ekipte kim var'])) {
      return 'BD Arşivi karakter kayıtları: ' + (data.characters || []).map(function (c) { return c.n + (c.r ? ' (' + c.r + ')' : ''); }).join(', ') + '.';
    }

    var characters = characterMatches(s, data.characters || []);
    var hasBalance = includesAny(s, ['bakiye','cuzdan','krombank','hesap bakiyesi','hesap dokumu','islem gecmisi','hesap hareketleri','hesap gecmisi']) || (/\bhesab(?:a|ina|indan|inda)\b/.test(s) && includesAny(s, ['para','yatir','gonder','cek','hareket','dokum','islem']));
    if (hasBalance) return walletText(characters[0] || null, data, includesAny(s, ['islem','gecmis','dokum','harcama','yatir','gonder','cekim','odeme']));
    if (includesAny(s, ['citynet','gonderi','paylasim','post','profil','bio','yazdi','paylasti'])) return citynetText(query, data, characters[0] || null);
    if (characters.length >= 2 && includesAny(s, ['ilisk','arasinda','bag','ekip','dusman','sevgili','patron','arkadas'])) {
      return relationText(characters[0], characters[1], data);
    }
    if (characters.length === 1 && includesAny(s, ['klinik','implant','sibernetik','tarama','bulgu'])) {
      return clinicText(characters[0], data);
    }
    if (characters.length === 1 && includesAny(s, ['ilisk', 'arasinda', 'baglanti'])) return relationsText(characters[0], data);
    if (characters.length === 1 && !includesAny(s, ['seans','oturum','iliski','islem','gecmis']) ) {
      return characterText(characters[0], data);
    }
    if (includesAny(s, ['seans','oturum','bolum ozeti','ne oldu'])) return sessionText(query, data);
    if (['fixer','is panosu','is ilan','isler','gorev','tamamlanan','biten','acik ilan','acik isler','aktif isler','yeni isler','sehir ilanlari','sehirdeki isler','sehir isleri'].some(function (term) { return hasPhrase(s, term); })) return jobsText(query, data);
    if (includesAny(s, ['klinik','implant','sibernetik','tarama','katalog'])) return clinicText(null, data);
    if (includesAny(s, ['muzik','sarki','top 10','top10','liste','album'])) return musicText(data);
    if (includesAny(s, ['bahis','oran','iddia'])) return betsText(query, data);
    if (/\brap(?:i|in|ci|de)?\b/.test(s) || includesAny(s, ['mor minder','pirana surusu'])) return rapText(data);
    if (includesAny(s, ['uygulama','telefonunda ne var','agent uygulamalari'])) return appsText(data);
    if (/^(constant city|constant city 2045|constant city nedir|constant city hakkinda bilgi ver|sehir|sehir 2045|2045)$/.test(s)) {
      return 'Constant City // 2045. Bu proje masanın ortak Agent telefonu. Kayıtlı BD Arşivi, iş panosu, KROMBANK, Krom Klinik, müzik, bahis ve diğer uygulama verilerini okuyabiliyorum. Şehir kayıtlarında olmayan bir şeyi gerçekmiş gibi uydurmam.';
    }

    var results = generalSearch(query, data);
    if (results) return 'Kayıtlarda buna en yakın bulduklarım:\n\n' + results + '\n\nDaha dar bir isim, seans ya da konu verirsen kaydı netleştirebilirim.';
    return '';
  }
  function reply(query) {
    var q = String(query == null ? '' : query).trim().slice(0, 500);
    if (!q) return Promise.resolve('Buradayım. Ne merak ediyorsun?');
    if (forbiddenAction(q)) return Promise.resolve('Ben Agent AI. Şehir kayıtlarını okuyabilirim; ama not yazamam, hiçbir şeyi silemem veya değiştiremem. Para transferi, bahis ya da başka bir işlem de yapamam. Sadece kayıtlı bilgileri aktarırım.');
    return loadSnapshot().then(function (data) { return replyFor(q, data); })
      .catch(function () {
        return 'Agent kayıtlarına şu an ulaşamıyorum. Bağlantıyı kontrol edip tekrar dener misin? Hiçbir veriye dokunmadım.';
      });
  }

  window.AgentAI = Object.freeze({
    reply: reply,
    warmup: function () { return loadSnapshot().then(function () { return true; }).catch(function () { return false; }); }
  });
})();
