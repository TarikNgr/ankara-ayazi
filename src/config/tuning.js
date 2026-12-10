// Oyunun tüm ayar sayıları. Oynayarak ayarlanır; kodda sabit sayı tutulmaz.
// Birimler: mesafe metre, süre saniye, hız m/sn.
export const TUNING = {
  maxDt: 1 / 30,
  maxDpr: 2,

  laneWidth: 2.0,
  laneCount: 3,
  laneChangeDuration: 0.15,

  jumpDuration: 0.65,
  // 2,4 m: stilize basık EGO otobüsünün (2,0 m) üstüne zıplanabilsin, Ankaray vagonuna (3,2 m) zıplanamasın.
  jumpHeight: 2.4,
  slideDuration: 0.65,
  fastFallSpeed: 18,

  swipeThreshold: 30,

  baseSpeed: 14,
  speedStepDistance: 500,
  speedStepFactor: 1.05,
  // Bölge uzunluğu (m); bir tur = bölge sayısı × bu. Her tur taban hız bu oranda artar.
  zoneLength: 800,
  roundSpeedBonus: 0.1,
  zoneFadeDuration: 1, // bölge arka planı geçişi (sn)
  backgroundPath: './assets/backgrounds/',
  maxSpeedMultiplier: 2.2,

  // focal/playerZ ≈ 0.15 × ekran genişliği: 3 şerit dar telefon ekranına sığar, karakter yeterince büyük kalır.
  camera: {
    height: 5, playerZ: 5, focalFactor: 0.75, horizonRatio: 0.34, nearZ: 0.5, drawDistance: 150,
    // Otobüs/vagon üstünde kamera, bastığı yüksekliğin followRatio kadarı yükselir; followRate (1/sn)
    // yumuşatma hızı: büyüdükçe kamera daha çabuk yetişir.
    followRatio: 0.9,
    followRate: 5,
  },

  collect: { radiusX: 0.9, radiusZ: 1.0, radiusY: 0.9, playerMidHeight: 0.7, itemHeight: 0.6, poolSize: 120 },

  spawn: {
    aheadDistance: 140,
    firstSpawnDistance: 30,
    gapMin: 10,
    gapMax: 26,
    line: { count: 5, spacing: 3, weight: 3 },
    arc: { count: 7, peakRatio: 0.9, weight: 1 },
  },

  world: { lampSpacing: 18, lampHeight: 4.5, sidewalkWidth: 2.2, stripeLength: 3, stripeGap: 4, stripeWidth: 0.12 },

  // Çarpışma kutusu (m). Kayarken boy yarıya iner: yüksek tabelanın (alt 1,0 m) altından geçilir.
  player: { width: 0.8, depth: 0.6, height: 1.6, slideHeight: 0.8 },

  score: { perMeter: 1, perCollectible: 10 },
  crashDelay: 0.7,
  crashVibrateMs: 80,

  obstacles: {
    poolSize: 40,
    firstRowDistance: 60,
    // Oyuncunun engeli görüp tepki vermesi için ayrılan süre; sıra aralığı buna göre hesaplanır.
    reactionTime: 0.55,
    stepTolerance: 0.3,
    busTopHeight: 1.5, // bu yükseklikteki yüzeye konmak 'otobüs üstü' olayıdır
    landingClearance: 0.5,
    activationDistance: 60,
    maxPerRow: 2,
    frostSlowFactor: 2,
    frostSlowDuration: 2,
    platformSusamChance: 0.6,
  },

  snow: { count: 60, minSpeed: 30, maxSpeed: 80, drift: 15 },

  character: { breathInterval: 2.5, breathDuration: 0.6 },

  powerups: {
    poolSize: 4,
    firstAt: 250, // ilk power-up bu mesafeden sonraki ilk boşlukta
    minGap: 400,
    maxGap: 600,
    itemHeight: 0.9,
    minGapLength: 2, // bundan kısa sıra boşluğuna power-up konmaz
    shieldInvuln: 1, // kalkan kırılınca dokunulmazlık (sn)
    magnetRange: 14, // oyuncunun önünde çekilen mesafe (m)
    magnetPull: 12, // çekim oranı (1/sn): kalan farkın bu kesri saniyede kapanır
    rocketAltitude: 3.8, // vagon (3,2 m) üstünden de geçsin
    rocketAscend: 0.4,
    rocketDescend: 0.5,
    rocketInvuln: 1,
    rocketItemSpacing: 3,
    rocketItemStart: 8,
    // Roket sırasında kamera irtifanın bu kesri kadar yükselir: karakter ufka yapışmasın.
    rocketCameraLift: 0.8,
  },
  // Menü'ye dönüşte ikinci hızlı dokunuş koşu başlatmasın (sn).
  menuTapGuard: 0.35,

  // Replikler: iki replik arası en az minGap, ekranda show sn; idleAfter sn hareketsizlikte "idle".
  lines: { minGap: 4, show: 2.8, idleAfter: 6 },
  // Kıl payı: engelin şeridinden ayrıldıktan sonra bu süre içinde engel geçerse.
  nearMissWindow: 0.35,
  // Bölge adı şeridi ve "Tur tamamlandı" yazısının ekranda kalma süresi (sn).
  banner: { duration: 2.2, roundDuration: 3.2 },

  // Kalite: Düşük'te DPR 1, kar yarıya iner, sis ve siluet sadeleşir. Otomatik kontrol
  // oturumun ilk koşusunun ilk autoSeconds sn'sinde ortalama FPS autoMinFps altındaysa düşürür.
  quality: { autoSeconds: 5, autoMinFps: 45, maxSampleDt: 0.5, low: { maxDpr: 1, snowRatio: 0.5 } },

  // Reklam slotları dekordur: konumları lambalar gibi mesafeden türetilir (m). Metin en fazla
  // maxTextLength karakter; ekranda minTextPx'ten küçük yazı çizilmez (okunmaz, boşuna maliyet).
  ads: {
    path: './assets/ads/',
    maxTextLength: 40,
    minTextPx: 7,
    signSpacing: 150,
    billboardSpacing: 600,
    billboardOffset: 300,
    buildingSpacing: 240,
    buildingOffset: 120,
    sign: { width: 2, height: 1, bottom: 1.4, sideOffset: 0.85 },
    // Dev pano: tek kalın ayak, altında bakım platformu, üstte kollu spot lambaları.
    billboard: { width: 7, height: 3, bottom: 4.2, gap: 3.8, poleWidth: 0.7, platformDepth: 1, lampCount: 4, lampArm: 0.9 },
    building: { gap: 0.8, width: 6, depth: 12, height: 6.5, bannerBottom: 2.6, bannerTop: 3.6 },
    busPanel: { top: 0.5, bottom: 0.72, inset: 0.12 }, // camın altı, stop lambalarının üstü
  },

  // Kızılay LED ekranı: cycle sn'lik döngünün son adShare kesrinde reklam metni gösterilir.
  led: { cycle: 9, adShare: 0.45 },

  countdownSeconds: 3,
  defaultSeed: 1923,

  colors: {
    asphalt: '#3a3d44',
    stripe: '#d9dde6',
    sidewalk: '#e8eef7',
    sidewalkShadow: '#b7c4da',
    lamp: '#ffcf7a',
    lampPost: '#1d2033',
    lampGlow: 'rgba(255,200,120,0.2)',
    // Gökyüzü/siluet/sis tonları bölgeye göre config/zones.js'te.
    star: 'rgba(255,255,255,0.7)',
    fogClear: 'rgba(143,166,200,0)',
    ground: '#7f8db0',
    groundNear: '#cdd7ea',
    // Reklam dekoru: açık levha, koyu çerçeve; dükkân binası krem cephe + mavimsi gölge + sıcak vitrin.
    adBoard: '#f6f1e6',
    adText: '#1d2033',
    adFrame: '#2a2e45',
    adBuildingFront: '#e6d8bf',
    adBuildingSide: '#9aa6c2',
    adBuildingRoof: '#eef3fb',
    adShopWindow: 'rgba(255,207,122,0.85)',
    adPole: '#8d93a3',
    adPlatform: '#4b5060',
    adLamp: '#fff3c9',
    adLampWash: 'rgba(255,214,150,0.16)',
  },
};
