import { SKYLINES } from './skylines.js';

// Gökyüzü + uzak siluet katmanı. Ekran dışı bir canvas'a bölge başına bir kez çizilir;
// her karede tek drawImage ile basılır.

function drawSky(ctx, width, horizonY, p) {
  const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
  sky.addColorStop(0, p.skyTop);
  sky.addColorStop(0.6, p.skyMid);
  sky.addColorStop(1, p.skyHorizon);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, horizonY + 1);
}

function drawStars(ctx, width, horizonY, rng, color) {
  ctx.fillStyle = color;
  for (let i = 0; i < 40; i++) {
    const size = rng.next() < 0.2 ? 1.5 : 1;
    ctx.fillRect(rng.next() * width, rng.next() * horizonY * 0.5, size, size);
  }
}

// Görsel ufkun üstünü kaplar (cover): oran korunur, taşan kısım kırpılır.
function drawImageCover(ctx, image, width, horizonY) {
  const scale = Math.max(width / image.width, horizonY / image.height);
  const w = image.width * scale;
  const h = image.height * scale;
  ctx.drawImage(image, (width - w) / 2, horizonY - h, w, h);
}

function drawGroundAndFog(ctx, width, height, horizonY, p, colors, detail) {
  const ground = ctx.createLinearGradient(0, horizonY, 0, height);
  ground.addColorStop(0, colors.ground);
  ground.addColorStop(1, colors.groundNear);
  ctx.fillStyle = ground;
  ctx.fillRect(0, horizonY, width, height - horizonY);
  const fogH = horizonY * 0.25;
  if (!detail) {
    // Düşük kalite: gradient yerine düz yarı saydam şerit.
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = p.fog;
    ctx.fillRect(0, horizonY - fogH * 0.4, width, fogH * 0.6);
    ctx.globalAlpha = 1;
    return;
  }
  // Ufuktaki soğuk mavi sis: uzak siluetin dibini yumuşatır.
  const fog = ctx.createLinearGradient(0, horizonY - fogH, 0, horizonY + fogH * 0.6);
  fog.addColorStop(0, colors.fogClear);
  fog.addColorStop(0.6, p.fog);
  fog.addColorStop(1, colors.fogClear);
  ctx.fillStyle = fog;
  ctx.fillRect(0, horizonY - fogH, width, fogH * 1.6);
}

// zone: config/zones.js kaydı; image: yüklendiyse bölge görseli (yoksa kodla çizilen siluet).
export function buildBackground(width, height, horizonY, dpr, zone, detail, colors, rng, image) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  const p = zone.palette;
  drawSky(ctx, width, horizonY, p);
  if (image) {
    drawImageCover(ctx, image, width, horizonY);
  } else {
    drawStars(ctx, width, horizonY, rng, colors.star);
    (SKYLINES[zone.skyline] ?? SKYLINES.city)(ctx, width, horizonY, p, rng, detail);
  }
  drawGroundAndFog(ctx, width, height, horizonY, p, colors, detail);
  return canvas;
}
