// Yol kenarı dokusu: kaldırımın arkasında bina cepheleri ya da ağaç sırası, kaldırımda süsler.
// Hepsi dekordur: çarpışma yok, spawner ve adalet kuralı etkilenmez. Konumlar mesafeden türetilir
// (aynı mesafe hep aynı görüntüyü verir). Bölge hangi stili ve süsleri kullanır: config/zones.js.
// Ölçüler metre.
export const ROADSIDE = {
  segmentLength: 12, // cephe/ağaç bölütü
  setback: 2.5, // kaldırım dışından binaya boşluk (yakın binalar arka plandaki siluetleri kapatmasın)
  depth: 10,
  floorHeight: 3.2,
  pierCount: 4, // pencere bantlarını bölen dikey cephe ayaçları (bölüt başına)
  pierWidth: 0.7,
  lodDistance: 70, // bundan uzakta pencere bantları ve ayaçlar zaten piksel altıdır, çizilmez
  fadeDistance: 30, // görüş sınırına yaklaşan son bölütler bu mesafede saydamlıkla belirir
  gapTree: { chance: 0.6, offset: 3, height: 6 }, // binalar arası boşluktaki ağaç
  treeSpread: 4, // çamların kaldırımdan geriye dağılımı
  flagPole: { height: 9, size: 1.1 },
  adMargin: 7, // dev panonun iki yanında boş bırakılan mesafe
  propSpacing: 18, // lamba aralığıyla aynı ızgara
  propOffset: 4.5, // lamba ve tabelaların arasına düşsün
  propChance: 0.55,
  propSideRatio: 0.78, // süsün kaldırım genişliği içindeki yeri (0 yol kenarı, 1 bina tarafı)

  styles: {
    // kind 'facade': bina sırası. gapChance: bölütün boş kalıp ağaç olma olasılığı.
    city: { kind: 'facade', minHeight: 9, maxHeight: 16, gapChance: 0.05, shop: true, litShare: 0.45,
      fronts: ['#cfc6b4', '#b9b3a8', '#8f97ad', '#d8cdb8'], sides: ['#8e93ac', '#7d8299', '#5f6784', '#9296ab'] },
    // Kızılay meydanı: tek katlı dükkân ve büfe sırası, arada Güvenpark ağaçları. Kamera boyundan
    // (5 m) alçak bina ufkun üstüne çıkmaz; arka plandaki kuleler, LED ekran ve neon açık kalır.
    square: { kind: 'facade', minHeight: 3.4, maxHeight: 4.4, gapChance: 0.3, gapTreeHeight: 4.3, shop: true, litShare: 0,
      fronts: ['#d8cdb8', '#c9bfae', '#e2d6c0'], sides: ['#8e93ac', '#7d8299', '#9296ab'] },
    historic: { kind: 'facade', minHeight: 7, maxHeight: 11, gapChance: 0.1, shop: true, litShare: 0.5,
      fronts: ['#b7a58c', '#a3927c', '#c4b59c'], sides: ['#7f7590', '#6f6782', '#8a8098'] },
    oldtown: { kind: 'facade', minHeight: 5, maxHeight: 8, gapChance: 0.25, shop: false, litShare: 0.55,
      fronts: ['#d9c9b0', '#c9b79c', '#e2d6c0'], sides: ['#8f86a0', '#81799a', '#988ea8'] },
    // Tunalı: altı kafe/pastane olan apartmanlar (tente, teras, dik tabela; ROADSIDE.cafe).
    cafe: { kind: 'facade', minHeight: 8, maxHeight: 13, gapChance: 0.12, shop: true, cafe: true, litShare: 0.5,
      fronts: ['#d8cdb8', '#c9bfae', '#b5aea6'], sides: ['#8a8ba6', '#7c7f9a', '#6e7290'] },
    sparse: { kind: 'facade', minHeight: 8, maxHeight: 14, gapChance: 0.4, shop: false, litShare: 0.4,
      fronts: ['#c4c2c4', '#b0b3bf', '#d0c8ba'], sides: ['#7d8299', '#6c7290', '#8a8ba6'] },
    // kind 'trees': karlı çam sırası. flagEvery: kaç bölütte bir bayrak direği (0: yok).
    park: { kind: 'trees', perSegment: 1, minHeight: 5, maxHeight: 8, flagEvery: 0 },
    forest: { kind: 'trees', perSegment: 2, minHeight: 7, maxHeight: 12, flagEvery: 0 },
    calm: { kind: 'trees', perSegment: 1, minHeight: 6, maxHeight: 8, flagEvery: 4 },
  },

  // Kafe katı: binadan yola uzanan tente, kaldırıma dik tabela, önde masalı teras ve mantar ısıtıcı.
  cafe: {
    awningDistance: 70, terraceDistance: 25, // tente ve teras (masa, ısıtıcı, tabela yazısı) bu mesafeye kadar
    awningDepth: 1.4, awningBottom: 2.55, awningHeight: 0.2, valance: 0.3,
    signBottom: 3.0, signHeight: 0.75, signWidth: 1.8, signDepth: 0.1, signZ: 0.3, signInset: 0.05, signTextRatio: 0.5,
    tables: 2, tableSize: 0.6, tableHeight: 0.75, chairSize: 0.38, chairHeight: 0.85, chairGap: 0.1, terraceOffset: 1.0,
    heaterHeight: 2.2, heaterGlow: 0.9, heaterOffset: 0.5, heaterHead: 0.22, pole: 0.04,
    colors: {
      awnings: ['#8a2f3a', '#2f5a4a', '#3b4a7a', '#b5652a'], awningEdge: '#f4f1ea',
      signs: ['#2a2b3d', '#5b2f3b', '#24413a'], signText: '#ffd98f', signFrame: '#c9a04c',
      table: '#4e3a2c', chair: '#2a2b36', heater: '#5a5e70', heaterHead: '#ffb35a', heaterGlow: 'rgba(255,170,80,0.28)',
    },
  },

  colors: {
    window: '#3a3f5c', windowLit: '#ffcf7a', shop: '#ffc670', shopFrame: '#2c2f45', cornice: '#eef3fb',
    pine: '#1f3a3f', pineDark: '#173034', pineSnow: '#eef3fb', trunk: '#3b2f2a',
    flagPole: '#c9c6d6', flagRed: '#d62a36', flagWhite: '#f4f1ea',
  },

  // Kaldırım süsleri. width/height/depth metre; colors çizim renkleri.
  props: {
    simitci: { width: 1.3, height: 1.6, depth: 0.8,
      colors: { cart: '#b8322f', cartDark: '#8a2422', glass: 'rgba(230,240,255,0.55)', simit: '#b5702e', seed: '#f3d9a0', wheel: '#1d2033' } },
    kestaneci: { width: 1.1, height: 1.1, depth: 0.7,
      colors: { cart: '#3b3d4a', cartDark: '#2a2b36', grill: '#1d1e26', coal: '#ff7a2c', chestnut: '#6b3a22', smoke: 'rgba(235,240,250,0.35)', wheel: '#1d2033' } },
    cayOcagi: { width: 2.0, height: 2.5, depth: 1.8,
      colors: { wall: '#e6d8bf', wallSide: '#9aa6c2', roof: '#eef3fb', window: '#ffc670', awningA: '#c8323a', awningB: '#f4f1ea', glass: '#c0441e' } },
    durak: { width: 1.5, height: 2.4, depth: 3.2,
      colors: { frame: '#3a3f55', roof: '#eef3fb', glass: 'rgba(200,220,245,0.35)', bench: '#5b4a3a', sign: '#2b5fae', signText: '#f4f6fb' } },
    kardanAdam: { width: 0.9, height: 1.6, depth: 0.9,
      colors: { snow: '#f2f6fc', shade: '#c9d4e6', carrot: '#ff7a1a', scarf: '#c8323a', hat: '#22243a', eye: '#1b1b22' } },
    bank: { width: 1.6, height: 0.9, depth: 0.5,
      colors: { wood: '#6b4e3a', woodDark: '#4e3a2c', snow: '#eef3fb', leg: '#2a2b36' } },
    karYigini: { width: 1.4, height: 0.5, depth: 1.0,
      colors: { snow: '#eef3fb', shade: '#c9d4e6' } },
  },
};
