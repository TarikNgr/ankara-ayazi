// Bölgeler sırayla gelir; Anıtkabir yolundan sonra tur tamamlanır ve Kızılay'a dönülür.
// obstacleWeights: o bölgede çıkabilecek engeller ve seçilme ağırlıkları (kayıtta olmayan çıkmaz).
// skyline: kodla çizilen siluet (src/render/skylines.js içindeki SKYLINES anahtarı; her bölgeye özgü).
// background: assets/backgrounds/ içindeki isteğe bağlı görsel; yoksa kodla çizilen arka plan.
// roadside: yol kenarı stili ve kaldırım süslerinin ağırlıkları (config/roadside.js).
// led: çatıda 3B LED ekran (canlı katman, 'ekran' reklam tipi).
// powerups/lines: false ise o bölgede power-up ve replik yok. calm: sade ses profili.
const NIGHT = { skyTop: '#151a3a', skyMid: '#3b2f63', skyHorizon: '#e7a08a', fog: '#8fa6c8', silhouette: '#2a2850', window: '#ffcf7a' };

// Tarihî yapılar: soğuk taş, sıcak pencereler, sur ve kayalık için mavimsi gölgeler.
const HISTORIC = {
  stone: '#8d88a6', stoneShade: '#5d5a7c', bronze: '#3b3a4f', marketFacade: '#6a6488', hillFar: '#2b2a4f',
  flagRed: '#d62a36', flagWhite: '#f4f1ea', pole: '#c9c6d6', trees: '#1d2340',
  wall: '#6d6589', wallShade: '#4a4568', rock: '#3d3a5e', rockShade: '#2c2a4a', house: '#b9a99a', roof: '#a64b3c',
};
// Park ve orman: koyu yeşil-mavi ağaçlar, buz gibi su, lunapark ışıkları.
const NATURE = {
  hotel: '#3c3d62', water: '#2d4f84', waterLight: 'rgba(170,210,255,0.55)', fountain: '#dbe9ff',
  towerLow: '#5b3f8c', towerHigh: '#c9a04c', tentBody: '#e9e2d4', tentA: '#d23f4a', tentB: '#f1d9a8',
  hillFar: '#26304e', hillNear: '#1b2540', trees: '#16213a',
};
// Tunalı ve Çankaya: dükkân şeridi, yılbaşı ışıkları, Atakule gövdesi ve cam kubbe.
const MODERN = {
  shop: '#ffc670', branch: '#262946', fairy: '#ffe2a0', garland: '#ffd36b', trees: '#1b2340',
  towerBody: '#b9bccb', towerSlit: '#5d6383', towerGlow: 'rgba(255,214,140,0.55)', deck: '#8e93ab', deckGlass: '#ffd994',
  domeGlass: '#3b5b92', domeLattice: '#9fb6dc',
};

export const ZONES = [
  {
    id: 'kizilay', name: 'Kızılay', skyline: 'kizilay', background: 'kizilay.webp', powerups: true, lines: true, calm: false, led: true,
    roadside: { style: 'square', props: { simitci: 3, cayOcagi: 2, durak: 2, karYigini: 2, bank: 1 } },
    // Kızılay'a özel tonlar: mavi cam kule, AVM cephesi, LED ekran ve kırmızı neon.
    palette: {
      ...NIGHT,
      facade: '#4a4d6c', facadeWindow: 'rgba(200,210,235,0.35)', glass: '#263f78', glassLit: 'rgba(140,180,240,0.45)',
      towerStrip: '#c9cfdc', trees: '#1c2238', ledFrame: '#0e1022',
      ledBase: '#16348c', ledCore: '#f2f7ff', ledBlob: '#6cc0ff', ledSide: '#2b4fae',
      ledAdBase: '#f6f3ea', ledAdSide: '#cfcabd', ledText: '#14172a', neon: '#ff2a55', neonCore: '#ff6f8a',
    },
    obstacleWeights: { busParked: 3, busOncoming: 1, ankaray: 0.9, metro: 0.9, barrierLow: 2, barrierHigh: 2, crowd: 2.5, frost: 0.5 },
  },
  {
    id: 'ulus', name: 'Ulus', skyline: 'ulus', background: 'ulus.webp', powerups: true, lines: true, calm: false,
    roadside: { style: 'historic', props: { simitci: 3, kestaneci: 2, cayOcagi: 2, durak: 1, karYigini: 2 } },
    palette: { ...NIGHT, ...HISTORIC, skyMid: '#43305c', skyHorizon: '#e9a982', silhouette: '#2d2848' },
    obstacleWeights: { busParked: 3, busOncoming: 1.5, metro: 1, barrierLow: 2, barrierHigh: 1.5, crowd: 2, frost: 0.6 },
  },
  {
    id: 'kale', name: 'Kale Yamacı', skyline: 'kale', background: 'kale.webp', powerups: true, lines: true, calm: false,
    roadside: { style: 'oldtown', props: { kestaneci: 2, cayOcagi: 2, karYigini: 3, kardanAdam: 1, bank: 1 } },
    palette: { ...NIGHT, ...HISTORIC, skyTop: '#121733', skyMid: '#34305e', skyHorizon: '#d9978f', fog: '#9bb0cf', silhouette: '#26244a' },
    obstacleWeights: { busParked: 3, barrierLow: 2, barrierHigh: 1, crowd: 1, frost: 1 },
  },
  {
    id: 'genclik', name: 'Gençlik Parkı', skyline: 'genclik', background: 'genclik.webp', powerups: true, lines: true, calm: false,
    roadside: { style: 'park', props: { kardanAdam: 2, bank: 3, simitci: 2, kestaneci: 1, karYigini: 2 } },
    palette: { ...NIGHT, ...NATURE, skyMid: '#352f66', skyHorizon: '#dfa596', silhouette: '#1f2b45' },
    obstacleWeights: { swan: 3, barrierLow: 1.5, crowd: 1, busParked: 1.5, frost: 0.6 },
  },
  {
    id: 'tunali', name: 'Tunalı Hilmi', skyline: 'tunali', background: 'tunali.webp', powerups: true, lines: true, calm: false,
    roadside: { style: 'cafe', props: { kestaneci: 3, simitci: 2, durak: 1, bank: 1, karYigini: 2 } },
    palette: { ...NIGHT, ...MODERN, skyMid: '#40306a', skyHorizon: '#f0a684', window: '#ffd98f' },
    obstacleWeights: { crowd: 2.5, busParked: 2, busOncoming: 1, barrierHigh: 2, barrierLow: 1.5, frost: 0.5 },
  },
  {
    id: 'cankaya', name: 'Çankaya · Atakule', skyline: 'cankaya', background: 'cankaya.webp', powerups: true, lines: true, calm: false,
    roadside: { style: 'sparse', props: { durak: 2, simitci: 1, karYigini: 3, bank: 1 } },
    palette: { ...NIGHT, ...MODERN, skyTop: '#141a3f', skyMid: '#38346e', skyHorizon: '#e3a7a0' },
    obstacleWeights: { busParked: 2.5, busOncoming: 1.5, barrierHigh: 2, barrierLow: 1.5, crowd: 1, frost: 0.6 },
  },
  {
    id: 'odtu', name: 'ODTÜ Ormanı', skyline: 'odtu', background: 'odtu.webp', powerups: true, lines: true, calm: false,
    roadside: { style: 'forest', props: { karYigini: 3, kardanAdam: 2, bank: 1 } },
    palette: { ...NIGHT, ...NATURE, skyTop: '#10172e', skyMid: '#2c3458', skyHorizon: '#c99a9a', fog: '#9fb3cc', silhouette: '#1a2a3a' },
    obstacleWeights: { barrierLow: 2.5, barrierHigh: 2.5, busParked: 2, crowd: 1, frost: 1 },
  },
  {
    // Saygılı ve sade: yalnızca nötr engeller, mizah/replik/power-up/reklam yok.
    id: 'anitkabir', name: 'Anıtkabir Yolu', skyline: 'anitkabir', background: 'anitkabir.webp', powerups: false, lines: false, calm: true,
    // Sade: yalnızca çam sırası, bayrak direkleri ve nötr kaldırım öğeleri.
    roadside: { style: 'calm', props: { karYigini: 2, bank: 1 } },
    palette: { ...NIGHT, skyTop: '#141b38', skyMid: '#2f3157', skyHorizon: '#cfa08f', fog: '#93a7c4', silhouette: '#242643', window: '#f3d9a8',
      // Anıt sıcak ışıkla aydınlatılmış taş: sütunlar en açık, aralar gölgede.
      hillFar: '#262846', stone: '#cdbfa8', stoneLit: '#f0dfbe', stoneShade: '#6f6578', stoneDark: '#4e4a66' },
    obstacleWeights: { fenceLow: 3, stoneBarrier: 1.5, frost: 0.5 },
  },
];
