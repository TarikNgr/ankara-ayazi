# Aşama 2 Tasarımı – Ankara Ayazı: engeller, çarpışma, bitiş

Onay: 2026-12-09. Ana kaynak `CLAUDE.md`; çelişkide o kazanır. Aşama 1 kodu `main`'de (koordinatlar: `x` m, `y` m, `dist` yol boyunca mutlak m; ekran `z = dist − playerDist + playerZ`).

## Amaç
Koşuya risk ve sonuç eklemek: engeller, adil üretim, çarpışma, bitiş ekranı ve kalıcı skor/rekor/toplam puan. Oyun bu aşamadan sonra "gerçek oyun" olur; Aşama 3 (karakter seçici, power-up) bunun üstüne kurulur.

## Hedefler
1. **Yer çekimli dikey fizik.** Zıplama `v0 = 4h/T`, `g = 8h/T²` (`h = jumpHeight`, `T = jumpDuration`) ile; düz zeminde süre/tepe Aşama 1 ile aynı davranır. Oyuncu bir **zemin yüksekliği** (`surfaceY`) üzerinde durur: yol 0, otobüs/vagon üstü kendi yüksekliği, rampada eğim boyunca doğrusal artan yükseklik. Yüzeyden çıkınca düşer, inerken yüzeye konar. Havada aşağı = hızlı iniş (mevcut `fall`).
2. **Ölçek kararı:** `jumpHeight` 1,6 → **2,4 m**. EGO otobüsü stilize ve basık: **2,0 m** (zıplayıp üstüne çıkılır). Ankaray vagonu **3,2 m** (zıplanamaz, yalnızca önündeki rampadan). Rampa 10 m'de 0 → 3,2 m. (Otobüsün önüne de rampa konabilir.)
3. **Engeller** (`src/config/obstacles.js`, her biri bir kayıt; yeni engel = yeni kayıt + çizici):

| id | tür (`kind`) | boyut (uzunluk × yükseklik) | geçiş |
|---|---|---|---|
| `busParked` | `platform` | 12 × 2,0 | şerit değiştir / zıpla üstüne çık |
| `busOncoming` | `platform` | 12 × 2,0, kendi hızı 8 m/sn karşıya | aynı |
| `ankaray` | `platform` | 24 × 3,2 | şerit değiştir / rampadan çık |
| `ramp` | `ramp` | 10 × 0→3,2 | engel değil, üstünde koşulur |
| `swan` (Kuğulu Park kuğusu) | `low` | 1,2 × 0,9 | zıpla |
| `barrierLow` | `low` | 0,6 × 1,0 | zıpla |
| `barrierHigh` (üstten tabela) | `high` | 0,6; boşluk altı 1,0, üstü 3,0 | kay |
| `crowd` (dolmuş kalabalığı) | `wall` | 4 × 2,2 | şerit değiştir |
| `frost` (ayaz rüzgârı) | `wind` | 15, üç şeridi kaplar | ölümcül değil: girince 2 sn şerit geçişi 2× yavaş |

4. **Çarpışma** (oyuncu kutusu: genişlik 0,8, derinlik 0,6, boy 1,6; kayarken 0,8):
   - **Önden çarpma** (önceki karede z ekseninde örtüşme yokken bu karede 3 eksende örtüşme) → koşu biter. `platform`'da oyuncunun tabanı `üst − adımToleransı (0,3)`'ten yüksekse çarpma değil, yüzeye konma.
   - **Yandan sürtünme** (önceki karede de z örtüşmesi vardı; örtüşmeyi şerit hareketi yarattı) → bitmez; oyuncu eski şeridine geri döner (`lane = fromLane`, geçiş geri oynatılır).
   - `low`: oyuncu tabanı engel yüksekliğinin üstündeyse geçer. `high`: oyuncu tepesi boşluk altının (1,0) altındaysa (kayma) geçer; zıplayarak aşılamaz (üst 3,0 > 2,4).
   - `ramp` ve `wind` çarpışma üretmez.
   - Karşıdan gelen otobüsün `dist`'i her karede `speed × dt` azalır.
5. **Adil spawner** (`src/game/spawner.js` genişler, tohumlu):
   - Engeller **sıra** (row) halinde gelir: bir `dist` konumunda her şerit için boş veya bir engel.
   - Her sırada en az **bir geçilebilir şerit**: boş, `low`, `high`, `ramp`, `wind` ya da `busParked`. Engelleyici sayılanlar: `wall`, `ankaray` (önünde aynı şeritte rampa yoksa), `busOncoming`.
   - Uzun engeller (vagon, otobüs) şeridi `dist + length`'e kadar **dolu** işaretler; sonraki sıralar bunu hesaba katar.
   - Sıralar arası en az mesafe: `speed × (reactionTime + 2 × laneChangeDuration)` + önceki sıradaki en uzun engelin uzunluğu; karşıdan gelen otobüs varsa hız `speed + busSpeed` alınır. `reactionTime` config'de (0,55 sn).
   - Susam desenleri sıralar arasındaki boşluğa ve boş şeritlere konur, engelin içine düşmez; otobüs/vagon üstüne `height + itemHeight` yükseklikte sıra konabilir.
   - Kural, testte binlerce tohum × 3 km için doğrulanır.
6. **Ayaz rüzgârı**: girişte `slowUntil = time + 2`; o süre `laneChangeDuration × 2`. Görsel: yolu kaplayan savrulan beyaz kar çizgileri. (Çay kalkanı muafiyeti Aşama 3.)
7. **Bitiş akışı**: çarpınca kısa titreşim (`platform.vibrate`) + `crashDelay` (0,7 sn) donma, sonra bitiş ekranı:
   - rastgele bitiş mesajı (`lines.js`, ≥ 10, bir kısmı ayaz temalı; ard arda aynısı gelmez),
   - skor = `floor(mesafe) × perMeter + toplanan × perCollectible` (1 ve 10, `tuning.score`),
   - en yüksek skor (yeni rekorsa vurgulu), bu koşuda toplanan, toplam puan,
   - yeni açılan karakter(ler) varsa duyurusu (`unlockAt ≤ toplamPuan` ve daha önce açılmamış),
   - sponsor alanı: şimdilik sabit "Buraya reklam verebilirsiniz" (reklam sistemi Aşama 5),
   - "Tekrar Koş" (yeni koşu) ve "Menü" (başlangıç ekranı).
   - Kayıt `storage.js` üzerinden: `bestScore`, `totalPoints`, `unlocked`. Kaydedilen alanlar tip kontrolünden geçer (Aşama 1'den ertelenen madde).
8. **Çizim**: tüm engeller kodla, stilize; gerçek logo/kurumsal kimlik yok. Otobüste buğulu camlar, vagonda stilize metro gövdesi, rampada karlı eğim, kuğuda atkı, bariyerlerde kırmızı-beyaz şerit, kalabalıkta mont/bere siluetleri. Engeller, susamlar ve oyuncu **derinliğe göre** (uzaktan yakına) tek listede sıralanıp çizilir (önceden ayrılmış dizi, karede allocation yok). Debug'da engel kutuları da çizilir.

## Kurucu kontrolünden sonra verilen kararlar (Claude'un kararı)
1. **Karşıdan gelen otobüs**: oyuncuya `activationDistance` (60 m) kalana kadar **durur**, sonra kendi hızıyla (8 m/sn, oyuncu hızından bağımsız) yaklaşır. Böylece buluşma noktası belirlenebilir: spawner otobüsü sıra konumu `R`'ye değil `R + shift`'e koyar (`shift = busSpeed × activationDistance / (speed + busSpeed)`, üretim anındaki hızla) ve şeridi `[R, R + shift + length]` aralığında dolu işaretler; adalet hesabı otobüsü `R`'de sayar. Bu aralığa o şeritte başka engel konmaz, yani otobüs hiçbir engelin içinden geçmez. Test, oyuncunun gördüğü (buluşma anındaki) dizilimi kontrol eder.
2. **Dikey hareketle oluşan örtüşme** (z örtüşmesi zaten var, şerit hareketi yok): `platform`/`ramp` üstüne yukarıdan inmek = konma; `low` üstüne inmek ya da `high` içine yükselmek = **çarpma** (tutarlı ve basit kural). Haksızlık olmasın diye spawner, aynı şeritte `low`/`high` engelleri `platform` bitişinden en az `speed × landingClearance` (0,5 sn) sonra koyar.
3. **Rampaya yandan giriş**: rampa yüzeyi oyuncu tabanından en fazla `stepTolerance` (0,3 m) yüksekse oyuncu yüzeye çıkar; daha yüksekse `platform` yanı gibi **yandan sürtünme** (eski şeride geri itilir). Rampa yalnızca önden girildiğinde geçilebilir yol sayılır.

## Hedef dışı
Power-up'lar ve çay kalkanı, karakter seçici (Aşama 3); bölgeler, bölgeye göre engel havuzları, Anıtkabir kapanış metni, replikler/altyazı, ses (Aşama 4); reklam sistemi (Aşama 5); devam etme/canlanma (kapsam dışı).

## Anti-hedefler
- Oyuncunun kaçamayacağı bir kombinasyon (tepkiden kısa aralık ya da üç şerit kapalı) — adalet kuralı ihlali, oyunu bozar.
- Yandan sürtünmeyle ölmek.
- Gerçek kurum logosu/rengini birebir kopyalamak.
- "Game Over" ifadesi.

## Kısıtlar
CLAUDE.md teknik kurallar (config kuralı, döngüde allocation yok, DPR ≤ 2, ~300 satır sınırı, Türkçe yorumlar, saf modüller Node'da test edilir).

## Yaklaşımlar
1. **Sıra tabanlı spawner + yer çekimli fizik + AABB çarpışma (seçilen).** Adalet kuralı sıra bazında kanıtlanabilir ve test edilebilir; yer çekimi otobüs üstü/rampa/düşmeyi tek modelle çözer.
2. Hazır desen kütüphanesi (elle tasarlanmış engel blokları) – adil ama tekrar eden, config'den genişletmesi zor; sonra eklenebilir.
3. Parametrik zıplamayı koruyup otobüs üstünü özel durum olarak işlemek – rampa ve düşme için ayrı ayrı yamalar gerektirir, kırılgan.

## Kurucuya bırakılanlar
Engel çizim ayrıntıları ve renkleri (config'de tutulmak şartıyla), desen ağırlıkları, bitiş mesajlarının metni (CLAUDE.md mizah kurallarına uygun), bitiş ekranının yerleşimi (HUD stiline uyumlu, dokunma hedefleri ≥ 48 px).
