// Bölgeler sırayla gelir; Anıtkabir yolundan sonra tur tamamlanır ve Kızılay'a dönülür.
// obstacleWeights: o bölgede çıkabilecek engeller ve seçilme ağırlıkları (kayıtta olmayan çıkmaz).
// skyline: kodla çizilen siluet türü (city | castle | trees | tower | monument).
// background: assets/backgrounds/ içindeki isteğe bağlı görsel; yoksa kodla çizilen arka plan.
// led: çatıda 3B LED ekran (canlı katman, 'ekran' reklam tipi).
// powerups/lines: false ise o bölgede power-up ve replik yok. calm: sade ses profili.
const NIGHT = { skyTop: '#151a3a', skyMid: '#3b2f63', skyHorizon: '#e7a08a', fog: '#8fa6c8', silhouette: '#2a2850', window: '#ffcf7a' };

export const ZONES = [
  {
    id: 'kizilay', name: 'Kızılay', skyline: 'kizilay', background: 'kizilay.webp', powerups: true, lines: true, calm: false, led: true,
    // Kızılay'a özel tonlar: mavi cam kule, AVM cephesi, LED ekran ve kırmızı neon.
    palette: {
      ...NIGHT,
      facade: '#4a4d6c', facadeWindow: 'rgba(200,210,235,0.35)', glass: '#263f78', glassLit: 'rgba(140,180,240,0.45)',
      towerStrip: '#c9cfdc', trees: '#1c2238', ledFrame: '#0e1022',
      ledBase: '#16348c', ledCore: '#f2f7ff', ledBlob: '#6cc0ff', ledSide: '#2b4fae',
      ledAdBase: '#f6f3ea', ledAdSide: '#cfcabd', ledText: '#14172a', neon: '#ff2a55', neonCore: '#ff6f8a',
    },
    obstacleWeights: { busParked: 3, busOncoming: 1, ankaray: 1.5, barrierLow: 2, barrierHigh: 2, crowd: 2.5, frost: 0.5 },
  },
  {
    id: 'ulus', name: 'Ulus', skyline: 'castle', background: 'ulus.webp', powerups: true, lines: true, calm: false,
    palette: { ...NIGHT, skyMid: '#43305c', skyHorizon: '#e9a982', silhouette: '#2d2848' },
    obstacleWeights: { busParked: 3, busOncoming: 1.5, barrierLow: 2, barrierHigh: 1.5, crowd: 2, frost: 0.6 },
  },
  {
    id: 'kale', name: 'Kale Yamacı', skyline: 'castle', background: 'kale.webp', powerups: true, lines: true, calm: false,
    palette: { ...NIGHT, skyTop: '#121733', skyMid: '#34305e', skyHorizon: '#d9978f', fog: '#9bb0cf', silhouette: '#26244a' },
    obstacleWeights: { busParked: 3, barrierLow: 2, barrierHigh: 1, crowd: 1, frost: 1 },
  },
  {
    id: 'genclik', name: 'Gençlik Parkı', skyline: 'trees', background: 'genclik.webp', powerups: true, lines: true, calm: false,
    palette: { ...NIGHT, skyMid: '#352f66', skyHorizon: '#dfa596', silhouette: '#1f2b45' },
    obstacleWeights: { swan: 3, barrierLow: 1.5, crowd: 1, busParked: 1.5, frost: 0.6 },
  },
  {
    id: 'tunali', name: 'Tunalı Hilmi', skyline: 'city', background: 'tunali.webp', powerups: true, lines: true, calm: false,
    palette: { ...NIGHT, skyMid: '#40306a', skyHorizon: '#f0a684', window: '#ffd98f' },
    obstacleWeights: { crowd: 2.5, busParked: 2, busOncoming: 1, barrierHigh: 2, barrierLow: 1.5, frost: 0.5 },
  },
  {
    id: 'cankaya', name: 'Çankaya · Atakule', skyline: 'tower', background: 'cankaya.webp', powerups: true, lines: true, calm: false,
    palette: { ...NIGHT, skyTop: '#141a3f', skyMid: '#38346e', skyHorizon: '#e3a7a0' },
    obstacleWeights: { busParked: 2.5, busOncoming: 1.5, barrierHigh: 2, barrierLow: 1.5, crowd: 1, frost: 0.6 },
  },
  {
    id: 'odtu', name: 'ODTÜ Ormanı', skyline: 'trees', background: 'odtu.webp', powerups: true, lines: true, calm: false,
    palette: { ...NIGHT, skyTop: '#10172e', skyMid: '#2c3458', skyHorizon: '#c99a9a', fog: '#9fb3cc', silhouette: '#1a2a3a' },
    obstacleWeights: { barrierLow: 2.5, barrierHigh: 2.5, busParked: 2, crowd: 1, frost: 1 },
  },
  {
    // Saygılı ve sade: yalnızca nötr engeller, mizah/replik/power-up/reklam yok.
    id: 'anitkabir', name: 'Anıtkabir Yolu', skyline: 'monument', background: 'anitkabir.webp', powerups: false, lines: false, calm: true,
    palette: { ...NIGHT, skyTop: '#141b38', skyMid: '#2f3157', skyHorizon: '#cfa08f', fog: '#93a7c4', silhouette: '#242643', window: '#f3d9a8' },
    obstacleWeights: { fenceLow: 3, stoneBarrier: 1.5, frost: 0.5 },
  },
];
