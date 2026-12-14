const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ serviceWorkers: 'block' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));

  try {
    const response = await page.goto(process.env.BASE_URL || 'http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
    assert.equal(response.status(), 200, 'Agent OS ana sayfası HTTP 200 dönmeli');
    assert.match(await page.title(), /Agent \/\/ Constant City/);
    assert.equal(await page.locator('#pin').isVisible(), true, 'İlk açılışta PIN/kimlik paneli görünmeli');

    // İzole Playwright tarayıcı bağlamında, yalnızca test amaçlı geçici kimlikle ilk kurulum akışı.
    await page.locator('#kimlik-rumuz').fill('ask');
    for (const digit of ['2', '5', '8', '0']) {
      await page.locator('#tuslar button[data-t="' + digit + '"]').click();
    }
    await page.waitForFunction(() => !document.getElementById('telefon').classList.contains('kilitli'), null, { timeout: 8000 });
    assert.equal(await page.locator('#ana').getAttribute('aria-hidden'), 'false', 'Başarılı ilk kurulum ana ekranı açmalı');

    // Agent OS'un CityNet entegrasyon verileri yerel test sunucusunda yüklenebilmeli.
    await page.waitForFunction(() => {
      const el = document.querySelector('#bildirim-liste');
      return el && !/Ağ taranıyor/.test(el.textContent);
    }, null, { timeout: 8000 });
    assert.ok(await page.locator('#bildirim-liste .bildirim').count() > 0, 'Kilit ekranı bildirimleri CityNet verisini göstermeli');

    await page.locator('#ayar-dugme').click();
    assert.equal(await page.locator('#ayarlar').isVisible(), true, 'Ayarlar paneli açılmalı');
    await page.locator('#ayar-kapat').click();
    assert.equal(await page.locator('#ayarlar').isVisible(), false, 'Ayarlar paneli kapanmalı');

    assert.deepEqual(errors, [], 'Tarayıcıda yakalanmamış JavaScript hatası olmamalı');
    console.log('PASS Agent OS: ilk kurulum, ana ekran, CityNet bildirim entegrasyonu ve ayarlar.');
  } finally {
    await context.close();
    await browser.close();
  }
})().catch(error => { console.error(error); process.exit(1); });
