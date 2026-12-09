# Aşama 1 Tasarımı – Ankara Ayazı

Onay: 2026-12-09. Ana kaynak `CLAUDE.md`; çelişkide o kazanır.

## Amaç
Telefonda dikey oynanan, kış akşamı atmosferli sonsuz koşunun ilk oynanabilir hali. Sonraki aşamaların (engel, power-up, bölge, PWA, Capacitor) üstüne kurulacağı iskelet.

## Hedefler
- Perspektifli düz 3 şeritli yol; karlı kaldırım, sıcak sokak lambaları, ekran dışında bir kez çizilen gökyüzü + uzak siluet, havuzdan hafif kar.
- Simit karakteri (atkı, ara sıra ağızdan buhar). Seçim `storage.js`'ten okunur; çizici kayıt defteri, bilinmeyen karakterde Simit'e düşer.
- Kaydırma: sağ/sol şerit, yukarı zıpla, aşağı kay; eşik config'de; bir hareket tamponlanır; havadayken aşağı = hızlı iniş.
- Susam: şerit üzerinde 5'li sıra ve zıplama yayı desenleri; tohumlanabilir RNG; toplama.
- Mesafeyle kademeli hız (her 500 m %5, en fazla 2,2×).
- HUD (susam, mesafe), duraklat + ses butonu yeri (ses Aşama 4), 3-2-1 ile devam.
- Başlangıç ekranı (CLAUDE.md metinleri), yatay mod uyarısı + duraklama, `visibilitychange` ile duraklama.
- `?debug=1`: FPS, hitbox, klavye. `?seed=N` ile tohum.

## Hedef dışı
Engeller, çarpışma/ölüm, bitiş ekranı, skor kaydı, karakter seçici, power-up, bölgeler, ses, kalite ayarı, reklam, PWA/service worker, yerel fontlar.

## Kısıtlar
CLAUDE.md teknik kararları: Canvas 2D sahte-3D, vanilla ES modules, build yok, bağımlılık yok, tüm sayılar config'de, göreli yollar, DPR ≤ 2, döngüde nesne üretmeme, dt ≤ 1/30, dosya ~300 satır sınırı, Türkçe yorumlar.

## Yaklaşımlar
1. **Canvas 2D sahte-3D, kamera + `scale = focal / z` projeksiyonu (seçilen).** CLAUDE.md'de kararlaştırılmış; bağımlılık yok, düşük cihazda hızlı.
2. Three.js/WebGL – CLAUDE.md tarafından reddedildi.
3. DOM/CSS 3D – çok nesnede performans ve kontrol zayıf.

## Yapı
- `src/engine/`: `projection.js` (dünya→ekran), `renderer.js` (canvas, DPR, katman cache), `input.js` (swipe + debug klavye), `pool.js`, `rng.js` (tohumlu), `storage.js`, `platform.js` (stub), `loop.js`.
- `src/game/`: `player.js` (şerit tween, zıplama yayı, kayma, tampon), `collectibles.js`, `spawner.js` (sadece susam desenleri), `world.js` (mesafe/hız), `snow.js`.
- `src/draw/` yerine çizim kodu ilgili modüllerin yanında: `src/game/draw-*.js` / `src/ui/`.
- `src/ui/`: `hud.js`, `pause.js`, `start.js`, `orientation.js` (DOM katmanı).
- `src/config/`: `tuning.js`, `characters.js`, `lines.js` (UI metinleri).

## Testler
`node --test`: projeksiyon, oyuncu durum makinesi (tampon, hızlı iniş), swipe algılama, RNG tekrarlanabilirliği, storage (bozuk/boş veri, schemaVersion), hız eğrisi.

## Kurucuya bırakılanlar
Kesin renk değerleri, lamba aralığı, desen olasılıkları – config'de tutulmak şartıyla.
