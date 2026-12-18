# Graph Report - eizax-bot.github.io  (2026-12-18)

## Corpus Check
- 188 files · ~53,804 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 6, .webmanifest 1)

## Summary
- 531 nodes · 928 edges · 21 communities (18 shown, 3 thin omitted)
- Extraction: 86% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 123 edges (avg confidence: 0.85)
- Token cost: 420,088 input · 0 output

## Community Hubs (Navigation)
- BD Arşivi ve Kaçış
- Agent Kabuğu ve TEPEGÖZ
- Krom Klinik
- NEYİNE? Bahis
- Masa ve Kanon
- Agent Ana Ekran (app.js)
- Krom Selfie ve Rap
- Agent AI Motoru
- Cenaze İşi Oyunu
- Müzik Çalar
- ReBoot Sayfası
- Agent OS Ayarlar
- ZAR//NET Zar Atıcı
- CityNet Akış
- PWA Manifest (Agent)
- PWA Manifest (referans)
- TEPEGÖZ Kamera Kodu
- Fixerinden Kodu
- Service Worker C

## God Nodes (most connected - your core abstractions)
1. `chars (karakter kartları)` - 25 edges
2. `replyFor()` - 19 edges
3. `data/uygulamalar.json (uygulama listesi)` - 18 edges
4. `BD Arşivi (Constant City 2045 masa rehberi)` - 16 edges
5. `normalize()` - 15 edges
6. `sceneScreen()` - 15 edges
7. `Seans 1: Konser Gecesi` - 13 edges
8. `Agent // Constant City (index.html)` - 12 edges
9. `Kanon: Constant City 2045` - 12 edges
10. `Seans 1: Ateşböcekleri'nin uzun gecesi` - 12 edges

## Surprising Connections (you probably didn't know these)
- `HUD (CAN, PARA eb)` --semantically_similar_to--> `KROMBANK (/krombank/, data/cuzdan.json)`  [AMBIGUOUS] [semantically similar]
  referans/zar-net/cenaze/index.html → CLAUDE.md
- `Sıfırlananlar (yorumlar)` --references--> `Mehmet`  [AMBIGUOUS]
  reboot/index.html → bd-arsivi/index.html
- `Coşturucu (uyarıcı)` --semantically_similar_to--> `SMASH! inhaler markası`  [AMBIGUOUS] [semantically similar]
  bd-arsivi/index.html → smash/index.html
- `Agent // Constant City (index.html)` --semantically_similar_to--> `CityNet (referans index.html)`  [INFERRED] [semantically similar]
  index.html → referans/citynet/index.html
- `SİSTEM ELE GEÇİRİLDİ hack olayı (ayna ekran)` --semantically_similar_to--> `HER CUMARTESİ pano hack easter egg'i`  [INFERRED] [semantically similar]
  kacis/index.html → bd-arsivi/index.html

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Agent kilit ekranı akışı (bildirim + PIN + karakter hesabı)** — index_kilit_ekrani, index_bildirimler, index_pin_tus_takimi, claude_rumuz_pin_girisi, claude_krombank, claude_citynet_bildirimleri [INFERRED 0.85]
- **CC-TV reklam evreni (Smash, ReBoot, Fixerinden reklam kartları)** — referans_citynet_kanon_cc_tv, referans_citynet_kanon_smash, referans_citynet_kanon_reboot, claude_smash, claude_reboot, claude_fixerinden [INFERRED 0.85]
- **Agent AI salt okunur kaynakları** — claude_agent_ai, claude_krombank, claude_fixerinden, claude_neyine, claude_krom_klinik, claude_muzik, claude_pirana_rap_duellosu, claude_bd_arsivi, claude_citynet [EXTRACTED 1.00]
- **Cenaze işi: Fil'in teklifi, Batu'nun arabası, Hanako'nun cesedi, Ayhan'ın kaybı** — bd_arsivi_index_fil, bd_arsivi_index_cenaze_işi, bd_arsivi_index_batu_yabanoğlu, bd_arsivi_index_çaka_çüko, bd_arsivi_index_hanako_takada, bd_arsivi_index_tiger_claws, bd_arsivi_index_ayhan [EXTRACTED 1.00]
- **Kaçış koşucuları ve özel güçleri** — kacis_index_ch_config, kacis_index_namlu_ışığı, kacis_index_konseeer, kacis_index_nişan, bd_arsivi_index_aldacı, bd_arsivi_index_mehmet, bd_arsivi_index_akbaba [EXTRACTED 1.00]
- **SMASH! ve ReBoot reklam rekabeti (CC-TV)** — smash_index_smash, smash_index_cc_tv_şerit, reboot_index_reboot, reboot_index_rakibe_not, bd_arsivi_index_fr_3_bölüm [INFERRED 0.85]
- **Gösterimlik işlem akışları (bakiye değişmez)** — krombank_index_eb_gönder, krombank_index_isleniyor, krom_klinik_index_randevu, krom_klinik_index_onayla [INFERRED 0.85]
- **agent-kimlik ile karaktere özel görünüm** — krombank_index_localstorage_agent_kimlik, krombank_index_ciz, krom_klinik_index_localstorage_agent_kimlik, krom_klinik_index_hastasecici [INFERRED 0.85]
- **Karakter filtresi + otomatik kafa çıkartması** — selfie_index_filtresec, selfie_index_ekle, selfie_index_aldacı_filtresi, selfie_index_akbaba_filtresi, selfie_index_mehmet_filtresi [EXTRACTED 1.00]

## Communities (21 total, 3 thin omitted)

### Community 0 - "BD Arşivi ve Kaçış"
Cohesion: 0.05
Nodes (79): A Vow Written in Ash, Akbaba, Aldacı, Araka Takada, Ateşböcekleri (grup), bd-arsivi/audio/ (müzik ve kapaklar), av() SVG avatar üretici, Ayhan (+71 more)

### Community 1 - "Agent Kabuğu ve TEPEGÖZ"
Cohesion: 0.05
Nodes (56): Ana ekran ikon ızgarası (spec), Başlarken (BASLA.md), Durum çubuğu ve dock (spec), İlk talimat (first prompt), Kilit ekranı (first-version spec), PWA (spec), Kamera detail view (video player), TEPEGÖZ SECURITY DIVISION fine print (+48 more)

### Community 2 - "Krom Klinik"
Cohesion: 0.06
Nodes (42): BOLGE_AD, CityNet kanon.md, ciz, data/krom-klinik.json, govdeSVG, gunListesi, hastaSecici, İnsanlık Kaybı (+34 more)

### Community 3 - "NEYİNE? Bahis"
Cohesion: 0.06
Nodes (41): Constant City Sağlık Kooperatifi, Akbaba, bahisKarti, bantDoldur, ciz, destekKarti, Favori Bandı, Kupon Paneli (+33 more)

### Community 4 - "Masa ve Kanon"
Cohesion: 0.10
Nodes (37): Akbaba (Tech), Aldacı (Solo), CC-TV (CityNet haber kanalı), Fixerinden (iş panosu, data/isler.json), CityNet kanon.md, Masa (GM ve oyuncular), Mehmet (Rockerboy), ReBoot sayfası (/reboot/) (+29 more)

### Community 5 - "Agent Ana Ekran (app.js)"
Cohesion: 0.13
Nodes (33): ac(), anaEkranaDon(), avatarHTML(), bildirimleriYukle(), cerceveYenile(), cerceveYuklendi(), depo(), disMi() (+25 more)

### Community 6 - "Krom Selfie ve Rap"
Cohesion: 0.07
Nodes (34): Mor Minder, Pirana Sürüsü, Aldacı, Aldacı Filtresi, Ateşböcekleri, bd-arsivi/img/akbaba_kafa.png, bd-arsivi/img/aldaci_kafa.png, bd-arsivi/img/mehmet_kafa.png (+26 more)

### Community 7 - "Agent AI Motoru"
Cohesion: 0.16
Nodes (31): appsText(), archiveArray(), betsText(), characterId(), characterMatches(), characterText(), citynetText(), clinicText() (+23 more)

### Community 8 - "Cenaze İşi Oyunu"
Cohesion: 0.18
Nodes (27): abilMode(), abilPanel(), advance(), bonusOf(), chance(), CHARS, charScreen(), choose() (+19 more)

### Community 9 - "Müzik Çalar"
Cohesion: 0.19
Nodes (21): bilgiCiz(), ciz(), cizCubuklar(), degistir(), duraklat(), durumCiz(), gorselBaslat(), grafikKur() (+13 more)

### Community 10 - "ReBoot Sayfası"
Cohesion: 0.11
Nodes (21): ◂ AGENT geri düğmesi, 2. Bölüm Fragmanı, ◂ AGENT geri düğmesi, ◂ AGENT geri düğmesi, Beyaz perde (Kafanız sıfırlandı), SADECE 1000 eb, reboot/logo.jpg + klinik.jpg, Birlikte nefes alalım egzersizi (3 tur 4 sn) (+13 more)

### Community 11 - "Agent OS Ayarlar"
Cohesion: 0.27
Nodes (16): applySettings(), build(), buildSettings(), selectRow(), buildWallpaperPicker(), closePanel(), discover(), discoveries() (+8 more)

### Community 12 - "ZAR//NET Zar Atıcı"
Cohesion: 0.16
Nodes (11): diceCount(), esc(), fmtMod(), groups(), MOD_LIM, notation(), renderControls(), renderHistory() (+3 more)

### Community 13 - "CityNet Akış"
Cohesion: 0.31
Nodes (11): akisGoster(), avatarHTML(), basHarf(), esc(), hesapAl(), kartHTML(), kokBul(), profilGoster() (+3 more)

### Community 14 - "PWA Manifest (Agent)"
Cohesion: 0.15
Nodes (12): background_color, description, display, icons, id, lang, name, orientation (+4 more)

### Community 15 - "PWA Manifest (referans)"
Cohesion: 0.17
Nodes (11): background_color, description, display, icons, lang, name, orientation, scope (+3 more)

### Community 16 - "TEPEGÖZ Kamera Kodu"
Cohesion: 0.47
Nodes (3): makeCard(), openCamera(), setCameraStatus()

### Community 17 - "Fixerinden Kodu"
Cohesion: 0.80
Nodes (4): ciz(), kacis(), kart(), portre()

## Ambiguous Edges - Review These
- `KROMBANK (/krombank/, data/cuzdan.json)` → `HUD (CAN, PARA eb)`  [AMBIGUOUS]
  referans/zar-net/cenaze/index.html · relation: semantically_similar_to
- `Smash (inhaler markası)` → `Balböceği`  [AMBIGUOUS]
  referans/citynet/kanon.md · relation: conceptually_related_to
- `Mehmet` → `Sıfırlananlar (yorumlar)`  [AMBIGUOUS]
  reboot/index.html · relation: references
- `Coşturucu (uyarıcı)` → `SMASH! inhaler markası`  [AMBIGUOUS]
  bd-arsivi/index.html · relation: semantically_similar_to

## Knowledge Gaps
- **71 isolated node(s):** `Başlarken (BASLA.md)`, `PWA (spec)`, `Yiğit (GM)`, `Uygulama ikonları (gorseller/ikon/*.webp, SVG yedek)`, `ADMIN_RUMUZLAR` (+66 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 123 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `NEYİNE?` connect `NEYİNE? Bahis` to `Krom Klinik`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **Are the 14 inferred relationships involving `data/uygulamalar.json (uygulama listesi)` (e.g. with `BD Arşivi (/bd-arsivi/)` and `CityNet (/citynet/, Eizax-bot/citynet)`) actually correct?**
  _`data/uygulamalar.json (uygulama listesi)` has 14 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Başlarken (BASLA.md)`, `PWA (spec)`, `Yiğit (GM)` to the rest of the system?**
  _71 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `BD Arşivi ve Kaçış` be split into smaller, more focused modules?**
  _Cohesion score 0.050957481337228175 - nodes in this community are weakly interconnected._
- **Why does `FILTRE` connect `Krom Selfie ve Rap` to `NEYİNE? Bahis`?**
  _High betweenness centrality (0.017) - this node is a cross-community bridge._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `KROMBANK (/krombank/, data/cuzdan.json)` and `HUD (CAN, PARA eb)`?**
  _Edge tagged AMBIGUOUS (relation: semantically_similar_to) - confidence is low._
- **What is the exact relationship between `Smash (inhaler markası)` and `Balböceği`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._