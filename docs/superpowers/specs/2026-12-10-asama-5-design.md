# Aşama 5 Tasarımı – Reklam sistemi, PWA, README

## Amaç
Oyun yayına hazır bir web uygulaması olsun: telefonda ana ekrana eklenebilsin, internet yokken açılsın, fontlar her cihazda aynı görünsün. Şehrin içine yerleşmiş reklam alanları (tabela, bina cephesi, otobüs, dev pano, sponsor) tek bir JSON dosyasından yönetilebilsin; reklam vermek isteyen biri için "Buraya reklam verebilirsiniz" yazısı boş alanları doldursun. README, projeyi ilk kez gören birinin oyunu çalıştırıp yayınlamasına yetsin.

## Hedefler

### 1. Reklam verisi (`assets/ads/ads.json`)
- Biçim: `{ "ads": [ kayıt, ... ] }`. Kayıt alanları: `id` (string, zorunlu, benzersiz), `zone` (bölge id'si ya da tüm bölgeler için `"*"`), `type` (`tabela | bina | otobus | pano | sponsor`), `text` veya `image` (en az biri), isteğe bağlı `link`, `start`, `end` (`YYYY-MM-DD`, ikisi de dahil).
- Açılışta bir kez `fetch` ile okunur. Dosya yoksa, bozuksa ya da ağ yoksa oyun hatasız çalışır ve her yerde varsayılan metin görünür. Okuma oyunun başlamasını beklemez.
- Doğrulama (saf modül `src/game/ads.js`, Node'da test edilir): geçersiz kayıt (eksik `id`, bilinmeyen `type`, bilinmeyen `zone`, ne `text` ne `image`, bozuk tarih, `end < start`, tekrarlanan `id`) sessizce atlanır, `console.warn` ile bildirilir.
- `link` yalnızca `http:`/`https:` ise kabul edilir; başka şema (`javascript:` vb.) varsa link yok sayılır, kayıt link'siz kalır.
- `image` yalnızca `assets/ads/` altındaki bir dosya adı olabilir (`/`, `\`, `..` içermez); değilse yok sayılır.
- Metin en fazla 40 karakter (Unicode kod noktası); uzunsa 39 karakter + "…" olur. Varsayılan metin config'dedir (`UI_TEXT.sponsorDefault`, "Buraya reklam verebilirsiniz").
- Tarih "bugün"e göre değerlendirilir (cihazın yerel tarihi, `YYYY-MM-DD`). Değerlendirme oturum açılışında bir kez yapılır.

### 2. Reklam seçimi
- `createAdBook(ads, zones, today)` → `pick(zoneIndex, type, slotIndex)`: o bölge + tipteki (bölgenin kendi kayıtları ve `"*"` kayıtları) aktif kayıtlardan `slotIndex % n` sırayla birini döndürür, yoksa `null` (çizim varsayılan metni kullanır).
- **Anıtkabir (bölge `calm: true`):** `pick` her zaman `null` döndürür ve çizim tarafı o bölgede hiçbir reklam slotu (varsayılan metin dahil) çizmez. Bitiş ekranı ve duraklat ekranında, koşu Anıtkabir yolunda bitmiş/durmuşsa sponsor alanı gizlenir.

### 3. Slotlar
Hepsi dekordur: çarpışmaya, spawner'a ve adalet kuralına katılmaz. Reklam yazısı her zaman kameraya bakan bir dikdörtgenin üzerine yazılır (perspektif eğik metin yok).
- **tabela:** kaldırımın dış kenarında direkli küçük levha. Konum mesafeden türetilir: her `tuning.ads.signSpacing` (150 m) metrede bir, iki sokak lambası arasının ortasına denk gelecek şekilde; sağ/sol sırayla değişir.
- **pano:** kaldırımın dışında, iki ayaklı dev pano, her `tuning.ads.billboardSpacing` (600 m) metrede bir, tabelalarla çakışmayacak kaydırmayla.
- **bina:** kaldırımın dışında alçak bir dükkân binası kütlesi (stilize kutu, krem cephe, sıcak vitrin), ön cephesinde yatay afiş şeridi; her `tuning.ads.buildingSpacing` (240 m) metrede bir, karşı tarafa.
- **otobus:** EGO otobüsünün kameraya bakan yüzünde (park hâlinde arka, karşıdan gelende ön) camın altındaki panel. Her otobüs yerleştirildiğinde artan bir sıra numarası (`o.serial`) alır; reklam `pick(bölge, 'otobus', serial)` ile seçilir.
- **sponsor:** bitiş ekranındaki mevcut alan ve duraklat ekranına eklenen aynı görünümde alan. Bölge: koşunun bittiği / duraklatıldığı bölge.
- Konumlar `tuning.ads` içindedir (aralıklar, ölçüler, kaydırmalar); renkler `tuning.colors` ya da bölge paletindedir.
- Yazı ekranda çok küçükse (yükseklik < `tuning.ads.minTextPx`) çizilmez; yalnızca levha yüzeyi çizilir.
- `image` varsa: ilk ihtiyaç anında bir kez yüklenir; yüklendiyse slot yüzeyine "contain" sığdırılarak çizilir, yüklenemediyse (ya da henüz yüklenmediyse) `text` (yoksa varsayılan metin) gösterilir. Başarısız yükleme oturumda tekrar denenmez.
- Düşük kalitede pano ve bina çizilir, yalnızca bina vitrin detayları sadeleşir.

### 4. Link
- Yalnızca sponsor alanı tıklanabilir (bitiş ve duraklat ekranları). Alan bir `<a>` öğesidir: link varsa `href`, `target="_blank"`, `rel="noopener"`; yoksa `href` kaldırılır ve tıklanamaz.
- Oyun sırasındaki slotlar DOM değil canvas'tır; dokunuş hiçbir şekilde link açmaz.
- Link açma, Aşama 6 için `src/engine/platform.js` üzerinden de yapılabilir olmalı (`openLink(url)`); web'de `<a>` yeterlidir.

### 5. Gösterim sayımı
- Bir slot (yol kenarı slotunun sıra numarası ya da otobüs nesnesi) çizim mesafesine (`camera.drawDistance`) ilk girdiğinde, gösterdiği reklam kaydı için bir gösterim sayılır. Aynı slot bir koşuda bir kez sayılır. Varsayılan metin sayılmaz.
- Sponsor alanı her gösterildiğinde (bitiş ekranı açıldığında, duraklat ekranı açıldığında) bir gösterim sayılır.
- Sayılar bellekte birikir; `console.debug` ile yazılır; koşu bittiğinde, duraklatıldığında ve sekme gizlendiğinde `save.adImpressions` (`{ [id]: sayı }`) alanına eklenip `storage.js` ile kaydedilir. Kayıt doğrulaması: düz nesne, değerler sonlu negatif olmayan tam sayı; değilse alan sıfırlanır (diğer alanlar korunur).

### 6. PWA
- **`manifest.json`:** `name` ve `short_name` "Ankara Ayazı", `lang: "tr"`, `start_url: "./"`, `scope: "./"`, `display: "standalone"`, `orientation: "portrait"`, `background_color` ve `theme_color` `#151a3a`, ikonlar: 192, 512 (`purpose: "any"`) ve 512 maskable (`purpose: "maskable"`).
- **İkonlar** (`assets/icons/`): `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` (180). Kodla çizilir: gece göğü gradyanında sıcak renkli, susamlı bir simit, birkaç kar tanesi; maskable olanda içerik güvenli bölgede (merkezdeki %80 daire). Üretim aracı `tools/make-icons.mjs` (Node, bağımlılıksız; PNG'yi yerleşik `zlib` ile yazar). PNG'ler repoya eklenir; oyun çalışırken üretilmez.
- **`index.html`:** manifest bağlantısı, `apple-touch-icon`, `apple-mobile-web-app-title`, favicon (192 PNG).
- **Service worker (`sw.js`, kökte, klasik script):**
  - Sayfa `sw.js?v=<VERSION>` olarak kaydeder; SW cache adını bu parametreden kurar: `ankara-ayazi-<VERSION>`. Böylece sürüm tek yerde (`src/version.js`) kalır.
  - `install`: uygulama kabuğunu (HTML, CSS, tüm JS modülleri, manifest, fontlar, ikonlar, `ads.json`) önbelleğe alır; `skipWaiting`.
  - `activate`: `ankara-ayazi-` ile başlayıp güncel olmayan cache'leri siler; `clients.claim`.
  - `fetch`: yalnızca aynı kökenli GET. `ads.json` ağ önce (başarılıysa cache güncellenir), ağ yoksa cache. Diğer her şey cache önce, yoksa ağ; ağdan başarılı gelen aynı kökenli yanıt (ör. isteğe bağlı arka plan görseli, reklam görseli) cache'e eklenir. Gezinme isteği çevrimdışında cache'teki `index.html`'e düşer.
  - Önbellek listesi `sw.js` içinde açık bir dizi olarak durur. Bir Node testi bu listeyi repodaki gerçek dosyalarla karşılaştırır (tüm `src/**/*.js`, `assets/fonts/*.woff2`, `assets/icons/*.png`, kök dosyalar): eksik ya da fazla dosya testi kırar.
- **Kayıt kuralı** (saf fonksiyon, test edilir): SW yalnızca `https:` üzerinde, `localhost`/`127.0.0.1`/özel ağ IP'si değilse, Capacitor içinde değilse ve URL'de `nosw=1` yoksa kaydedilir. Yerelde denemek için `?sw=1` kaydı zorlar (localhost'ta çalışır; yerel IP üzerinden HTTP'de tarayıcı zaten izin vermez).
- **Fontlar** (`assets/fonts/`): Playfair Display (700 normal, 400 italik, 700 italik) ve Nunito (400, 700, 800); `latin` ve `latin-ext` alt kümeleri (Türkçe ğ, ş, İ, ı latin-ext'tedir), `woff2`. Kaynak: Fontsource npm paketleri, bir kez indirilip kopyalanır; projeye npm bağımlılığı eklenmez. `@font-face` kuralları `styles.css` içinde `unicode-range` ve `font-display: swap` ile. OFL lisans metni (`OFL.txt`) fontların yanında, hangi fontun telif sahibine ait olduğu başta yazılı. Google Fonts bağlantısı yok.
- Canvas'a çizilen reklam metni Nunito kullanır; font yüklenene kadar sistem fontuyla çizilmesi kabul edilir.

### 7. README.md (Türkçe)
Oyun tanıtımı; yerelde çalıştırma (`npx serve .`, `python -m http.server`), telefonda aynı Wi-Fi'den test, `?debug=1`, `?seed=N`, `?zone=N`, `?nosw=1`, `?sw=1`; testler (`npm test`); GitHub Pages yayın adımları (Settings → Pages → main / root) ve sürüm artırma; `ads.json` alan tablosu ve örnek kayıt, Anıtkabir kuralı, link kuralı; arka plan görseli tablosu (bölge → dosya adı, 720×1280 webp, ≤250 KB); ikonları yeniden üretme; fontlar ve lisans; neden Three.js kullanılmadığı; klasör yapısı. Referans oyunların adı geçmez.

### 8. Sürüm
`src/version.js` → `0.5.0`.

## Hedef dışı
Gerçek reklam sayacı/sunucu, ödeme, reklam ağları, gösterim raporu arayüzü, Capacitor (Aşama 6), arka plan fotoğrafları, otomatik güncelleme bildirimi ("yeni sürüm var" ekranı).

## Anti-hedefler
- Anıtkabir yolunda herhangi bir reklam slotu ya da "Buraya reklam verebilirsiniz" yazısı.
- Oyun sırasında bir kaydırmanın link açması.
- `ads.json` bozuk/eksik diye oyunun açılmaması ya da hata vermesi.
- Service worker'ın geliştirme sırasında eski dosyaları tutması (yerelde kayıt yok).
- Karede `new`/allocation (slot konumları mesafeden hesaplanır, havuz/sabit nesne kullanılır).
- Dış CDN veya çevrimiçi kaynağa bağımlılık.
- Reklam metninin levhadan taşması.

## Kısıtlar
CLAUDE.md kuralları: config dışında veri yok, saf modüller Node'da test edilir, dosya başına ~300 satır (main.js sınırda: reklam bağlama işleri ayrı modüle gider), Türkçe yorum, bağımlılık yok.

## Yaklaşımlar
1. **Yol kenarı slotları mesafeden türetilir (seçilen).** Lambalar gibi: `floor(mesafe / aralık)` sıra numarası verir, konum ve hangi reklamın görüneceği bu numaradan hesaplanır. Havuz yok, spawner değişmez, adalet kuralına dokunulmaz, aynı tohumla aynı görüntü.
2. Slotları spawner'ın ürettiği nesneler yapmak – spawner ve adalet testleri gereksiz yere karmaşıklaşır.
3. Reklamları DOM katmanında göstermek – perspektifle hareket etmez, tıklanabilir hale gelme riski.

## Claude'un kararları
- `zone: "*"` tüm bölgeler demektir (Anıtkabir hariç).
- Otobüs reklamı yan yüzde değil, kameraya bakan yüzdeki panelde (eğik metin çizmemek için).
- "Bina" slotu için yol kenarına seyrek, alçak dükkân binası kütlesi eklenir (şu an yol kenarında bina yok).
- Gösterim sayımı slot başına koşu başına bir kez; kalıcı kayıt toplu yazılır (her gösterimde değil).
- Koşu Anıtkabir'de biterse/duraklatılırsa sponsor alanı gizlenir.
- `?sw=1` yerelde service worker'ı denemek için.
- İlk `ads.json` boş liste ile gelir (`{ "ads": [] }`): her yerde varsayılan metin görünür; örnek kayıt README'de.
- Builder check yanıtları:
  - Fontlar indirildi: 12 dosya (Playfair 700 normal, 400 italik, 700 italik; Nunito 400, 700, 800; her biri latin ve latin-ext).
  - `zone` alanı `config/zones.js`'teki `id` ile eşleşir; `pick` bölge indeksini `ZONES[i].id`'ye çevirir.
  - `o.serial` engel havuzunda tutulan sayaçtan gelir. Her koşuda yeni havuz kurulduğu için sayaç da sıfırlanır.
  - Otobüs gösterimi her yerleştirmede bir kez sayılır (`o.adSeen`).
  - Tabela konumu, `i × 150` metreye en yakın lamba aralığının ortasıdır: `floor(i×150 / lampSpacing) × lampSpacing + lampSpacing/2`.
  - Duraklat ekranındaki sponsor, duraklatma anındaki bölgeyi kullanır.
  - Bellekteki gösterim sayaçları her kayıttan sonra sıfırlanır.
  - `ads.json` hem önbellekte hem ağ önce. `sw.js` önbellek listesinde yoktur.
