// Engel tipleri. Yeni engel = buraya bir kayıt + src/render/obstacles.js'te bir çizici +
// çıkacağı bölgelerin obstacleWeights kaydı (config/zones.js).
// kind: platform (üstüne çıkılır), ramp (üstünde koşulur), low (zıpla), high (kay), wall (şerit değiştir), wind (ölümcül değil).
// blocking: true ise o şerit, sıranın adalet hesabında geçilebilir sayılmaz.
// Ölçüler metre; renkler stilize, gerçek kurum kimliği kopyalanmaz.
export const OBSTACLE_TYPES = {
  busParked: {
    kind: 'platform', length: 12, height: 2.0, width: 1.8, rampChance: 0.3, blocking: false,
    // Kırmızı gövde + beyaz kuşak: kentin otobüslerine benzer, logo/arma yok.
    colors: { body: '#d0262d', bodyDark: '#9e1c22', roof: '#e9e4e2', glass: 'rgba(28,32,52,0.88)', fog: 'rgba(255,255,255,0.28)', light: '#fff1c4', stripe: '#f4f1ea', led: '#ffb43a', ledBg: '#16161c', tail: '#ff3d3d', plate: '#eef0f4', bumper: '#2a2b33' },
  },
  busOncoming: {
    kind: 'platform', length: 12, height: 2.0, width: 1.8, speed: 8, blocking: true,
    colors: { body: '#d0262d', bodyDark: '#9e1c22', roof: '#e9e4e2', glass: 'rgba(28,32,52,0.88)', fog: 'rgba(255,255,255,0.28)', light: '#fff1c4', stripe: '#f4f1ea', led: '#ffb43a', ledBg: '#16161c', tail: '#ff3d3d', plate: '#eef0f4', bumper: '#2a2b33' },
  },
  // İki tren aynı kurallardadır (zıplanamaz, rampadan çıkılır); yalnızca görünüşleri farklıdır.
  // Ankaray: krem gövde, turuncu-sarı şeritler. Metro: açık gri gövde, kırmızı kapılar ve ön yüz.
  ankaray: {
    kind: 'platform', length: 24, height: 3.2, width: 1.9, rampChance: 0.7, blocking: true,
    colors: { body: '#ece6d8', bodyDark: '#b9b2a4', roof: '#9a9fae', glass: 'rgba(30,38,62,0.9)', gap: '#3a3d4a', orange: '#ec6b23', yellow: '#f4b630', light: '#fff1c4', under: '#4a4c56' },
  },
  metro: {
    kind: 'platform', length: 24, height: 3.2, width: 1.9, rampChance: 0.7, blocking: true,
    colors: { body: '#e3e6ec', bodyDark: '#a9aebb', roof: '#8c93a3', glass: 'rgba(30,38,62,0.9)', gap: '#3a3d4a', red: '#d8262f', redDark: '#a51c24', light: '#fff1c4', under: '#4a4c56' },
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
    colors: { red: '#d23b3b', white: '#f4f4f4', leg: '#555a66', cone: '#ff7a1a', coneBand: '#f4f4f4', lamp: '#ffc233', lampGlow: 'rgba(255,194,51,0.28)' },
  },
  barrierHigh: {
    kind: 'high', length: 0.6, bottom: 1.0, height: 3.0, width: 1.9, blocking: false,
    colors: { sign: '#f2c230', text: '#1b1b22', red: '#d23b3b', white: '#f4f4f4', post: '#555a66', lamp: '#ffc233', lampGlow: 'rgba(255,194,51,0.28)' },
  },
  crowd: {
    kind: 'wall', length: 4, height: 2.2, width: 1.9, blocking: true,
    // Kışlık kalabalık: mont, atkı, bere ya da saç, bazılarında çanta; boy ve ten kişiden kişiye değişir.
    colors: {
      coats: ['#2f3a57', '#5b2f3b', '#3f5a3a', '#6b5440', '#26262f', '#7a7f8c', '#8a3a2e'],
      skins: ['#f0cfae', '#d9aa83', '#b98563', '#8d5f43'],
      hats: ['#c8323a', '#2c4a7a', '#f2b34c', '#3b3b45'],
      scarves: ['#d94f3a', '#f2b34c', '#3f7fbf', '#e8e2d4', '#7a3f8f'],
      hair: ['#2a1d16', '#5a3a22', '#1a1a1f', '#8a6a4a'],
      legs: '#1f2230',
      bag: '#4a3528',
    },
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
