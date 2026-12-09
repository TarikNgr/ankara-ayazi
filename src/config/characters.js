// Karakterler yalnızca görünüştür; hız/zıplama/hitbox hepsinde aynıdır.
// unlockAt: açılması için gereken toplam puan. collectibleId: COLLECTIBLE_TYPES anahtarı.
// Hepsi kış kıyafetiyle çizilir (atkı ve/veya bere): CLAUDE.md görsel kuralı.
export const CHARACTERS = [
  {
    id: 'simit', name: 'Ankara Simidi', collectible: 'Susam', collectibleId: 'susam', unlockAt: 0,
    colors: { crust: '#b8702e', crustLight: '#d99a52', sesame: '#f6e7c1', scarf: '#c8323a', hat: '#2c4a7a', pompom: '#f3f3f3', eye: '#1b1b22', legs: '#5a3a1c', breath: 'rgba(235,242,255,0.8)' },
    size: { radius: 0.55, legLength: 0.35 },
  },
  {
    id: 'armut', name: 'Ankara Armudu', collectible: 'Armut', collectibleId: 'armut', unlockAt: 0,
    // Sapı olduğu için bere yerine kulaklık; atkı aynı.
    colors: { body: '#c9c24a', bodyLight: '#e3dc78', blush: '#d9893f', stem: '#5a3a1c', leaf: '#4f8a3a', scarf: '#2f7d8a', earmuff: '#c8323a', band: '#2a2a33', eye: '#1b1b22', legs: '#5a4a1c', breath: 'rgba(235,242,255,0.8)' },
    size: { radius: 0.5, legLength: 0.35 },
  },
  {
    id: 'kedi', name: 'Angora Kedisi', collectible: 'Balık', collectibleId: 'balik', unlockAt: 100,
    // Ankara kedisinin tanınan özelliği: bir göz mavi, bir göz kehribar.
    colors: { fur: '#f4f1ec', furShade: '#d6dbe6', earInner: '#f0b6c0', nose: '#e58a9a', eyeLeft: '#4a8fd8', eyeRight: '#e0a31f', pupil: '#1b1b22', scarf: '#8a3fa0', hat: '#c8323a', pompom: '#f3f3f3', legs: '#d6dbe6', breath: 'rgba(235,242,255,0.8)' },
    size: { radius: 0.5, legLength: 0.32 },
  },
  {
    id: 'keci', name: 'Tiftik Keçisi', collectible: 'Tiftik Yumağı', collectibleId: 'tiftik', unlockAt: 300,
    colors: { fleece: '#f2ece0', fleeceShade: '#d8cfbd', face: '#e9e1d2', horn: '#9a8a70', beard: '#ffffff', eye: '#1b1b22', scarf: '#e0a31f', hat: '#2c4a7a', legs: '#4a4038', breath: 'rgba(235,242,255,0.8)' },
    size: { radius: 0.55, legLength: 0.35 },
  },
];

export const DEFAULT_CHARACTER = 'simit';

// Karaktere özel toplanabilirler; hepsi sıcak tonlarda ki soğuk arka planda seçilsin.
export const COLLECTIBLE_TYPES = {
  susam: { colors: { main: '#f2b34c', light: '#ffe2a6' } },
  armut: { colors: { main: '#e3c84a', light: '#fff0a0', stem: '#5a3a1c' } },
  balik: { colors: { main: '#f29a4c', light: '#ffd2a6', eye: '#1b1b22' } },
  tiftik: { colors: { main: '#f6e2b8', light: '#fffaf0', line: '#d9a95a' } },
};
