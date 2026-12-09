// Oyunun tüm ayar sayıları. Oynayarak ayarlanır; kodda sabit sayı tutulmaz.
// Birimler: mesafe metre, süre saniye, hız m/sn.
export const TUNING = {
  maxDt: 1 / 30,
  maxDpr: 2,

  laneWidth: 2.4,
  laneCount: 3,
  laneChangeDuration: 0.15,

  jumpDuration: 0.65,
  jumpHeight: 1.6,
  slideDuration: 0.65,
  fastFallSpeed: 18,

  swipeThreshold: 30,

  baseSpeed: 14,
  speedStepDistance: 500,
  speedStepFactor: 1.05,
  maxSpeedMultiplier: 2.2,

  camera: { height: 3.2, playerZ: 5, focalFactor: 0.9, horizonRatio: 0.36, nearZ: 0.5, drawDistance: 150 },

  collect: { radiusX: 0.9, radiusZ: 1.0, radiusY: 0.9, playerMidHeight: 0.7, itemHeight: 0.6, poolSize: 80 },

  spawn: {
    aheadDistance: 140,
    firstSpawnDistance: 30,
    gapMin: 10,
    gapMax: 26,
    line: { count: 5, spacing: 3, weight: 3 },
    arc: { count: 7, peakRatio: 0.9, weight: 1 },
  },

  world: { lampSpacing: 18, sidewalkWidth: 2.2, stripeLength: 3, stripeGap: 4 },

  snow: { count: 60, minSpeed: 30, maxSpeed: 80, drift: 15 },

  character: { breathInterval: 2.5, breathDuration: 0.6 },

  countdownSeconds: 3,
  defaultSeed: 1923,

  colors: {
    skyTop: '#151a3a',
    skyMid: '#3b2f63',
    skyHorizon: '#e7a08a',
    fog: '#8fa6c8',
    asphalt: '#3a3d44',
    stripe: '#d9dde6',
    sidewalk: '#e8eef7',
    sidewalkShadow: '#b7c4da',
    lamp: '#ffcf7a',
    lampGlow: 'rgba(255,190,100,0.25)',
    silhouette: '#2a2850',
    susam: '#f2b34c',
  },
};
