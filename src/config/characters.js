// Karakterler yalnızca görünüştür; hız/zıplama/hitbox hepsinde aynıdır.
// unlockAt: açılması için gereken toplam puan.
export const CHARACTERS = [
  {
    id: 'simit', name: 'Ankara Simidi', collectible: 'Susam', unlockAt: 0,
    // Çizim paleti: kış kıyafeti (atkı + bere) CLAUDE.md görsel kuralından.
    colors: { crust: '#b8702e', crustLight: '#d99a52', sesame: '#f6e7c1', scarf: '#c8323a', hat: '#2c4a7a', pompom: '#f3f3f3', eye: '#1b1b22', legs: '#5a3a1c', breath: 'rgba(235,242,255,0.8)' },
    size: { radius: 0.55, legLength: 0.35 },
  },
  { id: 'armut', name: 'Ankara Armudu', collectible: 'Armut', unlockAt: 0 },
  { id: 'kedi', name: 'Angora Kedisi', collectible: 'Balık', unlockAt: 100 },
  { id: 'keci', name: 'Tiftik Keçisi', collectible: 'Tiftik Yumağı', unlockAt: 300 },
];

export const DEFAULT_CHARACTER = 'simit';
