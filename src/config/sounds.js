// Kodla sentezlenen efektler (dosya yok, müzik yok). freq/freqEnd Hz, duration sn, gain 0..1.
// osc: tek osilatör perde kayması; noise: filtrelenmiş beyaz gürültü (rüzgâr, kayma, çarpma).
export const SOUNDS = {
  jump: { type: 'osc', wave: 'triangle', freq: 320, freqEnd: 640, duration: 0.16, gain: 0.16 },
  slide: { type: 'noise', filter: 900, filterEnd: 300, duration: 0.22, gain: 0.12 },
  lane: { type: 'noise', filter: 2400, filterEnd: 1800, duration: 0.07, gain: 0.06 },
  // Art arda toplamada her seferinde stepSemitones yükselir; resetAfter sn ara verince başa döner.
  collect: { type: 'osc', wave: 'sine', freq: 880, freqEnd: 1320, duration: 0.09, gain: 0.11, stepSemitones: 1, maxSteps: 12, resetAfter: 1 },
  powerup: { type: 'osc', wave: 'triangle', freq: 523, freqEnd: 1046, duration: 0.35, gain: 0.15 },
  shieldBreak: { type: 'osc', wave: 'square', freq: 660, freqEnd: 220, duration: 0.3, gain: 0.08 },
  crash: { type: 'noise', filter: 700, filterEnd: 120, duration: 0.5, gain: 0.3 },
  zone: { type: 'osc', wave: 'sine', freq: 784, freqEnd: 784, duration: 0.7, gain: 0.1 },
  frost: { type: 'noise', filter: 1500, filterEnd: 500, duration: 1.2, gain: 0.09, attack: 0.3 },
  busTop: { type: 'osc', wave: 'square', freq: 392, freqEnd: 523, duration: 0.16, gain: 0.07 },
};
