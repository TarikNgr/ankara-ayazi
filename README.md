# Ankara Ayazı

Ankara Ayazı, telefonda tarayıcıdan oynanan, dikey ekranlı, 3 şeritli sonsuz koşu oyunudur. Bir Ankara kış akşamında, ayazda koşarsın. Kızılay'dan başlayıp Ulus, Kale yamacı, Gençlik Parkı, Tunalı Hilmi, Çankaya/Atakule ve ODTÜ ormanı yolundan geçersin; Anıtkabir yolunda tur tamamlanır. Ardından oyun Kızılay'dan, bir kademe daha hızlı devam eder. Oyun yalnızca çarpınca biter.

- Simit, armut, Angora kedisi ya da tiftik keçisiyle koşulur.
- Çay kalkanı, AnkaraKart mıknatısı ve Hitit Güneşi roketi toplanır.
- EGO otobüsünün üstüne zıplanır, dolmuş kalabalığından kaçılır.

Oyun internet olmadan da açılır ve ana ekrana eklenebilir (PWA).

## Çalıştırma

ES modülleri kullanıldığı için oyun `file://` ile açılmaz; mutlaka bir sunucudan açılmalıdır. Kurulum ya da build adımı yoktur.

```bash
npx serve .
# ya da
python -m http.server 8000
```

Sonra tarayıcıda `http://localhost:8000` adresini aç.

**Telefonda test:**
1. Bilgisayar ve telefon aynı Wi-Fi ağında olmalı.
2. Telefondan `http://<bilgisayar-ip>:<port>` adresini aç.
3. Bu şekilde yerel IP üzerinden HTTP ile açınca service worker ve "ana ekrana ekle" çalışmaz. Bunları denemek için GitHub Pages'e yükle.

### Adres parametreleri

| Parametre | Ne yapar |
|---|---|
| `?debug=1` | FPS sayacını ve çarpışma kutularını açar. Yön tuşları (ve WASD) her zaman çalışır. |
| `?debug=1&hitbox=0` | Debug açık ama çarpışma kutuları gizli (temiz ekran görüntüsü için). |
| `?seed=N` | Engel dizilimini sabitler; aynı durum tekrar üretilir. |
| `?debug=1&zone=N` | Koşuyu N. bölgenin başından başlatır (0 = Kızılay, 7 = Anıtkabir yolu). |
| `?nosw=1` | Service worker'ı kaydetmez. |
| `?sw=1` | Service worker'ı yerelde (`localhost`) de kaydeder; çevrimdışı çalışmayı denemek için. |

Service worker normalde yalnızca HTTPS'te ve yerel ağ dışında kaydedilir. Böylece geliştirirken eski dosyalar önbellekte kalmaz.

## Testler

```bash
npm test
```

Node 22'nin yerleşik test aracı (`node --test`) kullanılır; bağımlılık yoktur.

## Yayın (GitHub Pages)

1. Sürümü iki yerde artır (örn. `0.5.0` → `0.5.1`): `src/version.js` ve `sw.js` içindeki `VERSION`. İkisi aynı olmazsa `npm test` hata verir. Telefonlar yeni sürümü ancak `sw.js` değişince fark eder. Sürüm artınca eski önbellek silinir ve oyun bir sonraki açılışta güncellenir.
2. Değişiklikleri `main` dalına gönder.
3. GitHub'da depo sayfasında **Settings → Pages** bölümüne gir.
4. **Source** olarak "Deploy from a branch" seç.
5. **Branch** olarak `main` ve `/ (root)` seçip **Save** de.
6. Birkaç dakika sonra oyun `https://<kullanıcı-adı>.github.io/ankara-ayazi/` adresinde açılır.

Tüm yollar göreli (`./`) olduğundan oyun bir alt klasörde sorunsuz çalışır.

Yeni bir JS modülü, font ya da ikon eklersen dosyayı `sw.js` içindeki `PRECACHE` listesine de ekle. Unutursan `npm test` bunu yakalar.

## Reklam sistemi

Reklamlar `assets/ads/ads.json` dosyasından okunur. Dosya boşsa, yoksa ya da bozuksa oyun yine açılır ve her alanda **"Buraya reklam verebilirsiniz"** yazar.

| Alan | Zorunlu | Açıklama |
|---|---|---|
| `id` | evet | Benzersiz ad. Gösterim sayısı bu adla tutulur. |
| `zone` | evet | Bölge kimliği (aşağıdaki tabloya bak) ya da tüm bölgeler için `"*"`. |
| `type` | evet | `tabela` (yol kenarı levhası), `bina` (dükkân cephesi), `otobus` (EGO otobüsünün arkası/önü), `pano` (dev pano), `ekran` (Kızılay'da çatıdaki dev LED ekran; görüntüyle sırayla gösterilir), `sponsor` (bitiş ve duraklat ekranı). |
| `text` | `text` ya da `image` | En fazla 40 karakter. Uzunsa kısaltılır ve "…" ile biter. |
| `image` | `text` ya da `image` | `assets/ads/` içindeki dosyanın adı (örn. `cayci.webp`). Alt klasör ya da `..` kabul edilmez. Görsel yüklenemezse `text` gösterilir. |
| `link` | hayır | Yalnızca `http`/`https`. Linke yalnızca sponsor alanından gidilebilir; oyun sırasında hiçbir reklam tıklanamaz. Link yeni sekmede açılır. |
| `start`, `end` | hayır | `YYYY-MM-DD`. Reklam bu iki gün dahil arasında gösterilir. |

Örnek:

```json
{
  "ads": [
    { "id": "cayocagi", "zone": "kizilay", "type": "tabela", "text": "Ayaza karşı sıcak çay", "start": "2026-12-01", "end": "2027-02-28" },
    { "id": "kitapci", "zone": "*", "type": "sponsor", "text": "Ankara Kitapçısı", "link": "https://ornek.com" }
  ]
}
```

- Hatalı kayıtlar (bilinmeyen bölge/tip, bozuk tarih, tekrarlanan `id`) atlanır ve tarayıcı konsolunda uyarı olarak görünür.
- **Anıtkabir yolunda hiçbir reklam yoktur.** Bu bölgeye yazılan kayıt gösterilmez, varsayılan metin de çıkmaz. Koşu orada biterse sponsor alanı gizlenir.
- Gösterim sayısı şimdilik yalnızca tarayıcıda tutulur: konsola yazılır ve kayıttaki `adImpressions` alanında birikir. Gerçek bir sayaç ya da ödeme sistemi yoktur.

## Bölgeler ve arka plan görselleri

Her bölgenin isteğe bağlı bir arka plan görseli olabilir. Görsel ufkun üstündeki gökyüzü ve siluet katmanı olarak çizilir. Dosya yoksa kodla çizilen arka plan kullanılır; şu an hiçbir görsel yok ve oyun bu hâliyle tamamdır.

| Bölge | `zone` kimliği | Dosya |
|---|---|---|
| Kızılay | `kizilay` | `assets/backgrounds/kizilay.webp` |
| Ulus | `ulus` | `assets/backgrounds/ulus.webp` |
| Kale Yamacı | `kale` | `assets/backgrounds/kale.webp` |
| Gençlik Parkı | `genclik` | `assets/backgrounds/genclik.webp` |
| Tunalı Hilmi | `tunali` | `assets/backgrounds/tunali.webp` |
| Çankaya · Atakule | `cankaya` | `assets/backgrounds/cankaya.webp` |
| ODTÜ Ormanı | `odtu` | `assets/backgrounds/odtu.webp` |
| Anıtkabir Yolu | `anitkabir` | `assets/backgrounds/anitkabir.webp` |

Görsel kuralları:
- **Biçim:** 9:16 webp, 720×1280, dosya başına en fazla 250 KB.
- **Lisans:** Kendi çekimin ya da ticari kullanıma izinli lisanslı bir görsel olmalı.
- **Yükleme:** Yalnızca o anki ve sıradaki bölgenin görseli yüklenir.

## İkonlar ve fontlar

- **İkonlar** (`assets/icons/`) kodla çizilir. Yeniden üretmek için:
  ```bash
  node tools/make-icons.mjs
  ```
- **Fontlar:** Playfair Display ve Nunito, `assets/fonts/` içinden yerelden yüklenir. Kaynakları [Fontsource](https://fontsource.org) paketleridir. Yalnızca kullanılan ağırlıklar ve Türkçe için gereken `latin` + `latin-ext` alt kümeleri vardır. İkisi de SIL Open Font License 1.1 ile lisanslıdır; lisans metni `assets/fonts/OFL.txt` dosyasındadır. Google Fonts bağlantısı yoktur, bu yüzden fontlar çevrimdışı da çalışır.

## Neden Three.js yok?

Oyun Canvas 2D ile sahte 3B (pseudo-3D) perspektifle çizilir. Three.js kullanılmamasının nedenleri:
- **Boyut:** Bu oyun için gerçek 3B gerekmez. Three.js indirme boyutunu ve çevrimdışı önbellek yükünü artırırdı.
- **Bağımlılık:** Bir bağımlılık daha eklenirdi.
- **Hız:** Düşük donanımlı telefonlarda düz Canvas 2D daha akıcı çalışır.

## Klasör yapısı

```
index.html, styles.css, manifest.json, sw.js
src/
  main.js            giriş ve oyun döngüsü
  version.js         tek sürüm kaynağı
  config/            ayarlar, karakterler, bölgeler, engeller, power-up'lar, replikler, sesler
  engine/            projeksiyon, girdi, ses, havuz, depolama, platform, service worker kaydı
  game/              oyun mantığı (DOM'suz, Node'da test edilir)
  render/            Canvas çizimi
  ui/                HUD, ekranlar, altyazı, sponsor alanı
assets/
  ads/ads.json       reklam kayıtları
  backgrounds/       isteğe bağlı bölge görselleri
  fonts/             woff2 + OFL lisansı
  icons/             PWA ikonları
tools/               ikon üretici (geliştirme aracı)
tests/               node --test testleri
```

## Lisanslar ve içerik

- **Kurumsal kimlikler:** Araçlar, kart ve tabelalar kodla stilize çizilir. Gerçek kurum logoları ve kurumsal görsel kimlikler kullanılmaz.
- **İçerik kuralı:** Oyunda siyasi içerik yoktur. Anıtkabir yolunda mizah ve reklam bulunmaz.
