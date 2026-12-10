# CLAUDE.md – Ankara Ayazı

Bu dosya projenin kalıcı kuralları ve bağlamıdır. Her oturumda önce bunu oku.
Ayrıntılı oyun tasarımı için `docs/PROMPT.md` dosyasına bak (varsa). Çelişki olursa bu dosya kazanır.

## Proje Özeti
- **Oyunun adı:** Ankara Ayazı. Kullanıcıya görünen her yerde (başlık, manifest `name`/`short_name`, README, sayfa `<title>`) bu ad kullanılır. Repo/klasör adı: `ankara-ayazi`.
- **Ne:** Telefonda tarayıcıdan oynanan, dikey ekran, 3 şeritli, arkaya doğru perspektifli sonsuz koşu oyunu.
- **Tema:** Ankara. Oyuncu şehrin ünlü yerlerinde sırayla koşar: Kızılay → Ulus → Kale yamacı → Gençlik Parkı → Tunalı Hilmi → Çankaya/Atakule → ODTÜ ormanı yolu → Anıtkabir yolu. Anıtkabir bölgesinden sonra sade bir "Tur tamamlandı" geçişi olur ve oyun Kızılay'dan, bir kademe daha hızlı devam eder (oyun sonsuzdur, yalnızca çarpınca biter).
- **Ton:** Ankara'nın günlük hayatıyla sevgiyle dalga geçen mizah. Dil: tamamen Türkçe.
- **Kimlik:** Oyun bir Ankara kış akşamında geçer. Ayaz, oyunun hem adı hem atmosferidir: soğuk hava, buz gibi rüzgâr, ağızdan çıkan buhar; buna karşılık sıcak sokak lambaları ve çay. Görsel, ses ve replik kararları bu kimliğe uyar.
- **Mekanik referansı:** Klasik 3 şeritli sonsuz koşu oyunları. Referans oyunların adı, görseli, sesi veya metni oyunda, README'de ya da mağaza/tanıtım metinlerinde kullanılmaz.
- **Hedef cihaz:** SADECE telefon (dikey). Test tarayıcıları: iOS Safari ve Android Chrome. Masaüstü uyumu hedef değil. Klavye yalnızca geliştirme sırasında test içindir.

## Karakterler
| Karakter | Toplanabilir | Durum |
|---|---|---|
| Ankara Simidi | Susam | Varsayılan, açık |
| Ankara Armudu | Armut | Açık |
| Angora Kedisi | Balık | 100 toplam puanda açılır |
| Tiftik Keçisi | Tiftik Yumağı | 300 toplam puanda açılır |

- Karakterler yalnızca görünüştür: hız, zıplama ve hitbox hepsinde aynıdır.
- Hepsi kodla çizilir (Canvas). Dışarıdan görsel dosyası zorunlu olmamalı. Seçim localStorage'da saklanır.

## Puan Tanımları
- **Toplanabilir:** Seçili karakterin toplanabiliri (susam, armut...). Her biri 1 adet sayılır.
- **Skor (tek oyun):** `mesafe (m) + toplanabilir × 10`. Formül katsayıları `config/tuning.js` içindedir.
- **En yüksek skor:** Tüm oyunlardaki en büyük skor.
- **Toplam puan:** Tüm oyunlarda toplanan toplanabilirlerin toplamı. Karakter açma bu değere bakar. Harcanmaz, sadece birikir.

## Teknik Kararlar
- **Render:** Canvas 2D ile sahte-3D (pseudo-3D) perspektif. Three.js kullanılmaz; çünkü bağımlılık, indirme boyutu ve çevrimdışı önbellek yükü getirir ve bu oyun için gerekmez. Bu karar README'de de yazılır.
- **Stack:** Vanilla JS (ES modules), framework ve build adımı yok. ES modules nedeniyle oyun `file://` ile değil, her zaman bir sunucudan açılır.
- **Statik site:** Sunucu kodu yok. Doğrudan GitHub Pages / Netlify'a yüklenebilmeli.
- **PWA:** `manifest.json` + service worker. Çevrimdışı çalışmalı, ana ekrana eklenebilmeli. Dış CDN'e bağımlılık olmamalı; her şey repo içinden gelir.
- **Fontlar:** Playfair Display ve Nunito (ikisi de OFL lisanslı) `assets/fonts/` içine `woff2` olarak konur ve yerelden yüklenir. Google Fonts bağlantısı kullanılmaz (çevrimdışı çalışmaz). Yalnızca kullanılan ağırlıklar eklenir. Lisans dosyası fontların yanında durur.
- **Depolama:** Skor, en yüksek skor, toplam puan, açılan karakterler, seçili karakter, ses ve kalite ayarı → localStorage. Tek bir `storage.js` modülünden geçer, tüm okuma/yazma `try/catch` içinde olur, kayıtta sürüm alanı (`schemaVersion`) bulunur. Boş, bozuk veya erişilemeyen depolamada oyun varsayılanlarla çalışır.
- **Ses:** Web Audio API ile kodla üretilen (sentezlenen) efektler; ses dosyası zorunlu değil. iOS kısıtı nedeniyle ses ilk dokunuşta (`touchend`) açılır. Ses aç/kapa butonu şart, tercih saklanır.
- **Performans:** 60 FPS hedefi. Nesne havuzu kullan, döngü içinde yeni nesne/dizi üretme. `devicePixelRatio` en fazla 2 ile sınırlanır. Değişmeyen katmanlar (gökyüzü, uzak siluet) ekran dışı canvas'a bir kez çizilir.
- **Kalite ayarı:** "Yüksek / Düşük" seçeneği menüde durur. Ayrıca ilk 5 saniyede ortalama FPS 45'in altındaysa otomatik olarak Düşük'e geçilir. Düşük modda DPR 1, sis/gradient sadeleşir, uzak dekor azalır.
- **Mobil detaylar:** `touch-action: none`, zoom ve sayfa kaydırmayı engelle, safe-area (çentik) boşluklarını hesaba kat, yatay modda "Telefonu dik tut" uyarısı göster ve oyunu duraklat.
- **Yaşam döngüsü:** Sekme arka plana geçince (`visibilitychange`) oyun otomatik duraklar ve ses askıya alınır. Devam edildiğinde 3-2-1 geri sayımı olur.
- **Sürüm:** Sürüm numarası tek yerde, `src/version.js` içinde tutulur. Service worker cache adı ve menüdeki küçük sürüm yazısı buradan gelir.
- **Hata ayıklama:** `?debug=1` ile FPS sayacı, hitbox çizimi ve klavye kontrolü açılır. Normal modda görünmez.

## Klasör Yapısı
```
/
├─ index.html
├─ manifest.json
├─ sw.js
├─ README.md
├─ CLAUDE.md
├─ .gitignore
├─ src/
│  ├─ main.js            # giriş, oyun döngüsü
│  ├─ version.js         # tek sürüm kaynağı
│  ├─ engine/            # render, perspektif projeksiyon, input, ses, pool, storage
│  ├─ game/              # oyuncu, engeller, toplanabilirler, power-up, çarpışma, state, spawner
│  ├─ ui/                # menü, karakter seçici, HUD, bitiş ekranı, altyazı
│  └─ config/
│     ├─ tuning.js       # hız, zıplama, süreler, skor katsayıları
│     ├─ characters.js
│     ├─ zones.js        # bölgeler, uzunluklar, engel havuzları, görsel dosya adları
│     ├─ obstacles.js
│     ├─ powerups.js
│     └─ lines.js        # replikler ve bitiş mesajları
└─ assets/
   ├─ fonts/             # woff2 + OFL lisansı
   ├─ icons/             # PWA ikonları (192, 512, maskable)
   ├─ backgrounds/       # kizilay.webp, ulus.webp ... (isteğe bağlı)
   └─ ads/
      └─ ads.json        # reklam kayıtları
```

## Config Kuralı (ÖNEMLİ)
Karakter, bölge, engel, power-up, replik, reklam verisi ve oyun ayar sayıları (hız, süre, mesafe, skor katsayısı) **asla koda gömülmez**, ilgili config dosyasında durur. Yeni bir şey eklemek config'e kayıt eklemekle mümkün olmalı. Bir şeyi koda sabit yazmak üzereysen dur ve config'e taşı.

## Oynanış Kuralları
- **Kontrol:** sağa/sola kaydır = şerit, yukarı = zıpla, aşağı = kay. Kaydırma eşiği ~30 px (config'de). Havadayken aşağı kaydırmak hızlı iniş yapar. Hareket sırasında gelen yeni kaydırma bir adım tamponlanır, kaybolmaz.
- **Hız:** mesafeyle kademeli artar, bir üst sınırı vardır. Her tur tamamlandığında taban hız bir kademe yükselir.
- **Çarpma:** oyun biter ("Game Over" ifadesi kullanılmaz, rastgele Türkçe bitiş mesajı gösterilir). Yandan sürtünme (şerit değiştirirken engelin yanına değmek) oyunu bitirmez, oyuncuyu eski şeridine geri iter.
- **Adalet kuralı:** Spawner her engel sırasında en az bir geçilebilir yol bırakır. Oyuncunun tepki süresinden kısa aralıkla imkânsız kombinasyon üretilmez. Rastgelelik tohumlanabilir (seed) olur ki aynı durum debug'da tekrarlanabilsin.

### Başlangıç ayar değerleri (`tuning.js`, sonra oynayarak ayarlanır)
| Ayar | Değer |
|---|---|
| Şerit geçiş süresi | 0,15 sn |
| Zıplama süresi | 0,65 sn |
| Kayma süresi | 0,65 sn |
| Hız artışı | her 500 m'de %5, en fazla başlangıcın 2,2 katı |
| Bölge uzunluğu | ~800 m |
| Çay kalkanı | 15 sn veya 1 çarpma (hangisi önce biterse) |
| AnkaraKart mıknatıs | 10 sn |
| Hitit Güneşi roketi | 5 sn + inişte 1 sn dokunulmazlık |

### Engeller ve nasıl geçildikleri
| Engel | Nasıl geçilir |
|---|---|
| EGO otobüsü (duran veya karşıdan gelen) | Şerit değiştir ya da zıplayıp **üstüne çık**. Üstünde koşulur, üstteki toplanabilirler alınır, sonunda yere inilir. Ön yüzüne zıplamadan çarpmak oyunu bitirir. |
| Ankaray / metro vagonu | Uzun ve yüksektir, zıplanarak aşılmaz. Şerit değiştir ya da önündeki rampadan üstüne çık. |
| Yokuş rampası | Engel değil, üstüne koşulur. Oyuncuyu otobüs/vagon üstü yüksekliğine taşır. |
| Kuğulu Park kuğusu | Alçak engel, zıpla. |
| İnşaat bariyeri (alçak) | Zıpla. |
| İnşaat bariyeri (yüksek, üstten geçilen tabela) | Kay. |
| Dolmuş kalabalığı | Bütün şeridi kapatır, şerit değiştir. |
| Ayaz rüzgârı | Ölümcül değil. Yolu kaplayan buz gibi rüzgâr alanı (savrulan kar çizgileriyle gösterilir); içindeyken 2 sn şerit geçişi yavaşlar. Çay kalkanı varsa etkilemez. |

### Power-up'lar
- **Çay:** kalkan, yukarıdaki süre/çarpma kuralıyla. Ayaza karşı ısıtan şey olduğu için karakterin etrafında sıcak turuncu bir hale olarak görünür.
- **AnkaraKart:** mıknatıs, yakındaki toplanabilirleri çeker.
- **Hitit Güneşi:** 5 sn roket. Oyuncu engellerin üstünde uçar, havadaki toplanabilir dizisini toplar, süre çubuğu gösterilir, inişte kısa dokunulmazlık olur.

## Ekran Akışı
Menü → (Karakter seçici) → Oyun ⇄ Duraklat → Bitiş ekranı → Tekrar oyna / Menü.
- **Bitiş ekranı:** rastgele bitiş mesajı, skor, en yüksek skor (yeni rekorsa vurgulu), bu oyunda toplanan, toplam puan, yeni açılan karakter varsa duyurusu, sponsor alanı, "Tekrar Koş" ve "Menü" butonları.
- **HUD:** üst solda koyu yarı saydam kapsüller (toplanabilir sayısı, mesafe, aktif power-up + süre çubuğu). Sağ üstte duraklat ve ses butonu. Dokunma hedefleri en az 48×48 px.

## İçerik ve Mizah Kuralları
- Siyaset, parti, belediye eleştirisi, hakaret ve kalıp yargı **YOK**.
- Mizah şehrin doğal komikliklerinden gelir: ayaz ve soğuk, yokuşlar, kuruluk, kalabalık otobüs, "Orta açılın!", ODTÜ/Bilkent şakaları, Kızılay'da buluşma meselesi.
- **Anıtkabir bölgesi saygılı ve sade olmalı:**
  - Oyuncu Anıtkabir'e giden cadde/park yolunda koşar; Anıtkabir yalnızca arka planda görünür. Anıt alanının içinde (ör. Aslanlı Yol) koşulmaz.
  - Mizahi engel, mizahi replik ve **reklam yok**. Sadece sade, nötr engeller (alçak çit, taş bariyer) kullanılır.
  - Bu bölgede çarpılırsa bitiş mesajı mizahi değil, sade bir kapanış metnidir.
- **Replikler:** alt ortada altyazı stili (beyaz yazı, vurgulanan kelime sarı). Olay anahtarlarına bağlıdır: `start`, `zoneEnter`, `powerup`, `nearMiss`, `busTop`, `newRecord`, `idle`. Her olayda rastgele seçilir, aynı replik arka arkaya gelmez, iki replik arasında en az 4 sn olur. En az 40 replik, en az 10 bitiş mesajı. Bitiş mesajlarının bir kısmı ayaz temalı olur (ör. "Ayaz çarptı, çay iç gel.").
- **Başlangıç ekranı metni:** üstte "ANKARA · KIZILAY", büyük serif başlık "Ankara *Ayazı*" (ikinci kelime italik), altında "ANKARA! KENDİ OYUNUNU OYNAMAYA HAZIR MISIN?". Arkada hafif kar yağar, başlık harflerinde ince kırağı efekti olabilir (performansı düşürmeyecek kadar sade).

## Reklam Sistemi
- **Slotlar:** yol kenarı tabela, bina cephesi, otobüs gövdesi, dev pano, bitiş ekranı sponsor alanı.
- Veri `assets/ads/ads.json` dosyasından okunur. Alanlar: `id`, `zone`, `type` (`tabela` | `bina` | `otobus` | `pano` | `sponsor`), `text` veya `image`, isteğe bağlı `link`, `start`, `end` (ISO tarih, `YYYY-MM-DD`).
- Metin en fazla 40 karakter; uzunsa kısaltılır, taşmaz.
- Aktif kayıt yoksa varsayılan metin: **"Buraya reklam verebilirsiniz"**.
- **Anıtkabir bölgesinde hiçbir reklam slotu yoktur**, `ads.json`'da o bölgeye kayıt olsa bile gösterilmez.
- `link` yalnızca bitiş ekranı ve duraklat ekranında tıklanabilir; oyun sırasında kaydırma hareketi yanlışlıkla reklam açmamalı. Linkler yeni sekmede `rel="noopener"` ile açılır.
- Gösterim sayısı şimdilik sadece console + localStorage'a yazılır. Gerçek sayaç ve ödeme sistemi bu aşamada kapsam dışı.

## Görsel Stil
- **Kış akşamı paleti:** gökyüzü lacivertten mora ve ufukta soluk pembe-turuncuya geçen soğuk alacakaranlık; krem bina cepheleri mavimsi gölgeli; koyu gri asfalt, kenarlarında karla kaplı kaldırım; uzakta soğuk mavi sis.
- **Sıcak vurgu:** sokak lambaları, vitrinler, çay ve toplanabilirler sıcak turuncu-sarı tonlardadır. Böylece soğuk arka planın önünde toplanabilirler ve power-up'lar hemen fark edilir.
- **Ayaz efektleri:** hafif kar taneleri (nesne havuzundan, Düşük kalitede azaltılır veya kapanır), karakterin ağzından ara sıra çıkan buhar, otobüs camlarında buğu. Ağır parçacık sistemi veya blur kullanılmaz.
- **Karakterler:** dört karakter de kışa uygun çizilir: atkı ve/veya bere. Bu bir görünüş detayıdır, ayrı bir özellik değildir.
- Fontlar: başlık Playfair Display (serif), gövde Nunito. Türkçe karakterler (ç, ğ, ı, ö, ş, ü, İ) her yerde doğru görünmeli; büyük harfe çevirirken `toLocaleUpperCase('tr-TR')` kullanılır (i → İ).
- **Bölge arka planları:** ufuk çizgisinin üstündeki gökyüzü/siluet katmanıdır, yol bunun önüne çizilir. `assets/backgrounds/` içinden okunur; önerilen biçim 9:16 webp, 720×1280, dosya başına ≤250 KB. Sadece o anki ve sıradaki bölgenin görseli yüklenir. Dosya yoksa kodla çizilen varsayılan arka plan (gökyüzü gradient, bina silüetleri, uzak siluet) gösterilir. Dosya adları `zones.js` içinde tanımlı ve README'de tablo olarak listelidir.
- Gerçek kurum logoları ve kurumsal görsel kimlikler (EGO, AnkaraKart, Ankaray vb.) birebir kopyalanmaz; araçlar ve kart kodla, stilize çizilir.

## Kod Stili
- Modern ES modules, `const`/`let`, anlaşılır isimler. Değişken ve fonksiyon adları İngilizce, kullanıcıya görünen tüm metinler Türkçe ve config/lines dosyalarında.
- Yorumlar Türkçe yazılır. "Neden" sorusunu yanıtlayan yorumlar yaz, "ne yaptığını" tekrar eden yorum yazma.
- Küçük, tek işi yapan fonksiyonlar. Bir dosya ~300 satırı geçiyorsa böl.
- Oyun döngüsünde `requestAnimationFrame` ve delta-time kullan, delta en fazla 1/30 sn ile sınırlanır (sekme dönüşünde ışınlanma olmasın). Sabit kare süresine güvenme.
- Bağımlılık eklemeden önce gerekli mi diye düşün. Gerekmedikçe ekleme.

## Çalışma Şekli
Bu proje aşama aşama ilerler. Bir aşamayı bitirmeden sonrakine geçme, her aşama sonunda kısa bir özet ver ve telefonda test edilecek şeyleri listele.

1. **Aşama 1:** perspektif yol + seçilen karakter + şerit/zıplama/kayma + toplama + HUD + duraklat + `?debug=1`.
2. **Aşama 2:** engeller (EGO üstüne çıkma ve rampa dahil) + adil spawner + çarpışma + bitiş ekranı + skor/rekor kaydı.
3. **Aşama 3:** karakter seçici + açılma sistemi + power-up'lar (Hitit Güneşi roketi dahil).
4. **Aşama 4:** bölgeler ve geçişler + tur döngüsü + arka plan görsel slotları + replikler + sesler + kalite ayarı.
5. **Aşama 5:** reklam sistemi (`ads.json`) + PWA (yerel fontlar, ikonlar, çevrimdışı) + README.
6. **Aşama 6:** Capacitor ile Android/iOS paketleme + uygulama ikonları ve açılış ekranı + `storage.js`'in kalıcı yerel depolamaya bağlanması + mağaza metinleri ve gizlilik politikası (Play Store / App Store).

Kurallar:
- Önce çalışan en küçük sürümü yap, sonra genişlet.
- Her aşamanın sonunda oyun açılabilir ve oynanabilir durumda olmalı. Aşama sonunda anlamlı bir mesajla commit at; bozuk commit bırakma.
- Büyük bir mimari değişiklik gerekiyorsa önce nedenini kısaca yaz, sonra yap.
- Belirsiz bir tasarım kararı varsa makul bir varsayım yap, "Alınan Kararlar" bölümüne not düş ve devam et. Gereksiz soru sorma.

## Test (Telefonda)
- **Yerelde oynanış testi:** `npx serve .` (veya `python3 -m http.server`), sonra aynı Wi-Fi'den telefondan `http://<bilgisayar-ip>:<port>` ile aç.
- **Önemli:** Service worker ve "ana ekrana ekle" yalnızca HTTPS'te (veya `localhost`'ta) çalışır. Yerel IP üzerinden HTTP ile açınca PWA test edilemez; bunun için GitHub Pages'e yükleyip oradan dene (veya HTTPS tüneli kullan). Geliştirme sırasında service worker eski dosyaları tutmasın diye yerelde SW kaydı yapılmaz ya da `?nosw=1` ile kapatılabilir.
- Her aşamadan sonra kontrol et: dokunma tepkisi, kare hızı (takılma var mı), ses (ilk dokunuşta başlıyor mu), yatay modda uyarı, arka plana alıp geri dönme, Türkçe karakterler, çentikli ekranda HUD'un kesilmemesi. Hem iOS Safari hem Android Chrome'da.
- **Yayın:** README'deki GitHub Pages adımlarını izle. Her sürümde `version.js`'teki sürümü artır; service worker cache adı buradan geldiği için eski sürüm temizlenir.

## Yapma
- Siyasi, kışkırtıcı veya kalıp yargı içeren içerik ekleme.
- Anıtkabir bölümüne mizah veya reklam koyma.
- Telif hakkı olan karakter, müzik veya görsel kullanma. Referans oyunların görselleri/varlıkları/adları kopyalanmaz, sadece mekanik fikri alınır. Arka plan fotoğrafı eklenecekse kendi çekimimiz veya ticari kullanıma izinli lisanslı olmalı.
- Gerçek kurum logolarını veya kurumsal görsel kimliği birebir kopyalama.
- Veriyi config dışına gömme.
- Mobilde performansı düşüren ağır efekt/gölge/yüksek çözünürlük kullanma.
- Dış CDN veya çevrimiçi kaynağa bağımlı olma.
- İstenmeyen yeni özellik ekleme. Kapsam dışı olanlar: gerçek reklam sayacı, ödeme, uygulama içi satın alma, reklam ağları, çok oyunculu mod, sunucu, kullanıcı hesabı, devam etme/canlanma.

## Alınan Kararlar
_(Claude Code buraya yaptığı teknik kararları ve nedenlerini kısaca ekler.)_

- Oyunun adı "Ankara Ayazı"; tema kış akşamı (soğuk palet + sıcak vurgular). Eski "Ankara Koşusu" adı kullanılmaz.

- Render: Canvas 2D pseudo-3D; Three.js yok. Neden: düşük cihazlarda daha akıcı, bağımlılık yok, çevrimdışı önbellek küçük.
- Oyun sonsuzdur; Anıtkabir yolundan sonra sade "Tur tamamlandı" geçişiyle Kızılay'a dönülür ve hız bir kademe artar.
- "Toplam puan" = tüm oyunlarda toplanan toplanabilirlerin toplamı; karakter açma buna bakar.
- "Yokuş rampası" engel değil, otobüs/vagon üstüne çıkış rampasıdır. "Ankara soğuğu" engeli, oyun adıyla karışmasın diye ölümcül olmayan "Ayaz rüzgârı" alanı olarak tanımlandı.
- "Dev anıt" reklam slotu "dev pano" olarak yeniden adlandırıldı; Anıtkabir bölgesinde reklam yok.
- Dağıtım: önce web (PWA), sonra aynı kod Capacitor ile sarılıp Play Store ve App Store'a çıkar (Aşama 6). Neden: tek kod tabanı, hızlı test, yeniden yazım yok. Bu yüzden baştan: tüm yollar göreli (`./`), tüm depolama `storage.js`'ten geçer, service worker yalnızca web'de kaydedilir, platforma özgü işler (titreşim, yön kilidi, link açma) tek bir `src/engine/platform.js` modülünde toplanır.
- Koordinat sistemi: `x` metre (şerit × `laneWidth`), `y` metre yükseklik, `dist` yol boyunca mutlak metre. Ekrana çizerken `z = dist - oyuncuMesafesi + camera.playerZ`, projeksiyon `scale = focal / z`.
- Çizim kodu `src/render/` klasöründe (CLAUDE.md'deki `engine/` yerine): oyun mantığı DOM/canvas'tan ayrı kalsın ve Node'da test edilebilsin.
- Testler: Node 22 yerleşik `node --test` (`npm test`), bağımlılık yok. Saf modüller (`engine/`, `game/`, `debug.js`) `window`/`document`'e dokunmaz.
- Şerit genişliği 2,0 m ve kamera (yükseklik 5, playerZ 5, focalFactor 0.75): 3 şerit 390 px genişliğindeki telefona sığsın diye. Oynayarak `tuning.js`'ten ayarlanır.
- Normal oyunda tohum her koşuda rastgele; `?seed=N` ile sabitlenir. `?debug=1` modunda `window.__game()` ile durum okunabilir (otomatik test için).
- Yatay mod uyarısı yalnızca dokunmatik cihazlarda (`pointer: coarse`) gösterilir; masaüstünde geliştirme için `#app` telefon oranında sınırlanır.
- Skill'ler `.claude/skills/` altında, repoya girmez; `skills-lock.json` ile `npx skills install` komutuyla geri yüklenir.
- Aşama 2 ölçeği: zıplama 2,4 m; EGO otobüsü stilize ve basık 2,0 m (zıplayıp üstüne çıkılır); Ankaray vagonu 3,2 m (yalnızca rampadan). Neden: CLAUDE.md "otobüse zıplayıp çık, vagona zıplanamaz" kuralı gerçek oranlarla sağlanamıyordu.
- Zıplama yer çekimli (`v0 = 4h/T`, `g = 8h/T²`, kesin kinematik adım): otobüs üstüne konma, rampada tırmanma ve uçtan düşme tek modelle çözülür; düz zeminde süre/tepe değişmez.
- Çarpışma örtüşmenin nasıl oluştuğuna göre: önden (z yeni) → çarpma; yandan (x yeni) → sürtünme, eski şeride geri itilme; dikey → alçak/yüksek engelde çarpma, otobüs/vagon/rampada konma. Z ekseni önceki kareden süpürülür (yüksek hızda tünelleme olmasın). Rampaya yandan girişte yüzey 0,3 m'den yüksekse sürtünme.
- Adil spawner sıra tabanlı (`src/game/rows.js`): her sırada en az bir geçilebilir şerit, sıra arası `hız × (tepki 0,55 sn + 2 × şerit geçişi)`; uzun engeller şeridi sonraki sıralar için de kapatır; platform bitişinden sonra alçak/yüksek engel için iniş payı. Özellik testleri 300 tohum × 3 km; uçtan uca test botu 100 tohum × 3 km çarpmadan geçer.
- Karşıdan gelen otobüs oyuncu 60 m yaklaşana kadar durur, sonra 8 m/sn gelir; spawner onu buluşma noktası hesaplanmış konuma koyar ve şeridini boşaltır.
- Engeller arka uçlarının uzaklığına göre sıralanıp çizilir (kamera ortada olduğu için doğru sıra verir); liste önceden ayrılır, yerinde eklemeli sıralama.
- Bitiş: çarpınca 0,7 sn donma + titreşim, sonra bitiş ekranı. Sonuç tek seferde hesaplanır/kaydedilir; kayıt alanları tip kontrolünden geçer.
- Aşama 3 karakterleri: Armut bere yerine kulaklık takar (sapı var), Angora kedisi yalnızca atkılı (kulakları var) ve gözleri mavi/kehribar, Tiftik keçisi bere + atkı. Gövde çizicileri ayrı dosyalarda (`src/render/char-*.js`), gölge/bacak/devrilme/kayma ortak.
- Kayıt yüklenince `normalizeSave` çalışır: puanı yeten karakterler açılır, kilitli seçili karakter varsayılana döner, negatif/kesirli sayılar düzeltilir.
- Dokunulmazlık "hayalet" değil "muafiyet"tir: engeller katı kalır, yalnızca çarpma yok sayılır ve o an çarpılan engel oyuncu ondan ayrılana kadar muaf olur. Böylece dokunulmazlık biterken engel içinde kalmak çarpma üretmez.
- Çay kalkanı çarpılan engeli yoldan kaldırır ve 1 sn dokunulmazlık verir; kalkan varken ayaz yavaşlatmaz.
- Hitit Güneşi: 3,8 m irtifa (vagonun 3,2 m üstü), iniş altındaki en yüksek yüzeye, ardından 1 sn dokunulmazlık. Spawner'a ek iniş kuralı yok; bot testi roketli koşuda da çarpmasız. Roket sırasında kamera irtifanın %80'i kadar yükselir, karakter ufka yapışmasın diye.
- AnkaraKart mıknatısı toplanabilirleri şeritler arası çeker; bu yüzden toplanabilir öğesinin ayrı bir `x` alanı var.
- Power-up'lar sıra arasındaki boşluğa, susam dizisinin şeridine düşmeyecek şekilde konur: ilki 250 m'den sonra, sonra 400–600 m arayla.
- Menü'ye dönünce 0,35 sn boyunca başlangıç ekranındaki dokunuşlar (başlat ve Karakter butonu) yok sayılır; çift dokunuş koşu başlatmaz.
- Aşama 4 bölgeleri `config/zones.js`'te: her bölge kendi paleti, kodla çizilen silueti (city/castle/trees/tower/monument) ve engel ağırlıklarıyla. Engel ağırlıkları yalnızca bölgelerde durur (`obstacles.js`'te ağırlık yok); sıra tipi, sıranın mesafesinin bölgesinden seçilir.
- Anıtkabir yolu: `powerups:false, lines:false, calm:true`; yalnızca `fenceLow` ve `stoneBarrier` (ve ayaz). Sakin bölgede bölge zili/otobüs üstü sesi çalmaz, toplama perdesi yükselmez; çarpınca `END_MESSAGES_CALM`.
- Tur hızı: tek, sürekli tırmanış (500 m'de %5) × (1 + 0,1 × tur), üst sınır sabit 2,2×; tur geçişinde hız düşmez.
- Oyun olayları `game.events` (her karede sıfırlanan tek nesne); ses, replik ve bölge şeridi `src/feedback.js`'te buna tepki verir. Oyuncu olayları önceki karenin sonundaki duruma göre çıkarılır, çünkü hareketler kareler arasında uygulanır.
- Replikler `LINES` (olay → liste, bölge/power-up alt anahtarları), `*vurgu*` sarı; DOM'a `textContent` ile yazılır.
- Sesler Web Audio ile sentezlenir (`config/sounds.js`); müzik yok. Web Audio yoksa oyun sessiz çalışır.
- Kalite: Düşük = DPR 1, kar yarı, sis düz şerit, siluet ayrıntısı az. Otomatik düşüş oturumun ilk koşusunda gerçek kare sürelerine bakar, yalnızca o oturum için geçerlidir (kaydedilmez); elle seçim kaydedilir.
- Arka plan görselleri isteğe bağlı: `assets/backgrounds/<bölge>.webp` varsa ufkun üstüne "cover" çizilir, yoksa kodla çizilen siluet; başarısız yükleme oturumda tekrar denenmez. Bölge geçişi 1 sn çapraz geçiş.
- Debug: `?debug=1&zone=N` koşuyu N. bölgenin başından başlatır.
- Aşama 5 reklam slotları dekordur. Yol kenarındaki tabela, pano ve bina konumları lambalar gibi mesafeden türetilir (`src/game/ad-slots.js`). Spawner'a ve adalet kuralına dokunmazlar. Hangi reklamın görüneceği `slot indeksi % aktif kayıt sayısı` ile seçilir.
  - Reklam yazısı yalnızca kameraya bakan yüzeylere yazılır; eğik metin çizilmez. Bu yüzden otobüs reklamı yan gövdede değil, arka/ön paneldedir. Kayıtta `zone: "*"` tüm bölgeler demektir; Anıtkabir bunun dışındadır.
  - Bina slotu için yol kenarına seyrek, alçak dükkân binaları eklendi.
- Reklam doğrulaması:
  - Link yalnızca `http`/`https` olabilir.
  - Görsel yalnızca `assets/ads/` içindeki bir dosya adı olabilir.
  - Metin 40 kod noktasında kesilir: 39 karakter + "…".
  - Bozuk kayıt atlanır ve konsola uyarı yazılır.
- Reklam gösterimleri:
  - Her slot, bir koşuda görüş mesafesine ilk girdiğinde bir kez sayılır. Varsayılan metin sayılmaz.
  - Sayılar koşu bitince, duraklatınca ve sekme gizlenince toplu olarak `save.adImpressions` alanına yazılır.
  - Koşu Anıtkabir'de biterse ya da duraklatılırsa sponsor alanı gizlenir.
- Service worker:
  - Klasik bir scripttir. Sürüm `sw.js` içinde de yazılıdır ve bir test onu `version.js` ile karşılaştırır. Neden: tarayıcı service worker'ı yalnızca dosyanın baytları değişince günceller. Sürüm yalnızca adreste olsaydı, önbellekten gelen eski sayfa eski adresi kaydeder ve telefonlar hiç güncellenmezdi.
  - `ads.json` için önce ağa, geri kalan her şey için önce önbelleğe bakar.
  - Önbellek listesi elle tutulur ve bir test onu repodaki dosyalarla karşılaştırır.
  - Yerelde, yerel ağ IP'lerinde ve Capacitor içinde kaydedilmez. `?sw=1` yerelde kaydı zorlar.
- Fontlar Fontsource paketlerinden bir kez kopyalandı: Nunito 400/700/800, Playfair Display 700 normal ve 400/700 italik; latin ve latin-ext alt kümeleri, `unicode-range` ile. npm bağımlılığı yoktur.
- İkonlar `tools/make-icons.mjs` ile bağımlılıksız çizilir (gece göğünde simit). PNG'yi Node'un yerleşik `zlib` modülüyle yazar. Maskable ikonda simit güvenli bölgeye sığacak kadar küçüktür.
- Görsel iyileştirme: kullanıcının `fotograflar/` klasöründeki referanslara bakılarak çizimler kodla yenilendi. Fotoğraflar oyuna ve repoya girmez (`.gitignore`), çünkü çoğu internetten alınmış ve telifli.
  - Kızılay'a özel siluet: mavi camlı kule, köşesi kesik AVM, Güvenpark.
  - Çatıda 3B LED ekran: görüntü ile `ekran` reklamı sırayla gösterilir.
  - Kırmızı neon "LOVE" yazısı. Kullanıcı kararı: "LOVE SHOP" değil, çünkü o gerçek bir dükkân adı.
  - LED ekran ve neon canlı katmandır: statik arka plan önbelleğinin üstüne her karede çizilir. Bölge geçişinde arka planla aynı saydamlıkla görünür.
- EGO otobüsü kırmızı gövde, beyaz kuşak ve turuncu LED hat tabelasıyla çizilir. Logo ve arma yoktur. Hat adları `BUS_ROUTES`'tan gelir.
- Dev pano tek ayaklıdır; altında platform, ayağında merdiven, üstünde spot lambaları vardır.
- Kalabalıktaki kişiler, engelin sıra numarasından türetilen deterministik çeşitlilikle çizilir.
- Kamera otobüs ya da vagon üstünde oyuncuyla birlikte yükselir: bastığı yüksekliğin %90'ı kadar, üstel yumuşatmayla. Zıplamaları izlemez. Neden: sabit 5 m'lik kamera vagon (3,2 m) üstünde çatıya yaklaşıyordu ve görüntü "yakınlaşıp çöküyor" gibi görünüyordu (kullanıcı iPhone'da bildirdi).
- `sw.js` içindeki önbellek listesi `node tools/precache.mjs` ile yeniden üretilir.
- Görsel parti 2: her bölgenin kendine özgü, kodla çizilen silueti var (`src/render/skyline-*.js`, ortak parçalar `skyline-kit.js`); eski genel siluetler (castle/trees/tower/monument) kaldırıldı, `city` yedek. Renkler bölge paletinde; bir test her bölgenin siluetinin tekil olduğunu ve paletinde eksik renk olmadığını denetler.
  - Anıtkabir silueti yalnızca sütunlu anıt, basamaklar ve ağaçlardan oluşur; yazı, süs veya mizah yoktur.
  - AnkaraKart simgesi kırmızı kart, gökyüzü resim alanı, beyaz kavis ve temassız dalgadır; yazı, arma ve logo yoktur.
- Görsel parti 3:
  - Yön tuşları (ve WASD) debug olmadan da her zaman çalışır; basılı tutma tekrar etmez, Ctrl/Alt/Cmd kısayolları tarayıcıya bırakılır. Kullanıcı bilgisayarda test etmek istedi; telefonda klavye olmadığı için zararsızdır. `?debug=1` artık yalnızca FPS sayacını ve hitbox'ları açar.
  - Ulus'taki atlı heykel, referans fotoğrafa göre gerçek oranlı at (kavisli boyun, bir ön ayağı kalkık) ve kalpaklı, paltolu binici olarak yeniden çizildi. Sade bronz siluettir, süs yoktur.
  - İki tren var: Ankaray (krem gövde, turuncu-sarı şeritler) ve metro (açık gri gövde, kırmızı kapılar ve burun). İkisi aynı kurallardadır: 3,2 m yükseklik, zıplanamaz, rampadan çıkılır. Bölgeleri gerçek hatlara göredir: Kızılay'da ikisi, Ulus'ta metro. Logo ve yazı yoktur. Çizimleri `src/render/trains.js` içindedir.
- Görsel parti 4: yol kenarı dokusu (`config/roadside.js`, `game/roadside.js`, `render/roadside*.js`).
  - Kaldırımın arkasında bölgeye göre ya bina sırası ya da karlı çam sırası durur. Bina stilleri: Kızılay şehir, Ulus tarihî, Kale eski evler, Tunalı kafeler, Çankaya seyrek. Gençlik Parkı ve ODTÜ'de çam, Anıtkabir yolunda çam ve bayrak direkleri var.
  - Kaldırımda ara ara süs çıkar: simitçi, kestaneci, çay ocağı, otobüs durağı, kardan adam, bank, kar yığını. Ağırlıkları bölge kaydındadır. Anıtkabir'de yalnızca bank ve kar yığını vardır.
  - Hepsi dekordur ve mesafeden türetilir (karma fonksiyonu, koşu tohumundan bağımsız). Spawner'a, çarpışmaya ve adalet kuralına dokunmaz.
  - Bina sırası dev pano ve reklam binası yerlerini boş bırakır. Süsler lamba ızgarasında, lambalarla tabelaların arasına düşer.
  - Düşük kalitede pencere bantları yarıya iner. Dikey ayaçlar, vitrin çerçevesi, silme ve süs ayrıntıları çizilmez. Çam iki katlı ve karsızdır, bölütte tektir.
  - 70 m'den uzakta pencere ve ayaç çizilmez, çünkü zaten piksel altıdır. Görüş sınırının son 30 m'sinde bölütler saydamlıkla belirir.
  - Dev pano ve reklam binası, bina bölütlerinin arasında uzaktan yakına çizilir (`between` geri çağrısı). Böylece önlerindeki binalar onları doğru derinlikte örter.
- Görsel parti 5 (kullanıcı geri bildirimi):
  - Kızılay'ın yol kenarı tek katlı dükkân ve büfe sırasıdır (`square` stili, en fazla 4,4 m), aralarda alçak Güvenpark ağaçları vardır (4,3 m). Neden: kamera 5 m yüksekte olduğu için kamera boyundan alçak bina ufkun üstüne çıkmaz. Böylece LED ekran, LOVE neonu ve kuleler görünür kalır. Bir test bunu denetler.
  - Tunalı'da binaların altı kafedir (`ROADSIDE.cafe`): yola uzanan renkli tente, önde masalı teras ve mantar ısıtıcı, tentenin üstünde kaldırıma dik tabela var. Tabela adları `CAFE_NAMES` listesinden gelir ve gerçek işletme adı değildir. Yazı yalnızca kameraya bakan yüzde çizilir. Maliyet mesafeyle kademelenir: 70 m'den uzakta kafe katı çizilmez, 25 m'ye kadar yalnızca tente çizilir, daha yakında masa, ısıtıcı ve tabela da çizilir. Düşük kalitede yalnızca yakındaki tente çizilir. Bir test kafe katının çizim maliyetini sınırlar.
