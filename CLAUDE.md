# Agent: Constant City 2045'in telefonu

Cyberpunk RED'de herkesin cebinde bir Agent, yani akıllı telefon var. Bu proje masanın ortak Agent'ı: kampanyanın bütün uygulamalarını tek bir oyun içi telefon ekranında topluyor. Masadaki herkes kendi telefonundan açıyor.

## Masa

- GM: Yiğit. Destek karakteri Akbaba'yı da o oynuyor.
- Oyuncu karakterleri: Aldacı (Solo, benim karakterim), Mehmet (Rockerboy, Ateşböcekleri'nin solisti), Akbaba (Tech, hiç konuşmaz).
- Diğer oyuncuların Claude hesabı yok, o yüzden hiçbir şey giriş istememeli.

## Adres ve yapı

- Bu repo GitHub kullanıcı sitesi: https://eizax-bot.github.io/
- CityNet aynı alan adında, ayrı bir repoda: https://eizax-bot.github.io/citynet/ (repo `Eizax-bot/citynet`). CityNet'in dosyalarına bu repodan dokunma.
- Sade HTML + CSS + JavaScript. Framework yok, build adımı yok.
- PWA: `manifest.json` + service worker, telefonda ana ekrana eklenebilsin.
- Service worker sadece bu sitenin kendi dosyalarını yönetsin, `/citynet/` altındaki yollara karışmasın. CityNet'in kendi service worker'ı var.
- Çevrimdışıyken önbellekte olmayan bir uygulama açılırsa `sw.js` içindeki kısa "BAĞLANTI YOK" sayfası gelir. Agent'ın kendi `index.html`'i sadece `/` için verilir.
- Sayfalar `lang="tr"` olduğu için CSS `text-transform: uppercase` İngilizce kelimeleri "CİTY", "SİNGLE" yapar. Büyük harfe çevrilen "Constant City" gibi yazılara `lang="en"` ver.
- Yerelde denerken basit bir yerel sunucu kullan (`python -m http.server`).
- BD Arşivi (`/bd-arsivi/`) ve Kaçış (`/kacis/`) claude.ai'den bu repoya taşındı. Kaçış görsellerini ve müziğini `bd-arsivi/` klasöründen kullanıyor. Büyük bölüm videoları (`ep1`, `ep2`, `bolum2`, `fragman`, `fragman3` .mp4) henüz `bd-arsivi/vid/` içinde yok, eklenene kadar sayfa eski claude.ai sürümüne yönlendiriyor. Bölümler sekmesinde üç liste var: Bölümler (`t:"ep"`), Fragmanlar (`t:"fr"`) ve bölüm dışı videolar için Özel (`t:"oz"`, şu an "Ayhan Anısına" sad edit'i, `vid/ayhan-anisina.mp4`).

## Diğer repolar ve `referans/` klasörü

- Kampanyanın diğer iki reposunun kopyası `referans/` içinde duruyor:
  - `referans/citynet/`: CityNet (`Eizax-bot/citynet`). Kodu, renkleri, ikonları, `gorseller/avatar/` içindeki karakter portreleri, `gorseller/sahne/` içindeki video kareleri ve `kanon.md`.
  - `referans/zar-net/`: `Eizax-bot/ZAR-NET`. ZAR//NET zar atıcısı ve `cenaze/` klasöründe Cenaze İşi oyunu.
- İşine yarayan bir şey bulursan (renk, font, ikon, görsel, kod parçası, veri) buradan alıp kullan. Görselleri kendi klasörlerine kopyala.
- Bu kopyalar sadece okumak için. Canlı siteler kendi repolarında yaşıyor: CityNet `/citynet/`, ZAR//NET `/ZAR-NET/`, Cenaze İşi `/ZAR-NET/cenaze/`. Uygulamalar ve canlı veri için her zaman bu adresleri kullan, `referans/`'a link verme.
- İşin bitince `referans/` klasörünü silebilirsin.

## Uygulamalar

- `data/uygulamalar.json` ana ekrandaki uygulamaların listesi. Yeni uygulama eklemek o dosyaya bir satır eklemek demek.
- `durum: "acik"` olanlar dokununca açılır. `durum: "yakinda"` olanlar kilitli durur.
- claude.ai bağlantıları (`https://claude.ai/artifact/...`) yeni sekmede açılır. Bu sayfalar iframe içinde açılmayabilir.
- Site içi uygulamalar (`/citynet/`, `/ZAR-NET/`, `/bd-arsivi/` gibi) Agent'ın içinde tam ekran bir pencerede (iframe) açılır. Agent hiç kapanmaz, müzik çalmaya devam eder. Alttaki ev çubuğu ya da telefonun geri tuşu ana ekrana döndürür.
- `url` değeri `#ad` olan uygulamalar Agent'ın kendi iç ekranlarıdır (`#muzik`, `#fixerinden`; `#agent-ai` yerel asistan panelini açar, kod `agent-os-2.js`).
- İkonlar: `uygulamalar.json` satırındaki `ikon` alanı `gorseller/ikon/<id>.webp` dosyasına işaret eder (192x192 şeffaf WebP, çerçeve ve parlama görselin içinde). `ikon` yoksa ya da dosya yüklenemezse `app.js` içindeki çizili SVG ikon (`IKON`) kullanılır. Yeni uygulama eklerken ikonu 192x192 WebP olarak `gorseller/ikon/` içine koy, `sw.js` `KABUK`'una ekle ve `SURUM`'ü artır. "Kilitle" düğmesi görselsiz, çizili SVG ikon. Agent AI ikonu kodla çizildi, istenirse yerine görsel konabilir.
- Fixerinden (iş panosu, uygulama id'si `is-panosu`): ilanlar `data/isler.json` içinde, her ilan bir satır. `bolum` alanı ilanın yerini seçer: `alinan` (şu anki iş), `acik` (Yiğit'in yeni işleri; boşken "Yeni iş yok. Fixer'ını bekle." yazar), `biten`, `sehir` (şaka ilanlar). `risk`: `dusuk`, `orta`, `yuksek`, `olumcul`. `"tur": "reklam"` olan satırlar sponsorlu reklam kartıdır. Reklama `"link"` verilirse kart o sayfayı açar (SMASH! reklamı `/smash/`, ReBoot reklamı `/reboot/` sayfasına gider). Kod `fixerinden.js`.
- SMASH! sayfası `smash/` klasöründe (kendi görselleriyle). Kanona göre SMASH! bir inhaler markası, içecek değil: pembe duman, pembe bıyık, "Constant City'nin nefesi / tadı". Kaynak: CityNet `kanon.md` "CC-TV ve reklamlar".
- ReBoot sayfası `reboot/` klasöründe. Kanona göre ReBoot, Constant City Sağlık Kooperatifi'nin bağımlılık programı: "Kafanızı sıfırlayın", "SADECE 1000 eb", beyaz duvar ve ılık çay. Tarzı SMASH!'in tam tersi: beyaz, sakin, yavaş.
- NEYİNE? (`/neyine/`): sahte eb ile bahis. Bahisler `data/bahisler.json` içinde, her bahis bir satır (`secenekler` içinde `id`, `ad`, `oran`). Herkes 1000 eb ile başlar, bakiye ve kuponlar telefonun `localStorage`'ında (`neyine-v1`). Seanstan sonra sonucu yazmak için bahsin `sonuc` alanına kazanan seçeneğin `id`'sini yaz (`"iptal"` yazılırsa paralar iade edilir). Telefon bir sonraki açılışta kuponları kapatır, her kupon bir kez ödenir. `"durum": "kapali"` yeni kupon almayı durdurur.
- Pirana Rap Düellosu (`/rap/`): Mor Minder'a karşı 5 turluk kapışma. Turlar `data/rap.json` içinde, her tur bir satır: `mor` (Mor Minder'ın dizesi, satırlar ` / ` ile ayrılır) ve üç `cevaplar` (`puan` 2 = yakar, 1 = idare eder, 0 = yuh). Oyun her seferinde turların arasından 5 tanesini rastgele seçer. Beat Web Audio ile üretiliyor, başlayınca Agent'ın müziğini duraklatıyor.
- Krom Selfie (`/selfie/`): ön kamera, canlı filtreler (Neon, Glitch, Krom, Gece ve karakter filtreleri Aldacı, Akbaba, Mehmet), sürüklenip büyütülen çıkartmalar. Çıkartmalar sayfanın içinde SVG olarak çizili, karakter kafaları `bd-arsivi/img/*_kafa.png`. Fotoğraf hiçbir yere yüklenmez: her şey canvas üzerinde, indirme ya da telefonun paylaş menüsü. Agent'ın penceresi (`#pencere-cerceve`) bunun için `camera; web-share` izni taşıyor.
- Müzik: şarkılar ve Top 10 listesi `data/muzik.json` içinde. Yeni şarkı eklemek `sarkilar` listesine bir satır eklemek demek. Liste sanatçıya göre gruplanır, her grubun başlığı sanatçı adı ve albümden gelir (aynı sanatçının şarkılarını alt alta yaz). Şu an Ateşböcekleri'nin iki şarkısı, NEON KİRAZ'ın "Şifresi Sensin"i, reggae grubu Rastavrit'in "Kravatlı Köpekbalığı" ve Aldacı'nın Ayhan için söylediği "Yarım Cümle" var. Ses ve kapak dosyaları `bd-arsivi/audio/` içinde. Çalar kodu `muzik.js`.

- KROMBANK (`/krombank/`, uygulama id'si `cuzdan`): karakterlerin banka uygulaması. Parlak, kurumsal krom tarzı. Aldacı, Mehmet ve Akbaba'nın ayrı hesapları var, üstteki sekmelerden seçiliyor (son seçilen telefonda hatırlanır). Bakiyeler ve hesap dökümü `data/cuzdan.json` içinde, masadaki gerçek rakamlar: seanstan sonra her karakterin `bakiye` alanını güncelle, `islemler` listesine satır ekle (`tur`: `gelen`, `giden` ya da `devir`; liste eskiden yeniye yazılır, ekranda en yeni üstte). `guncelleme` alanı "Son güncelleme" yazısıdır. Üç hesabın bakiyesi de sayı. Sayı olmayan tutarlar olduğu gibi gösterilir (Akbaba'nın "1 takım" satırı gibi). "eb gönder" sadece gösteri: alıcı ve tutar seçilir, animasyon ve dekont çıkar ama bakiye değişmez. Alıcı listesi `alicilar` içinde.
- Krom Klinik (`/krom-klinik/`): CityNet'teki sibernetik markası Krom Klinik'in uygulaması. Açık, steril tema (buz mavisi ve krom), logo `krom-klinik/logo.jpg`. Dört sekme: Katalog, Tarama, Randevu, Kampanya. Veriler `data/krom-klinik.json` içinde:
  - `katalog`: ürünler (`fiyat` eb, `insanlik` 0-5 nokta, isteğe bağlı `rozet`).
  - `taramalar`: her karakterin vücut taraması. `implantlar` ve `bulgular` satırlarında `bolge`: `kafa`, `gozler`, `boyun`, `govde`, `sol-kol`, `sag-kol`, `bacaklar`. Sadece kanonda geçen ya da masada söylenen şeyleri yaz (şu an: Aldacı ve Akbaba'nın sol kolu, Mehmet'in bardak, boğulma ve coşturucu bulguları). `oneri` klinik satış önerisidir, uydurma serbest.
  - `kampanyalar` ve `saatler` (randevu saatleri).
  - Randevu gösterimliktir: onay animasyonu ve randevu kartı çıkar, hiçbir şey kaydedilmez, bakiye değişmez.
- TEPEGÖZ (`/cctv/`, uygulama id'si `cctv`): şehrin büyük şirketlerinin kurduğu güvenlik ağı TEPEGÖZ'ün kamera uygulaması. Kâğıt üstünde güvenlik, asıl derdi şehri izlemek ve korkutmak; kameraları herkese açık yayına aldı. Slogan "Tek göz, bütün şehir.", imza "TEPEGÖZ SECURITY DIVISION". Tonu soğuk, net ve resmî; mizah yok ("Your privacy is our priority. Your compliance is mandatory."). Logo kırmızı bebekli lens-göz (`cctv/images/tepegoz-logo.webp`, ikon `gorseller/ikon/tepegoz.webp`). Kameralar `cctv/data/cameras.json` içinde, her kamera bir satır (`id`, `name`, `location`, `thumbnail`, `video`); videolar `cctv/media/`, küçük görseller `cctv/images/`. Listedeki durum yazısı gerçek: her videonun yerinde olup olmadığına bakılır ("SİNYAL HAZIR" ya da "AKIŞ HATASI"). CityNet'te `tepegoz` hesabı ve ajanı var. CC-TV ise ayrı şey: CityNet'teki haber kanalı.
- Kilit ekranındaki bildirimlerde CityNet gibi sadece saat görünür (`zaman` içindeki gün kısmı şimdilik gösterilmez).

## Kilit ekranı

- Saat ve gün gerçek zamanlı, yıl her zaman 2045.
- Bildirimler CityNet'in son gönderilerinden gelir. Aynı alan adında olduğu için doğrudan okunabilir: `/citynet/data/gonderiler.json` ve `/citynet/data/hesaplar.json`. Avatar yolları CityNet'e göredir, başlarına `/citynet/` ekle. Bildirime dokununca CityNet'te o hesabın profili açılır: `/citynet/#/<hesap-id>`. Kilitliyken dokunulursa önce PIN istenir, giriş yapılınca profil kendiliğinden açılır (`app.js` `girisIste`).
- PIN ekranı yukarı kaydırınca, alttaki yazıya ya da PIN düğmesine dokununca açılır. Klavyede Enter, boşluk ve yukarı ok da açar.
- Duvar kâğıtları `gorseller/duvar/` içinde. Liste `app.js` başındaki `DUVARLAR`: ilk sıradaki varsayılandır (`cc-yumruk.webp`). Constant City paketi 5 görsel (`cc-yumruk`, `cc-humvee`, `cc-sahne`, `cc-drift`, `cc-sokak`, her biri 810x1440 WebP + `-k.webp` küçük önizleme) ve 3 eski duvar (`neon-sokak.jpg`, `atesbocekleri.jpg`, `pirana.jpg`, küçükleri `-k.webp`). Seçim ana ekrandaki ayar dişlisinin açtığı AYARLAR panelinde, SYSTEM bölümündeki önizlemeli seçicide yapılır (8 duvarın hepsi orada; eski 3'lü seçici kaldırıldı). Aynı bölümde vurgu rengi, animasyon ve gece modu ayarları durur (`localStorage` `agent-os2-settings`). Seçim `localStorage` `agent-duvar` anahtarında durur, `agent-duvar-paket` bir kerelik geçiş bayrağıdır (eski cihazlarda otomatik kaydedilmiş Neon Sokak yeni varsayılana döner, bilerek seçilenlere dokunulmaz). `konum` alanı cover kırpılırken yüzün kadrajda kalması için odak noktasıdır. Yeni duvar eklemek: görseli 810x1440 WebP (kalite ~74) ve 162x288 küçüğüyle `gorseller/duvar/` içine koy, `DUVARLAR`'a bir satır ekle, `sw.js` `KABUK`'una küçüğünü ekle ve `SURUM`'ü artır. Tam boy paket duvarları (varsayılan hariç) ilk seçildiğinde indirilip önbelleğe girer, çevrimdışıyken henüz indirilmemiş olan seçilemez ve uyarı çıkar.
- Açılışta rumuz + 4 haneli PIN istenir. Geçerli rumuzlar `data/cuzdan.json` hesaplarının id'leri (`aldaci`, `mehmet`, `akbaba`) ve `app.js` içindeki `ADMIN_RUMUZLAR` listesi (şu an `ask`). PIN ilk girişte o telefonda seçilir ve sadece o cihazın `localStorage`'ında hash olarak durur. Giriş yapan karakterin KROMBANK hesabı ve Krom Klinik taraması doğrudan açılır. Admin rumuzları karakter seçmez, bütün hesapları ve taramaları eskisi gibi görür.

## Tasarım

- CityNet'le aynı dil: karanlık neon cyberpunk, camgöbeği `#22e3f0`, pembe `#ff3d9a`, sarı vurgu `#fce20a`. Başlıklarda Anton, küçük yazılarda IBM Plex Mono (ikisi de Google Fonts'ta).
- Arayüz Türkçe, mobil öncelikli.

## Öneri fikirler (kural değil, istersen kullan)

- Kilit ekranında PIN tuş takımı, "2045" ya da her kod açar.
- Kilitli uygulamaya dokununca glitch'li bir "ERİŞİM YOK // yakında" uyarısı.
- Ara sıra sahte sistem bildirimleri: Smash reklamı, "HAT 204 gecikmeli" gibi.
- Duvar kâğıdını değiştirebilen küçük bir ayarlar ekranı.

## Agent AI // salt okunur

- Agent AI sohbet motoru `agent-ai.js`; mevcut Agent OS sohbet arayüzü `agent-os-2.js` içinde kalır.
- İlk sürüm kurallı/yerel bilgi motorudur; harici bir LLM servisine bağlı değildir.
- Okuduğu kaynaklar: `data/cuzdan.json`, `data/isler.json`, `data/bahisler.json`, `data/krom-klinik.json`, `data/muzik.json`, `data/rap.json`, `data/uygulamalar.json` ve `bd-arsivi/index.html` içindeki `sessions`, `chars`, `NODES`, `EDGES` kayıtları.
- BD Arşivi verileri kod çalıştırılmadan, yalnızca literal veri ayrıştırıcısıyla okunur. Kaynak kayıtlar tek yerde kalır; kopya karakter/seans verisi üretilmez.
- CityNet'in canlı `/citynet/data/gonderiler.json` ve `/citynet/data/hesaplar.json` kaynakları aynı alandan salt okunur alınır. Bunlar ayrı CityNet projesinin dosyalarıdır; bu Agent deposundan değiştirilmez. Erişilemezlerse diğer Agent kaynakları çalışmaya devam eder.
- Yetki ilkesi: geniş okuma, sıfır yazma. Motor yalnızca sabit kaynak listesindeki aynı alan adı GET isteklerini yapar. `localStorage`, `sessionStorage`, IndexedDB, POST/PATCH/DELETE, not, dosya, cüzdan, bahis veya başka işlem API'si kullanmaz.
- Kart alanları gibi AI yanıtı için gereksiz hesap verileri çıktı katmanına alınmaz. Bakiyeler ve işlem geçmişleri okunabilir.
- AI motoruna yeni bir kaynak eklemeden önce kaynağın bu repoya ait olduğunu doğrula. CityNet ve ZAR//NET ayrı projelerdir; onların dosyalarını değiştirme.
- `sw.js` önbellek sürümünü ve `KABUK` listesini Agent AI dosyaları/kaynakları değiştiğinde güncelle.
- AI bilinmeyen veriyi uydurmaz; kayıt yoksa bunu açıkça söyler. Not alma, silme, değiştirme ve para/bahis işlemleri hiçbir koşulda eklenmez.
