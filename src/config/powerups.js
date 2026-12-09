// Power-up türleri. Süreler sn; weight: üretimde seçilme ağırlığı.
// Görseller stilize çizilir; gerçek kart/kurum logosu kullanılmaz.
export const POWERUP_TYPES = {
  tea: {
    name: 'Çay', effect: 'shield', duration: 15, weight: 1,
    colors: { glass: 'rgba(255,240,220,0.85)', tea: '#c0441e', saucer: '#e8eef7', halo: 'rgba(255,150,60,0.28)', haloEdge: 'rgba(255,170,80,0.55)', steam: 'rgba(255,255,255,0.7)' },
  },
  card: {
    name: 'AnkaraKart', effect: 'magnet', duration: 10, weight: 1,
    colors: { body: '#e86a2c', stripe: '#ffd27a', chip: '#f3e1a0', text: '#ffffff' },
  },
  sun: {
    name: 'Hitit Güneşi', effect: 'rocket', duration: 5, weight: 0.7,
    colors: { disc: '#f2b34c', ray: '#ffd27a', core: '#b8702e', flame: '#ff7a2c', flameCore: '#ffe2a6' },
  },
};
