# Görsel Parti 2: Bölge siluetleri ve AnkaraKart simgesi

**Amaç:** Kızılay dışındaki 7 bölgenin genel siluetlerini (city/castle/trees/tower/monument), kullanıcının `fotograflar/` referanslarına dayanan, her bölgeye özgü kodla çizilmiş siluetlerle değiştirmek; AnkaraKart power-up simgesini gerçeğe yakın ama logosuz yapmak.

**Kapsam:**
- Ulus: atlı heykel ve kaide, eski çarşı binası, bayrak, arkada kale tepesi.
- Kale Yamacı: kayalık tepe üstünde surlar ve burçlar, bayrak, kırmızı çatılı evler.
- Gençlik Parkı: oteller, havuz ve fıskiye, serbest düşüş kulesi, çizgili lunapark çadırları.
- Tunalı Hilmi: dükkân şeritli apartmanlar, ışık sarılı çıplak ağaçlar, yıldızlı süs ışıkları.
- Çankaya: Atakule (gövde, seyir katı, kafes kubbe, anten), AVM kubbesi.
- ODTÜ Ormanı: çam ormanlı katmanlı tepeler, göl.
- Anıtkabir Yolu: tepe üstünde sıcak ışıkla aydınlatılmış sütunlu anıt, basamaklı platform, ağaçlar. Saygılı ve sade: yazı, süs, mizah yok.
- AnkaraKart: kırmızı kart, solda gökyüzü resim alanı, beyaz kavis, temassız dalga. Yazı, arma, logo yok.

**Yaklaşımlar:** (1) Bölge başına kodla çizilen siluet — seçildi: bağımlılık yok, çevrimdışı küçük, fotoğraf telifinden bağımsız. (2) Fotoğraf/webp arka plan — reddedildi: referanslar telifli. (3) Genel siluetleri renk paletiyle çeşitlendirmek — reddedildi: kullanıcının "gerçeği yansıtmıyor" şikâyetini çözmez.

**Kurallar:** Siluetler statik önbelleğe bir kez çizilir (kare başına maliyet yok). Renkler `zones.js` paletinde. `detail=false` (Düşük kalite) pencere/ağaç/ışık sayısını azaltır. Her bölgenin silueti tekildir ve palet anahtarları eksiksizdir (test).
