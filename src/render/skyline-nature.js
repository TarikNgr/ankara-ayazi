import { blockRow, hill, litWindows, pine, roundTree } from './skyline-kit.js';

// Gençlik Parkı ve ODTÜ ormanı siluetleri (referans: fıskiyeli havuz, sarı-mor serbest düşüş
// kulesi, çizgili atlıkarınca çadırları, arkada yüksek oteller; çam ormanlı tepeler ve göl).

function hotel(ctx, x0, x1, top, H, p, rng, detail) {
  ctx.fillStyle = p.hotel;
  ctx.fillRect(x0, top, x1 - x0, H - top);
  litWindows(ctx, x0, x1, top, H, p.window, rng, 0.35, detail);
}

// Havuz: ufka yakın koyu turkuaz bant, üstünde ışık yansımaları; ortada beyaz fıskiye.
function pool(ctx, W, H, p, detail) {
  const top = H * 0.93;
  ctx.fillStyle = p.water;
  ctx.fillRect(0, top, W, H - top);
  if (detail) {
    ctx.fillStyle = p.waterLight;
    for (let x = 6; x < W; x += 23) ctx.fillRect(x, top + 3, 10, 1);
  }
  // Fıskiye: ince, yarı saydam su sütunu ve iki yana dökülen sprey.
  const fx = W * 0.47;
  ctx.globalAlpha = 0.7;
  ctx.fillStyle = p.fountain;
  ctx.fillRect(fx - 1.5, H * 0.8, 3, top - H * 0.8);
  ctx.beginPath();
  ctx.moveTo(fx - W * 0.025, top + 1);
  ctx.quadraticCurveTo(fx - W * 0.012, H * 0.82, fx, H * 0.8);
  ctx.quadraticCurveTo(fx + W * 0.012, H * 0.82, fx + W * 0.025, top + 1);
  ctx.lineTo(fx + W * 0.012, top + 1);
  ctx.quadraticCurveTo(fx + W * 0.006, H * 0.86, fx, H * 0.84);
  ctx.quadraticCurveTo(fx - W * 0.006, H * 0.86, fx - W * 0.012, top + 1);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
}

// Serbest düşüş kulesi: alt yarı mor, üst yarı sarı, tepede halka, gövdede ışıklar.
function dropTower(ctx, cx, H, p, detail) {
  const w = H * 0.035;
  const top = H * 0.32;
  ctx.fillStyle = p.towerLow;
  ctx.fillRect(cx - w / 2, H * 0.62, w, H * 0.38);
  ctx.fillStyle = p.towerHigh;
  ctx.fillRect(cx - w / 2, top, w, H * 0.62 - top);
  ctx.fillRect(cx - w * 1.3, H * 0.6, w * 2.6, H * 0.05);
  ctx.beginPath();
  ctx.ellipse(cx, top, w * 1.4, w * 0.6, 0, 0, Math.PI * 2);
  ctx.fill();
  if (detail) {
    ctx.fillStyle = p.window;
    for (let y = top + 6; y < H * 0.95; y += 7) ctx.fillRect(cx - 1, y, 2, 2);
  }
}

// Atlıkarınca/çadır: çizgili koni çatı ve kısa gövde.
function tent(ctx, cx, base, r, p) {
  ctx.fillStyle = p.tentBody;
  ctx.fillRect(cx - r * 0.8, base - r * 0.6, r * 1.6, r * 0.6);
  for (let k = 0; k < 6; k++) {
    ctx.fillStyle = k % 2 === 0 ? p.tentA : p.tentB;
    ctx.beginPath();
    ctx.moveTo(cx, base - r * 1.5);
    ctx.lineTo(cx - r + (k * 2 * r) / 6, base - r * 0.6);
    ctx.lineTo(cx - r + ((k + 1) * 2 * r) / 6, base - r * 0.6);
    ctx.closePath();
    ctx.fill();
  }
}

export function genclik(ctx, W, H, p, rng, detail) {
  // Arkada evlerle kaplı tepe (Ulus yönü), önünde iki yüksek otel.
  hill(ctx, W * 0.35, W * 1.15, H, H * 0.78, p.hillFar);
  blockRow(ctx, W, H, p, rng, detail, 0.7);
  hotel(ctx, W * 0.1, W * 0.2, H * 0.55, H, p, rng, detail);
  hotel(ctx, W * 0.3, W * 0.44, H * 0.6, H, p, rng, detail);
  for (let x = 0; x < W; x += 8 + rng.next() * 6) roundTree(ctx, x, H * 0.95, 5 + rng.next() * 3, p.trees);
  pool(ctx, W, H, p, detail);
  tent(ctx, W * 0.6, H * 0.97, H * 0.06, p);
  tent(ctx, W * 0.9, H * 0.97, H * 0.05, p);
  dropTower(ctx, W * 0.78, H, p, detail);
}

export function odtu(ctx, W, H, p, rng, detail) {
  // Üç kat orman tepesi; arkadakiler sisle açılır. Aralarında göl.
  hill(ctx, -W * 0.2, W * 0.8, H, H * 0.68, p.hillFar);
  hill(ctx, W * 0.3, W * 1.3, H, H * 0.72, p.hillFar);
  ctx.fillStyle = p.water;
  ctx.fillRect(0, H * 0.86, W, H * 0.06);
  if (detail) {
    ctx.fillStyle = p.waterLight;
    for (let x = 10; x < W; x += 31) ctx.fillRect(x, H * 0.88, 14, 1);
  }
  hill(ctx, -W * 0.1, W * 0.55, H, H * 0.84, p.hillNear);
  hill(ctx, W * 0.45, W * 1.1, H, H * 0.86, p.hillNear);
  const step = detail ? 8 : 14;
  for (let x = -4; x < W + 4; x += step + rng.next() * step) {
    pine(ctx, x, H + 1, H * (0.1 + rng.next() * 0.09), p.silhouette);
  }
}
