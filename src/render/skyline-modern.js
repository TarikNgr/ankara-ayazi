import { blockRow, litWindows, roundTree, star } from './skyline-kit.js';

// Tunalı Hilmi ve Çankaya/Atakule siluetleri (referans: ağaçlı cadde üstüne asılı yıldızlı ışık
// süsleri ve vitrinler; kare gövdeli, turuncu ışıklı tablalı, kafes cam kubbeli Atakule).

// Orta yükseklikte apartmanlar; zemin katta sıcak vitrin bandı.
function apartments(ctx, W, H, p, rng, detail) {
  let x = -4;
  while (x < W) {
    const w = 22 + rng.next() * 26;
    const top = H * (0.7 + rng.next() * 0.1);
    ctx.fillStyle = p.silhouette;
    ctx.fillRect(x, top, w + 1, H - top);
    litWindows(ctx, x, x + w, top, H * 0.92, p.window, rng, 0.3, detail);
    ctx.fillStyle = p.shop;
    ctx.fillRect(x + 2, H * 0.93, w - 3, H * 0.05);
    x += w;
  }
}

// Yaprağını dökmüş ağaç: gövde, birkaç dal, dallarda sıcak minik ışıklar.
function bareTree(ctx, x, base, h, p, rng, detail) {
  ctx.strokeStyle = p.branch;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x, base);
  ctx.lineTo(x, base - h * 0.55);
  for (let k = 0; k < 5; k++) {
    const a = -Math.PI / 2 + (k - 2) * 0.45;
    ctx.moveTo(x, base - h * (0.4 + k * 0.05));
    ctx.lineTo(x + Math.cos(a) * h * 0.5, base - h * 0.45 + Math.sin(a) * h * 0.5);
  }
  ctx.stroke();
  if (!detail) return;
  ctx.fillStyle = p.fairy;
  for (let k = 0; k < 14; k++) ctx.fillRect(x + (rng.next() - 0.5) * h * 0.9, base - h * (0.4 + rng.next() * 0.55), 1.5, 1.5);
}

// Caddenin üstüne asılı yılbaşı süsü: tel, ortada yıldızlar ve kıvrımlı ışık.
function streetLights(ctx, W, y, p) {
  ctx.strokeStyle = p.garland;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(W * 0.12, y);
  ctx.quadraticCurveTo(W * 0.5, y + 14, W * 0.88, y);
  ctx.stroke();
  ctx.fillStyle = p.garland;
  star(ctx, W * 0.5, y + 4, 9, -Math.PI / 2);
  star(ctx, W * 0.33, y + 3, 6, -Math.PI / 2);
  star(ctx, W * 0.67, y + 3, 6, -Math.PI / 2);
}

export function tunali(ctx, W, H, p, rng, detail) {
  apartments(ctx, W, H, p, rng, detail);
  for (let x = W * 0.04; x < W; x += W * 0.16) bareTree(ctx, x + rng.next() * 8, H, H * 0.3, p, rng, detail);
  streetLights(ctx, W, H * 0.5, p);
  if (detail) streetLights(ctx, W, H * 0.66, p);
}

// Atakule: kare gövde (koyu dikey yarık), turuncu ışıklı çift tabla, kafes desenli cam kubbe, anten.
function atakule(ctx, cx, H, p, detail) {
  const shaftW = H * 0.06;
  const deck = H * 0.36;
  ctx.fillStyle = p.towerBody;
  ctx.fillRect(cx - shaftW / 2, deck, shaftW, H - deck);
  ctx.fillStyle = p.towerSlit;
  ctx.fillRect(cx - shaftW * 0.12, deck + 6, shaftW * 0.24, H - deck - 6);
  ctx.fillStyle = p.towerGlow;
  ctx.fillRect(cx + shaftW * 0.18, deck, shaftW * 0.32, H - deck);
  // Alt tabla (geniş, turuncu), cam kuşak, üst tabla.
  ctx.fillStyle = p.deck;
  ctx.beginPath();
  ctx.ellipse(cx, deck, H * 0.075, H * 0.022, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = p.deckGlass;
  ctx.fillRect(cx - H * 0.062, deck - H * 0.04, H * 0.124, H * 0.028);
  ctx.fillStyle = p.deck;
  ctx.beginPath();
  ctx.ellipse(cx, deck - H * 0.045, H * 0.085, H * 0.02, 0, 0, Math.PI * 2);
  ctx.fill();
  // Kubbe: koyu cam üstünde açık renkli kafes (çapraz çizgiler, kubbe içine kırpılır).
  const domeY = deck - H * 0.055;
  const r = H * 0.072;
  ctx.fillStyle = p.domeGlass;
  ctx.beginPath();
  ctx.ellipse(cx, domeY, r, r * 0.85, 0, Math.PI, 0);
  ctx.fill();
  if (detail) {
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = p.domeLattice;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let k = -6; k <= 6; k++) {
      const x = cx + (k * r) / 3;
      ctx.moveTo(x - r, domeY);
      ctx.lineTo(x + r * 0.2, domeY - r);
      ctx.moveTo(x + r, domeY);
      ctx.lineTo(x - r * 0.2, domeY - r);
    }
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = p.towerBody;
  ctx.fillRect(cx - 0.75, domeY - r * 0.85 - H * 0.05, 1.5, H * 0.05);
}

export function cankaya(ctx, W, H, p, rng, detail) {
  blockRow(ctx, W, H, p, rng, detail, 0.8);
  // Kulenin dibindeki çarşı: alçak kütle ve cam kubbe.
  ctx.fillStyle = p.silhouette;
  ctx.fillRect(W * 0.52, H * 0.86, W * 0.4, H * 0.14);
  ctx.fillStyle = p.deckGlass;
  ctx.beginPath();
  ctx.ellipse(W * 0.82, H * 0.86, W * 0.08, H * 0.04, 0, Math.PI, 0);
  ctx.fill();
  atakule(ctx, W * 0.66, H, p, detail);
  for (let x = 0; x < W; x += 9 + rng.next() * 6) roundTree(ctx, x, H, 4 + rng.next() * 3, p.trees);
}
