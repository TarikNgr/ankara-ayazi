# Görsel İyileştirme – Parti 1 (Kızılay, LED ekran, LOVE neon, EGO, pano, kalabalık, yol çalışması)

## Amaç
Kullanıcı oyunu iPhone'da denedi. Çalışıyor, ama yerler ve nesneler Ankara'yı yansıtmıyor. `fotograflar/` klasöründeki referanslara bakılarak nesneler kodla, gerçeğe daha yakın yeniden çizilir. Fotoğraflar oyuna girmez (telif) ve repoya da girmez (`.gitignore`). Görünüş kullanıcının beğenisine bağlı olduğu için iş iki partide ilerler, her parti ekran görüntüleriyle onaylanır.

## Kapsam (Parti 1)
1. **Kızılay arka planı** (yeni siluet türü `kizilay`):
   - Mavi camlı, yan yüzü beyaz şeritli uzun iş kulesi.
   - Köşesi çapraz kesik, beyaz-gri AVM kütlesi; önünde cam giriş.
   - Arada çeşitli boylarda bloklar ve sıcak pencereler.
   - Önde Güvenpark ağaç sırası.
2. **LED ekran:**
   - Bir binanın çatısında, köşeden dönen iki yüzlü 3B ekran.
   - Hareketli soyut mavi-beyaz görüntü ile reklam metni sırayla gösterilir.
   - Reklam metni yeni `ekran` reklam tipinden gelir; aktif kayıt yoksa varsayılan metin.
   - Ekran canlı katmandır: statik arka plan önbelleğinin üstüne her karede birkaç dolgu olarak çizilir, bölge geçişinde arka planla aynı saydamlıkla.
3. **LOVE neon:** bir binanın cephesinde kırmızı neon "LOVE" yazısı, ara sıra kısa titreme. Metin config'te (`lines.js`). Kullanıcı kararı: "LOVE SHOP" değil, yalnızca "LOVE". Reklam alanı değildir.
4. **EGO otobüsü:**
   - Kırmızı gövde, koyu cam bandı, yan gövdenin arka yarısında beyaz kuşak.
   - Kameraya bakan yüzde:
     - Park hâlinde arka yüz: arka cam, turuncu LED hat tabelası, kırmızı stop lambaları, plaka yeri.
     - Karşıdan gelende ön yüz: büyük ön cam, LED tabela, farlar.
   - Hat tabelası metinleri config'te (`BUS_ROUTES`) ve otobüsün sıra numarasıyla seçilir.
   - Logo ve arma yok. Buğulu cam (ayaz) korunur. Reklam paneli korunur.
5. **Dev pano:**
   - Tek kalın ayak üzerinde.
   - Panonun altında bakım platformu.
   - Üstte kollara takılı dört spot lambası, panoya sıcak ışık vurur.
   - Ayakta merdiven çizgisi.
6. **Kalabalık:**
   - Kişi başına bacaklar, mont, atkı, baş, bere ya da saç; bazılarında çanta.
   - Boy, renk ve ten tonu kişiden kişiye değişir. Değişkenlik engelin sıra numarasından deterministik gelir.
7. **Yol çalışması:**
   - Alçak bariyer: kırmızı-beyaz şeritli levha, yanlarda turuncu koniler, üstte yanıp sönen sarı lamba.
   - Yüksek tabela: "YOL ÇALIŞMASI" levhası, köşelerde yanıp sönen lambalar.

## Kısıtlar
- CLAUDE.md kuralları geçerli: config'te veri, karede allocation yok, ~300 satır, Türkçe yorum, logo/kurumsal kimlik birebir yok.
- Düşük kalitede canlı katman sadeleşir: LED'de soyut görüntü yerine düz renk ve metin, neon'da parıltı yok.
- Hitbox ve oynanış değişmez; yalnızca görünüş.

## Test edilebilir saf parçalar
- `ledState(time, cfg, out)` → `{ showAd, index }`.
- `ekran` reklam tipi doğrulaması.
- Hat tabelası seçimi.
- Gösterim sayımı: LED reklam evresine her girişte bir kez.

Çizimin kendisi headless Chrome ekran görüntüleriyle doğrulanır; FPS 60 kalmalı.

## Plan
1. Saf parçalar + config (`tuning.led`, renkler, `BUS_ROUTES`, `NEON_TEXT`, `ekran` tipi) + testler.
2. Kızılay statik silueti + canlı katman (LED, neon) + `backdrops.draw` canlı katman kancası.
3. EGO otobüsü.
4. Dev pano.
5. Kalabalık ve yol çalışması.
6. Ekran görüntüleri, inceleme, README (`ekran` tipi), birleştirme, kullanıcıya gösterim.
