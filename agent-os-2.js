/* Agent OS 2.0 — isolated enhancement module. No changes to existing app logic. */
(function () {
  'use strict';
  if (window.__agentOS2Loaded) return;
  window.__agentOS2Loaded = true;
  var $ = function (s, root) { return (root || document).querySelector(s); };
  var KEY = 'agent-os2-settings';
  var defaults = { accent: 'yellow', motion: 'cinematic', night: false };
  var settings;
  try { settings = Object.assign({}, defaults, JSON.parse(localStorage.getItem(KEY) || '{}')); }
  catch (e) { settings = Object.assign({}, defaults); }
  var secretsKey = 'agent-os2-discoveries';
  function save() { try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch (e) {} }
  function discoveries() { try { var value = JSON.parse(localStorage.getItem(secretsKey) || '[]'); return Array.isArray(value) ? value : []; } catch (e) { return []; } }
  function discover(id, title, body) {
    var list = discoveries();
    if (list.some(function (x) { return x.id === id; })) return;
    list.push({ id: id, title: title, body: body, at: new Date().toISOString() });
    try { localStorage.setItem(secretsKey, JSON.stringify(list)); } catch (e) {}
    toast('GİZLİ KAYIT BULUNDU // ' + title);
  }
  function toast(message) {
    var old = $('#agent-os2-toast');
    if (!old) { old = document.createElement('div'); old.id = 'agent-os2-toast'; old.className = 'os2-toast'; document.getElementById('telefon').appendChild(old); }
    old.textContent = message; old.classList.add('show');
    clearTimeout(toast.timer); toast.timer = setTimeout(function () { old.classList.remove('show'); }, 2600);
  }
  function applySettings() {
    var root = document.documentElement;
    var colors = { yellow: '#fcee09', cyan: '#00e5ff', pink: '#ff2e9f' };
    root.style.setProperty('--os2-accent', colors[settings.accent] || colors.yellow);
    document.body.classList.toggle('os2-night', !!settings.night);
    document.body.classList.toggle('os2-static', settings.motion === 'minimal');
    document.body.classList.toggle('os2-subtle', settings.motion === 'subtle');
    save();
  }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  var lastFocus = null;
  var wallRefresh = null;
  // Duvar kâğıdı seçici: liste ve seçim app.js'teki window.AgentDuvar'dan gelir (tek kaynak, tek kayıt anahtarı).
  function buildWallpaperPicker() {
    var api = window.AgentDuvar;
    if (!api || !api.liste || !api.liste.length) return null;
    var wrap = el('div', 'os2-wall-wrap');
    wrap.appendChild(el('p', 'os2-wall-title', 'DUVAR KÂĞIDI'));
    var grid = el('div', 'os2-wall-grid'); grid.setAttribute('role', 'group'); grid.setAttribute('aria-label', 'Duvar kâğıdı seçimi');
    var caption = el('p', 'os2-muted os2-wall-caption'); caption.setAttribute('aria-live', 'polite');
    var buttons = {};
    function refresh() {
      var cur = api.secili();
      api.liste.forEach(function (w) {
        var on = w.dosya === cur, b = buttons[w.dosya];
        b.classList.toggle('secili', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (on) caption.textContent = 'Seçili: ' + w.ad;
      });
    }
    api.liste.forEach(function (w) {
      var b = el('button', 'os2-wall'); b.type = 'button'; b.dataset.dosya = w.dosya; b.setAttribute('aria-label', w.ad + ' duvar kâğıdı');
      var img = document.createElement('img');
      img.src = 'gorseller/duvar/' + (w.kucuk || w.dosya); img.alt = ''; img.width = 162; img.height = 288; img.loading = 'lazy'; img.decoding = 'async'; img.draggable = false;
      b.appendChild(img); b.appendChild(el('span', 'os2-wall-ad', w.ad));
      b.addEventListener('click', function () {
        if (api.secili() === w.dosya) return;
        b.classList.add('yukleniyor');
        api.sec(w.dosya, function (ok) {
          b.classList.remove('yukleniyor');
          if (!ok) toast('Duvar kâğıdı yüklenemedi. Çevrimdışı olabilir.');
          refresh();
        });
      });
      buttons[w.dosya] = b; grid.appendChild(b);
    });
    wrap.appendChild(grid); wrap.appendChild(caption);
    wallRefresh = refresh; refresh();
    return wrap;
  }
  function openPanel(kind) {
    var phone = $('#telefon');
    if (!phone || phone.classList.contains('kilitli')) return;
    var modal = $('#agent-os2-modal');
    if (!modal) return;
    lastFocus = document.activeElement;
    if (modal.hidden) { try { history.pushState(Object.assign({}, history.state || {}, { os2Modal: kind }), ''); } catch (e) {} }
    modal.hidden = false;
    modal.querySelectorAll('[data-os2-view]').forEach(function (v) { v.hidden = v.dataset.os2View !== kind; });
    modal.querySelector('.os2-title').textContent = kind === 'ai' ? 'AGENT CORE // ASİSTAN' : 'GİZLİ KAYITLAR';
    if (kind === 'secrets') renderSecrets();
    var first = modal.querySelector('button, input, select, [tabindex]:not([tabindex="-1"])');
    if (first) first.focus();
  }
  function closePanel(skipHistory) {
    var m = $('#agent-os2-modal');
    if (!m || m.hidden) return;
    if (!skipHistory && history.state && history.state.os2Modal) { history.back(); return; }
    m.hidden = true;
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }
  function guardLockedHome(phone) {
    var home = $('#ana');
    if (!home) return;
    var locked = phone.classList.contains('kilitli');
    home.inert = locked;
    home.setAttribute('aria-hidden', locked ? 'true' : 'false');
    var modal = $('#agent-os2-modal');
    if (locked && modal && !modal.hidden) {
      closePanel(true);
      if (history.state && history.state.os2Modal) history.back();
    }
  }
  function renderSecrets() {
    var list = $('#os2-secret-list'); if (!list) return;
    var found = discoveries();
    list.replaceChildren();
    if (!found.length) list.appendChild(el('p', 'os2-muted', 'Henüz gizli kayıt bulunamadı. Şehir seni izliyor.'));
    found.forEach(function (x) { var card = el('article', 'os2-secret'); card.appendChild(el('b', '', x.title)); card.appendChild(el('p', '', x.body)); list.appendChild(card); });
  }
  function answerLocal(q) {
    var s = q.toLowerCase();
    if (s.indexOf('not ') === 0 || s.indexOf('not:') === 0) {
      var note = q.replace(/^not\s*:?\s*/i, '').trim().slice(0, 240);
      if (!note) return 'Boş not kaydedemem. “Not: ...” şeklinde bir metin yaz.';
      var notes; try { notes = JSON.parse(localStorage.getItem('agent-os2-notes') || '[]'); } catch (e) { notes = []; }
      if (!Array.isArray(notes)) notes = [];
      notes.push(note);
      if (notes.length > 50) notes = notes.slice(-50);
      try { localStorage.setItem('agent-os2-notes', JSON.stringify(notes)); }
      catch (e) { return 'Not kaydedilemedi. Cihaz depolaması dolu veya kullanılamıyor.'; }
      return 'Not yerel cihaza kaydedildi. En fazla 50 not saklanıyor.';
    }
    if (s === 'notları sil' || s === 'notlari sil' || s === 'notları temizle' || s === 'notlari temizle') {
      try { localStorage.removeItem('agent-os2-notes'); return 'Bu cihazdaki yerel notlar silindi.'; }
      catch (e) { return 'Notlar silinemedi. Cihaz depolaması kullanılamıyor.'; }
    }
    if (s.indexOf('notlar') >= 0) {
      var saved; try { saved = JSON.parse(localStorage.getItem('agent-os2-notes') || '[]'); } catch (e) { saved = []; }
      if (!Array.isArray(saved)) saved = [];
      return saved.length ? 'Kayıtlı notların:\n' + saved.map(function (n, i) { return (i + 1) + '. ' + n; }).join('\n') : 'Henüz kayıtlı notun yok. “Not: ...” yazarak ekleyebilirsin.';
    }
    if (s.indexOf('saat') >= 0) return 'Yerel saat: ' + new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) + '. Şehir takvimi 2045.';
    if (s.indexOf('constant city') >= 0 || s.indexOf('şehir') >= 0) return 'Constant City // 2045. CCNET bağlantısı mevcut Agent ana ekranındaki şehir akışından sağlanıyor. Şehir verileri şu anda simüle ediliyor.';
    return 'Agent Core yerel modda. Not eklemek için “Not: ...”, notlarını görmek için “Notlar” yaz. Gerçek yapay zekâ bağlantısı henüz yapılandırılmadı; bu sürüm güvenli arayüz ve yerel komut prototipidir.';
  }
  function sendChat() {
    var input = $('#os2-chat-input'), log = $('#os2-chat-log');
    var q = input.value.trim(); if (!q) return;
    log.appendChild(el('div', 'os2-bubble user', q));
    input.value = '';
    log.appendChild(el('div', 'os2-bubble agent', answerLocal(q)));
    log.scrollTop = log.scrollHeight;
  }
  function trapTab(box, e) {
    var items = Array.prototype.slice.call(box.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter(function (n) { return n.offsetParent !== null; });
    if (!items.length) return;
    var first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  // SYSTEM CONTROL artık dişli (AYARLAR) panelinin içinde: vurgu rengi, animasyon, gece modu, duvar kâğıdı.
  function buildSettings() {
    var panel = $('#ayarlar'), host = $('#ayar-icerik'), phone = $('#telefon');
    if (!panel || !host || host.childNodes.length) return;
    function selectRow(label, key, options) {
      var row = el('label', 'os2-setting'); row.appendChild(el('span', '', label));
      var select = document.createElement('select'); options.forEach(function (o) { var op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; select.appendChild(op); });
      select.value = settings[key]; select.addEventListener('change', function () { settings[key] = select.value; applySettings(); }); row.appendChild(select); return row;
    }
    host.appendChild(selectRow('Vurgu rengi', 'accent', [['yellow','Neon sarı'],['cyan','Elektrik mavisi'],['pink','Neon pembe']]));
    host.appendChild(selectRow('Animasyon', 'motion', [['cinematic','Cinematic'],['subtle','Subtle'],['minimal','Minimal']]));
    [['night','Gece modu']].forEach(function (x) {
      var row = el('label', 'os2-setting'), cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = !!settings[x[0]];
      cb.addEventListener('change', function () { settings[x[0]] = cb.checked; applySettings(); });
      row.appendChild(el('span', '', x[1])); row.appendChild(cb); host.appendChild(row);
    });
    var wall = buildWallpaperPicker(); if (wall) host.appendChild(wall);
    host.appendChild(el('p', 'os2-muted', 'Ayarlar yalnızca Agent OS arayüzünü etkiler; iOS sistem ayarlarını değiştirmez.'));

    // Escape, odak tuzağı ve Geri tuşu (SYSTEM'deki davranış aynen korunur)
    var closeBtn = $('#ayar-kapat'), gearBtn = $('#ayar-dugme'), wasOpen = !panel.hidden;
    panel.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); panel.hidden = true; return; }
      if (e.key === 'Tab') trapTab(panel, e);
    });
    if (window.MutationObserver) new MutationObserver(function () {
      var open = !panel.hidden;
      if (open === wasOpen) return;
      wasOpen = open;
      if (open) {
        try { history.pushState(Object.assign({}, history.state || {}, { os2Settings: 1 }), ''); } catch (e) {}
        if (closeBtn) closeBtn.focus({ preventScroll: true });
      } else {
        if (history.state && history.state.os2Settings) history.back();
        if (gearBtn && phone && !phone.classList.contains('kilitli')) gearBtn.focus({ preventScroll: true });
      }
    }).observe(panel, { attributes: true, attributeFilter: ['hidden'] });
    window.addEventListener('popstate', function () {
      if (!panel.hidden && !(history.state && history.state.os2Settings)) panel.hidden = true;
    });
  }
  function build() {
    var phone = $('#telefon');
    if (!phone || $('#agent-os2-modal')) return;
    var modal = el('section', 'os2-modal'); modal.id = 'agent-os2-modal'; modal.hidden = true; modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-label', 'Agent OS paneli');
    var box = el('div', 'os2-box'), top = el('header', 'os2-modal-head');
    top.appendChild(el('b', 'os2-title', 'AGENT CORE'));
    var close = el('button', 'os2-close', '×'); close.type = 'button'; close.setAttribute('aria-label', 'Paneli kapat'); close.addEventListener('click', function () { closePanel(); }); top.appendChild(close); box.appendChild(top);
    var ai = el('div', 'os2-view'); ai.dataset.os2View = 'ai';
    ai.appendChild(el('p', 'os2-muted', 'PERSONAL SYSTEM // LOCAL CORE'));
    var log = el('div', 'os2-chat-log'); log.id = 'os2-chat-log'; log.appendChild(el('div', 'os2-bubble agent', 'Bağlantı hazır. Şimdilik yerel komut modundayım; gerçek AI servisi henüz bağlanmadı.'));
    var form = el('form', 'os2-chat-form'), input = document.createElement('input'); input.id = 'os2-chat-input'; input.placeholder = 'Agent’a yaz…'; input.maxLength = 500; input.autocomplete = 'off';
    var send = el('button', '', 'GÖNDER'); send.type = 'submit'; form.appendChild(input); form.appendChild(send); form.addEventListener('submit', function (e) { e.preventDefault(); sendChat(); });
    ai.appendChild(log); ai.appendChild(form); box.appendChild(ai);
    var secrets = el('div', 'os2-view'); secrets.dataset.os2View = 'secrets'; secrets.id = 'os2-secret-list'; box.appendChild(secrets);
    modal.appendChild(box); phone.appendChild(modal);
    modal.addEventListener('click', function (e) { if (e.target === modal) closePanel(); });
    window.addEventListener('popstate', function () {
      if (!modal.hidden && !(history.state && history.state.os2Modal)) closePanel(true);
    });
    modal.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closePanel(); return; }
      if (e.key !== 'Tab') return;
      trapTab(modal, e);
    });
    buildSettings();
    applySettings();
    guardLockedHome(phone);
    if (window.MutationObserver) {
      var lockObserver = new MutationObserver(function () { guardLockedHome(phone); });
      lockObserver.observe(phone, { attributes: true, attributeFilter: ['class'] });
    }
    var title = $('.ana-baslik'), taps = 0, tapTimer;
    if (title) title.addEventListener('click', function () {
      taps++; clearTimeout(tapTimer); tapTimer = setTimeout(function () { taps = 0; }, 1600);
      if (taps >= 7) { taps = 0; discover('agent-origin', 'AGENT // ORİJİN', 'İlk kayıt: Bu cihaz şehrin hafızasını taşıyor. Güvenme. Doğrula.'); }
    });
    // Agent AI artık ana ekranda bir uygulama (data/uygulamalar.json, url "#agent-ai")
    phone.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href="#agent-ai"]');
      if (!a) return;
      e.preventDefault();
      openPanel('ai');
    });
    phone.addEventListener('agent:katman', function () { guardLockedHome(phone); });
    phone.addEventListener('agent:duvar', function () { if (wallRefresh) wallRefresh(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();