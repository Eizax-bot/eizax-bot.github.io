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
- Yerelde denerken basit bir yerel sunucu kullan (`python -m http.server`).

## Diğer repolar

- `Eizax-bot/citynet` (CityNet) ve `Eizax-bot/ZAR-NET` (ZAR//NET, neon zar atıcı) aynı kampanyanın parçaları. İşine yarayacak bir şey bulursan (renkler, fontlar, ikonlar, görseller, kod parçaları, veriler) oradan alıp kullanabilirsin. O repoların kendisini değiştirme.
- CityNet'te hazır görseller var: `gorseller/avatar/` içinde karakter portreleri, `gorseller/sahne/` içinde video kareleri.
- ZAR-NET GitHub Pages'te yayındaysa (`https://eizax-bot.github.io/ZAR-NET/`), ZAR//NET simgesi claude.ai bağlantısı yerine oraya gitsin.

## Uygulamalar

- `data/uygulamalar.json` ana ekrandaki uygulamaların listesi. Yeni uygulama eklemek o dosyaya bir satır eklemek demek.
- `durum: "acik"` olanlar dokununca açılır. `durum: "yakinda"` olanlar kilitli durur.
- claude.ai bağlantıları (`https://claude.ai/artifact/...`) yeni sekmede açılır. Bu sayfalar iframe içinde açılmayabilir.

## Kilit ekranı

- Saat ve gün gerçek zamanlı, yıl her zaman 2045.
- Bildirimler CityNet'in son gönderilerinden gelir. Aynı alan adında olduğu için doğrudan okunabilir: `/citynet/data/gonderiler.json` ve `/citynet/data/hesaplar.json`. Avatar yolları CityNet'e göredir, başlarına `/citynet/` ekle. Bildirime dokununca CityNet'te o hesabın profili açılır: `/citynet/#/<hesap-id>`.
- Duvar kâğıtları `gorseller/duvar/` içinde: `atesbocekleri.jpg`, `neon-sokak.jpg`, `pirana.jpg`.

## Tasarım

- CityNet'le aynı dil: karanlık neon cyberpunk, camgöbeği `#22e3f0`, pembe `#ff3d9a`, sarı vurgu `#fce20a`. Başlıklarda Anton, küçük yazılarda IBM Plex Mono (ikisi de Google Fonts'ta).
- Arayüz Türkçe, mobil öncelikli.

## Öneri fikirler (kural değil, istersen kullan)

- Kilit ekranında PIN tuş takımı, "2045" ya da her kod açar.
- Kilitli uygulamaya dokununca glitch'li bir "ERİŞİM YOK // yakında" uyarısı.
- Ara sıra sahte sistem bildirimleri: Smash reklamı, "HAT 204 gecikmeli" gibi.
- Duvar kâğıdını değiştirebilen küçük bir ayarlar ekranı.
