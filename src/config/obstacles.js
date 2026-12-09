// Engel tipleri. Yeni engel = buraya bir kayıt + src/render/obstacles.js'te bir çizici +
// çıkacağı bölgelerin obstacleWeights kaydı (config/zones.js).
// kind: platform (üstüne çıkılır), ramp (üstünde koşulur), low (zıpla), high (kay), wall (şerit değiştir), wind (ölümcül değil).
// blocking: true ise o şerit, sıranın adalet hesabında geçilebilir sayılmaz.
// Ölçüler metre; renkler stilize, gerçek kurum kimliği kopyalanmaz.
export const OBSTACLE_TYPES = {
  busParked: {
    kind: 'platform', length: 12, height: 2.0, width: 1.8, rampChance: 0.3, blocking: false,
    colors: { body: '#3f8f9a', bodyDark: '#2c6a73', roof: '#d9e4e8', glass: 'rgba(200,225,240,0.75)', fog: 'rgba(255,255,255,0.35)', light: '#ffe6a8', stripe: '#f2efe4' },
  },
  busOncoming: {
    kind: 'platform', length: 12, height: 2.0, width: 1.8, speed: 8, blocking: true,
    colors: { body: '#3f8f9a', bodyDark: '#2c6a73', roof: '#d9e4e8', glass: 'rgba(200,225,240,0.75)', fog: 'rgba(255,255,255,0.35)', light: '#fff4cc', stripe: '#f2efe4' },
  },
  ankaray: {
    kind: 'platform', length: 24, height: 3.2, width: 1.9, rampChance: 0.7, blocking: true,
    colors: { body: '#c9ced8', bodyDark: '#9aa1ae', roof: '#8d95a6', glass: 'rgba(40,50,80,0.85)', stripe: '#b23a48' },
  },
  ramp: {
    kind: 'ramp', length: 10, height: 0, width: 1.9, blocking: false,
    colors: { surface: '#cfd7e6', side: '#7f8ba3', arrow: '#f2b34c' },
  },
  swan: {
    kind: 'low', length: 1.2, height: 0.9, width: 1.0, blocking: false,
    colors: { body: '#f7f7f2', beak: '#f08a2c', scarf: '#c8323a', eye: '#1b1b22' },
  },
  barrierLow: {
    kind: 'low', length: 0.6, height: 1.0, width: 1.8, blocking: false,
    colors: { red: '#d23b3b', white: '#f4f4f4', leg: '#555a66' },
  },
  barrierHigh: {
    kind: 'high', length: 0.6, bottom: 1.0, height: 3.0, width: 1.9, blocking: false,
    colors: { sign: '#f2c230', text: '#1b1b22', red: '#d23b3b', white: '#f4f4f4', post: '#555a66' },
  },
  crowd: {
    kind: 'wall', length: 4, height: 2.2, width: 1.9, blocking: true,
    colors: { coats: ['#3b4a6b', '#6b3b4a', '#4a6b3b', '#5a4a3a', '#2f2f3f'], skin: '#e8c4a0', hats: ['#c8323a', '#2c4a7a', '#f2b34c'] },
  },
  // Anıtkabir yolu için sade, nötr engeller.
  fenceLow: {
    kind: 'low', length: 0.5, height: 0.8, width: 1.8, blocking: false,
    colors: { rail: '#2f4a3a', post: '#22362b', cap: '#c9cfc4' },
  },
  stoneBarrier: {
    kind: 'wall', length: 1.5, height: 1.2, width: 1.9, blocking: true,
    colors: { stone: '#b9b4a8', stoneDark: '#8d887d', top: '#d6d1c4' },
  },
  frost: {
    kind: 'wind', length: 15, height: 0, width: 0, blocking: false,
    colors: { streak: 'rgba(235,245,255,0.8)', haze: 'rgba(200,220,255,0.12)' },
  },
};
