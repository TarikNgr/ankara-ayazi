# Aşama 3 Tasarımı – Ankara Ayazı: karakterler, seçici, power-up'lar

Onay: 2026-12-09. Ana kaynak `CLAUDE.md`; çelişkide o kazanır. Aşama 2 kodu `main`'de (yer çekimli fizik, engeller, sıra planlayıcı, bitiş ekranı, `applyRunResult` ile açılma).

## Amaç
Toplanan puana anlam vermek (karakter açma ve seçme) ve koşuya çeşitlilik katmak (üç power-up). Karakterler yalnızca görünüştür; oynanış her karakterde aynıdır.

## Hedefler
1. **Karakterler**: Armut, Angora kedisi, Tiftik keçisi kodla çizilir, hepsi kışlık (atkı ve/veya bere), Simit'le aynı boyut/hitbox. Angora kedisi bir gözü mavi bir gözü kehribar (şehrin kedisine selam). Her karakterin toplanabiliri kendi çizimiyle görünür: susam, armut, balık, tiftik yumağı (`CHARACTERS[].collectibleId`). Çarpma (devrilme), kayma (basılma), nefes buharı tüm karakterlerde ortak.
2. **Kayıt tutarlılığı**: yükleme sonrası `normalizeSave`: `unlockAt ≤ totalPoints` olan her karakter `unlocked`'ta, varsayılan karakterler her zaman açık; `selectedCharacter` açık değilse varsayılana döner; `bestScore`/`totalPoints` negatifse 0, tamsayıya yuvarlanır.
3. **Karakter seçici**: başlangıç ekranında "Karakter" butonu (≥ 48 px; dokunuşu koşuyu başlatmaz). Seçici ekranı: başlık, 2×2 kart. Kartta karakterin küçük çizimi (açılınca bir kez çizilen canvas), adı, toplanabiliri. Kilitli kartta kilit, "N puanda açılır" ve `toplamPuan / N` ilerleme çubuğu. Açık karta dokunmak seçer, kaydeder, kartı vurgular. "Tamam" ile başlangıç ekranına dönülür; başlangıç ekranındaki karakter hemen değişir.
4. **Power-up'lar** (`src/config/powerups.js`, kayıt tabanlı; yeni power-up = kayıt + çizici + etki):
   - `tea` (Çay): kalkan, 15 sn veya 1 çarpma. Çarpma anında kalkan tükenir, çarpılan engel yoldan kaldırılır (havuza iade), oyuncu 1 sn dokunulmaz olur. Kalkan varken ayaz rüzgârı şerit geçişini yavaşlatmaz. Görsel: karakterin etrafında sıcak turuncu hale.
   - `card` (AnkaraKart): mıknatıs, 10 sn. Oyuncunun önündeki 14 m içindeki (her şeritteki, havadakiler dahil) toplanabilirler oyuncuya doğru çekilir ve toplanır. Kart stilize (gerçek logo yok).
   - `sun` (Hitit Güneşi): roket, 5 sn. 0,4 sn'de 3,8 m irtifaya yükselir, engellerin üstünde uçar (çarpışma yok), son 0,5 sn'de altındaki en yüksek yüzeye (yol ya da otobüs/vagon üstü) iner, inişten sonra 1 sn dokunulmazlık. Alındığı anda oyuncunun şeridinde, uçuş boyunca irtifada bir toplanabilir dizisi konur. Uçarken şerit değiştirilebilir; zıplama/kayma etkisizdir. Güneş kursu sade, stilize bir sembol olarak çizilir.
   - Aynı anda tek power-up: yeni alınan eskisinin yerine geçer (dokunulmazlık süresi korunur).
   - Üretim: spawner sıra aralığına, boş bir şeride, `firstAt` (250 m) sonrası her `400–600 m`'de bir power-up koyar (ağırlıklı tip seçimi). Yerden `itemHeight` yüksekliğinde, toplama yarıçapı toplanabilirlerle aynı.
5. **HUD**: mesafe kapsülünün altında aktif power-up kapsülü: simge + adı + kalan süre çubuğu (DOM'a yalnızca %1 değişimde yazılır). Dokunulmazken karakter yanıp söner.
6. **Aşama 2'den küçük düzeltme**: "Menü"ye çift dokunuş yeni koşu başlatmasın (başlangıç ekranı açıldıktan sonraki kısa süre içinde gelen dokunuş yok sayılır, `tuning`'te).

## Hedef dışı
Bölgeler/replikler/ses/kalite (Aşama 4), reklam ve PWA (Aşama 5), satın alma, karakterlere özel yetenek.

## Anti-hedefler
- Karakterler arasında oynanış farkı.
- Power-up ile adalet kuralını bozmak (ör. roket inişinde kaçılamaz çarpma).
- Gerçek kurum logosu (AnkaraKart, belediye amblemi) kopyalamak.

## Kısıtlar
CLAUDE.md kuralları (config, allocation yok, ~300 satır, Türkçe yorum, saf modüller test edilir).

## Yaklaşımlar
1. **Power-up'ı oyuncu durumu + `game.power` zamanlayıcısıyla yönetmek; çarpışma sonucu oyun katmanında filtrelenir (seçilen).** Çarpışma modülü değişmeden kalır; etkiler tek yerde, test edilebilir.
2. Power-up'ları engel türü gibi çarpışma modülüne gömmek – çarpışma kodunu karmaşıklaştırır.
3. Roketi ayrı bir "uçuş sahnesi" olarak yapmak (zemin akmaz, sadece hava) – daha çok kod, bağlam kopar.

## Claude'un kararları (builder check sonrası)
- **Dokunulmazlık = hayalet değil, muafiyet.** Dokunulmazken engeller katı kalır (otobüs/vagon/rampa üstüne konulur); yalnızca "crash" sonucu yok sayılır ve o an örtüşülen engel "muaf" işaretlenir. Muafiyet engelle x örtüşmesi bitene ya da engel geride kalana kadar sürer; böylece dokunulmazlık biterken bir vagonun içinde kalmak çarpma üretmez. Kalkan kırıldığında yalnızca çarpılan engel kalkar; bağlı rampa zararsızdır, sonraki sıralar zaten her sırada geçilebilir şerit kuralına uyar.
- **Roket inişi:** spawner'a ek kural yok (seçenek B). İniş süzülmesi (son 0,5 sn) uçuşun parçasıdır, çarpma yok; ardından 1 sn dokunulmazlık + muafiyet. 1 sn tepki süresinden (0,55 sn + şerit geçişi) uzun olduğu için dokunulmazlık bittiğinde önündeki sırayı en az bir tepki süresi boyunca görmüş olur. Bot testi roketli koşularda da çarpmasız geçmeli.

## Kurucuya bırakılanlar
Karakter ve power-up çizim ayrıntıları ve renkleri (config'de), seçici yerleşimi (mevcut stil, dokunma hedefleri ≥ 48 px), power-up ağırlıkları, mıknatıs çekim hızı.
