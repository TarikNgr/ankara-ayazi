import { kizilay } from './skyline-kizilay.js';

// Bölge silüetleri: ufkun üstünde sade, düz renkli şekiller. detail=false (Düşük kalite)
// pencere ve ağaç sayısını azaltır. Gerçek yapılar stilize ve ayrıntısız çizilir.

function windows(ctx, x, top, w, bottom, p, rng, detail) {
  if (!detail) return;
  ctx.fillStyle = p.window;
  for (let wy = top + 5; wy < bottom - 4; wy += 7) {
    for (let wx = x + 4; wx < x + w - 4; wx += 7) {
      if (rng.next() < 0.18) ctx.fillRect(wx, wy, 2, 3);
    }
  }
}

// Uzak şehir: rastgele yükseklikte bloklar ve birkaç sıcak pencere.
export function city(ctx, width, horizonY, p, rng, detail, scale = 1) {
  let x = -10;
  while (x < width) {
    const w = 18 + rng.next() * 40;
    const h = (15 + rng.next() * horizonY * 0.22) * scale;
    ctx.fillStyle = p.silhouette;
    ctx.fillRect(x, horizonY - h, w + 1, h);
    windows(ctx, x, horizonY - h, w, horizonY, p, rng, detail);
    x += w;
  }
}

// Ulus / Kale: tepede surlar ve burçlar, önünde alçak şehir.
export function castle(ctx, width, horizonY, p, rng, detail) {
  const hillTop = horizonY - horizonY * 0.2;
  ctx.fillStyle = p.silhouette;
  ctx.beginPath();
  ctx.moveTo(width * 0.15, horizonY);
  // İkinci dereceden eğrinin tepesi kontrol noktasının yarı yüksekliğindedir: 2·tepe − ufuk.
  ctx.quadraticCurveTo(width * 0.5, 2 * hillTop - horizonY, width * 0.85, horizonY);
  ctx.fill();
  const wallY = hillTop + 4;
  ctx.fillRect(width * 0.32, wallY - 14, width * 0.36, 16);
  for (let k = 0; k < 5; k++) {
    const tx = width * (0.32 + k * 0.08);
    ctx.fillRect(tx - 5, wallY - 26, 12, 26);
    for (let m = 0; m < 3; m++) ctx.fillRect(tx - 5 + m * 5, wallY - 30, 3, 4);
  }
  city(ctx, width, horizonY, p, rng, detail, 0.45);
}

function tree(ctx, x, base, h) {
  ctx.beginPath();
  ctx.moveTo(x, base - h);
  ctx.lineTo(x + h * 0.35, base);
  ctx.lineTo(x - h * 0.35, base);
  ctx.fill();
}

// Gençlik Parkı / ODTÜ: iğne yapraklı ağaç sırası.
export function trees(ctx, width, horizonY, p, rng, detail) {
  ctx.fillStyle = p.silhouette;
  const step = detail ? 9 : 16;
  for (let x = -10; x < width + 10; x += step + rng.next() * step) {
    tree(ctx, x, horizonY + 1, 22 + rng.next() * horizonY * 0.16);
  }
}

// Çankaya: alçak şehir ve uzun ince kule (gövde + küre).
export function tower(ctx, width, horizonY, p, rng, detail) {
  city(ctx, width, horizonY, p, rng, detail, 0.6);
  const tx = width * 0.68;
  const top = horizonY - horizonY * 0.42;
  ctx.fillStyle = p.silhouette;
  ctx.fillRect(tx - 4, top, 8, horizonY - top);
  ctx.beginPath();
  ctx.ellipse(tx, top, 14, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(tx - 1, top - 22, 2, 14);
  ctx.fillStyle = p.window;
  ctx.fillRect(tx - 12, top - 1, 24, 2);
}

// Anıtkabir yolu: uzakta tepe üzerinde sade, kolonlu yatay kütle. Ayrıntısız ve saygılı.
export function monument(ctx, width, horizonY, p, rng, detail) {
  const cx = width * 0.5;
  const hillTop = horizonY - horizonY * 0.08;
  ctx.fillStyle = p.silhouette;
  ctx.beginPath();
  ctx.moveTo(0, horizonY);
  ctx.quadraticCurveTo(cx, 2 * hillTop - horizonY, width, horizonY);
  ctx.fill();
  const w = width * 0.34;
  const h = horizonY * 0.09;
  const base = hillTop + 2;
  ctx.fillRect(cx - w / 2 - 6, base - 4, w + 12, 6);
  ctx.fillRect(cx - w / 2, base - h, w, h);
  ctx.fillRect(cx - w / 2 - 3, base - h - 4, w + 6, 5);
  ctx.fillStyle = p.skyHorizon;
  ctx.globalAlpha = 0.35;
  const cols = 10;
  for (let k = 0; k < cols; k++) ctx.fillRect(cx - w / 2 + 4 + (k * (w - 8)) / cols, base - h + 4, 2, h - 8);
  ctx.globalAlpha = 1;
  if (detail) {
    ctx.fillStyle = p.silhouette;
    for (let x = 4; x < width; x += 26) if (Math.abs(x - cx) > w * 0.7) tree(ctx, x, horizonY + 1, 14 + rng.next() * 8);
  }
}

export const SKYLINES = { city, castle, trees, tower, monument, kizilay };
