# Aşama 4 Tasarımı – Bölgeler, tur döngüsü, replikler, ses, kalite

## Amaç
Oyun "Ankara'da koşuyorum" hissini versin: sekiz bölge sırayla geçer, her birinin havası ve engelleri farklıdır, şehir kendine has repliklerle konuşur, sesler dokunuşa karşılık verir. Zayıf telefonlarda oyun akıcı kalır.

## Hedefler
1. **Bölgeler** (`src/config/zones.js`): Kızılay → Ulus → Kale yamacı → Gençlik Parkı → Tunalı Hilmi → Çankaya/Atakule → ODTÜ ormanı yolu → Anıtkabir yolu, her biri `zoneLength` (800 m, tuning). Kayıt: `id`, `name`, `palette` (gökyüzü üst/orta/ufuk, sis, siluet, pencere), `skyline` (`city | castle | trees | tower | monument`), `obstacleWeights` (tip → ağırlık; kayıtta olmayan tip o bölgede çıkmaz), `powerups` (bool), `lines` (bool: mizahi replik), `background` (dosya adı, ör. `kizilay.webp`).
2. **Bölge geçişi:** sıra planlayıcı engel tipini sıranın mesafesinin bölgesine göre seçer (yeni bölgenin engelleri tam sınırdan başlar). Görselde: üstte kısa ad şeridi (ör. "ULUS", `toLocaleUpperCase('tr-TR')`), arka plan 1 sn çapraz geçişle değişir.
3. **Anıtkabir yolu:** yalnızca iki yeni nötr engel – `fenceLow` (alçak çit, zıpla) ve `stoneBarrier` (taş bariyer, şeridi kapatır, zıplanarak da aşılabilir) – ve ayaz. Power-up çıkmaz, replik yok, reklam yok (Aşama 5'te de). Burada çarpılırsa bitiş mesajı `END_MESSAGES_CALM` listesinden sade bir kapanış metnidir. Siluet uzakta sade bir anıt (kolonlu yatay kütle), karikatürize değil.
4. **Tur döngüsü:** tur = 8 × 800 m. Anıtkabir yolunun sonunda "Tur tamamlandı" yazısı (ad şeridiyle aynı yer, biraz daha uzun) ve Kızılay'a dönülür. Hız: mevcut basamaklı artış × (1 + `roundSpeedBonus` 0,1 × tur), üst sınır yine 2,2×.
5. **Arka plan görselleri:** `assets/backgrounds/<dosya>` yalnızca o anki ve sıradaki bölge için yüklenmeye çalışılır; yüklenen görsel ufuk çizgisinin üstüne "cover" ölçekle çizilir. Dosya yoksa (şu an hiçbiri yok) kodla çizilen bölge arka planı kullanılır. Başarısız yükleme oturum boyunca hatırlanır, tekrar denenmez. Ekran dışı canvas'lar en fazla iki bölge için tutulur.
6. **Replikler** (`src/config/lines.js`): `LINES` olay anahtarlarına bağlı: `start`, `zoneEnter` (bölge id'sine göre alt listeler), `powerup` (tip id'sine göre), `nearMiss`, `busTop`, `newRecord`, `idle`. En az 40 replik. Vurgulanacak kelime `*yıldız*` arasında yazılır, sarı gösterilir (DOM, `textContent`, innerHTML yok). Alt ortada altyazı, 2,8 sn görünür. Kurallar: olay başına rastgele, aynı replik arka arkaya gelmez, iki replik arası ≥ 4 sn, `lines: false` olan bölgede (Anıtkabir) hiç replik yok.
   - `nearMiss`: oyuncu bir engelin şeridinden ayrıldıktan sonra en geç 0,35 sn içinde o engel oyuncunun hizasından geçerse.
   - `busTop`: otobüs ya da vagon üstüne konma.
   - `newRecord`: koşu sırasında skor önceki rekoru ilk geçtiğinde (rekor > 0 ise).
   - `idle`: koşu sırasında 6 sn hiç hareket girilmezse.
7. **Ses** (`src/engine/audio.js` + `src/config/sounds.js`): Web Audio ile sentez, dosya yok, müzik yok. Efektler: zıplama, kayma, şerit, toplama (art arda toplamada perde yükselir, 1 sn ara verince sıfırlanır), power-up, kalkan kırılması, çarpma, bölge geçişi zili, ayaz rüzgârı (filtrelenmiş gürültü), otobüs üstü. Ses bağlamı ilk `touchend`/`click`'te açılır; ses butonu tercihi uygular; `visibilitychange` ile askıya alınır/devam eder. Ses kapalıyken hiçbir düğüm oluşturulmaz.
8. **Kalite** (`tuning.quality`): başlangıç ekranında "Kalite: Yüksek/Düşük" butonu, `save.quality`'de saklanır. Düşük: DPR 1, kar sayısının yarısı, sis gradient yerine düz yarı saydam şerit, siluet detayı (pencereler, ağaç sayısı) azalır. Otomatik: oturumdaki ilk koşunun ilk 5 sn'sinde ortalama FPS < 45 ise ve kalite Yüksek ise Düşük'e geçilir ve kaydedilir; oturumda bir kez denenir.
9. Duraklatma ekranında sahne her karede yeniden çizilmez (Aşama 1'den ertelenen).

## Hedef dışı
Reklam slotları ve `ads.json` (Aşama 5), müzik, bölgeye özel oyun mekaniği, gerçek arka plan fotoğrafları (yalnızca slot).

## Anti-hedefler
- Anıtkabir bölgesinde mizah, mizahi engel, replik ya da power-up.
- Siyaset, kurum eleştirisi, kalıp yargı içeren replik.
- Bölge sınırında adalet kuralının bozulması (yeni bölgenin engelleri de her sırada geçilebilir şerit kuralına uyar; bot testi bölgeler boyunca çarpmasız).
- Ses ya da arka plan yüklemesi yüzünden takılma (karede `new` yok; görsel yüklemesi asenkron).

## Kısıtlar
CLAUDE.md kuralları (config, allocation yok, ~300 satır, Türkçe yorum, saf modüller Node'da test edilir). `main.js` 300 satıra yaklaştığı için olay tepkileri (ses, replik, şerit yazısı) ayrı bir modüle taşınır.

## Yaklaşımlar
1. **Oyun katmanı olay bayrakları üretir, sunum katmanı tepki verir (seçilen).** `game.events` her karede sıfırlanan sabit bir nesne (jump, slide, lane, collect, powerup, shieldBreak, crash, zone, round, frost, busTop, nearMiss); ses ve replikler buna bakar. Oyun mantığı DOM/ses bilmez, olaylar Node'da test edilir.
2. Ses ve replik çağrılarını doğrudan oyun koduna gömmek – saf modüller bozulur, test edilemez.
3. Bölgeleri ayrı "sahneler" olarak yüklemek – sınırda kesinti ve adalet hesabında karmaşa.

## Claude'un kararları
- Bölge engel ağırlıkları (ör. Ulus/Kızılay'da kalabalık ve otobüs fazla, Gençlik Parkı'nda kuğu, ODTÜ'de bariyer, Kale yamacında rampa/otobüs) config'de; oynanarak ayarlanır.
- Replik içeriği: şehrin doğal komiklikleri (ayaz, yokuş, "Orta açılın!", Kızılay'da buluşma, ODTÜ/Bilkent, simit-çay). Siyaset yok.
- `idle` süresi 6 sn, altyazı süresi 2,8 sn, kıl payı penceresi 0,35 sn, tur hız bonusu %10, otomatik kalite eşiği 45 FPS / 5 sn – hepsi tuning'de.
- Kod çizimli silüetler sade şekillerdir; Anıtkabir silüeti tanınabilir ama ayrıntısız, saygılı.
- **Anıtkabir sesi (builder check):** bölge kaydında `calm: true`. Sakin bölgede bölge zili ve otobüs üstü sesi çalmaz, toplama sesi perde yükseltmez; zıplama/kayma/şerit/çarpma gibi işlevsel sesler kalır.
- **Turlar arası hız (builder check):** hız tek ve sürekli tırmanır (500 m'de %5) × (1 + 0,1 × tur); üst sınır CLAUDE.md gereği sabit 2,2×. İkinci turda sınıra ulaşılır; sonrası en yüksek hızda sürer. Tur geçişinde hız düşmez.
- **Otomatik Düşük kalite (builder check):** yalnızca o oturum için geçerli, kaydedilmez; oyuncunun elle seçtiği değer kaydedilir. Elle seçim yapıldıysa otomatik kontrol o oturumda bir daha çalışmaz.
- Debug için `?zone=N` (yalnızca `?debug=1` ile): koşu N. bölgenin başından başlar.

## Kurucuya bırakılanlar
Palet tonları, ses sentez parametreleri, silüet çizim ayrıntıları, ad şeridi animasyonu.
