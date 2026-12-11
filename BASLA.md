# Başlarken

1. Claude uygulamasında Code sekmesine gir, `eizax-bot.github.io` reposunu seç. Oturuma `citynet` ve `ZAR-NET` repolarını da ekle ki oradan bir şey alabilsin.
2. Aşağıdaki ilk talimatı yapıştır.

## İlk talimat

```
CLAUDE.md'yi ve data/uygulamalar.json'u oku. Constant City'nin ortak Agent'ını, yani oyun içi telefon ekranını yapacağız. Kod yazmadan önce kısa bir plan göster, ben onaylayınca başla.

İlk sürümde olacaklar:
- Kilit ekranı: yılı 2045 olan saat ve tarih, duvar kâğıdı, CityNet'in son 3 gönderisi bildirim olarak. Kaydırınca ya da PIN girince açılsın.
- Ana ekran: uygulamalar.json'daki uygulamalar ikon ızgarası olarak. Açık olanlar açılsın, yakında olanlar kilitli dursun.
- Telefon havası: üstte durum çubuğu, altta sık kullanılanlar için bir dock.
- PWA: telefonda ana ekrana eklenebilsin.

Bitince GitHub Pages'te çalıştığını telefondan nasıl kontrol edeceğimi anlat.
```

## Sonra işine yarayacak cümleler

- Yeni uygulama: "İş Panosu'nu açalım, durumunu acik yap ve sayfasını kur."
- Duvar kâğıdı: `gorseller/duvar/` klasörüne yeni resim ekle, sonra "bunu da duvar kâğıtlarına ekle" de.
