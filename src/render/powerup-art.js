import { POWERUP_TYPES } from '../config/powerups.js';

const TAU = Math.PI * 2;
const TEA = POWERUP_TYPES.tea.colors;
const CARD = POWERUP_TYPES.card.colors;
const SUN = POWERUP_TYPES.sun.colors;
const RAYS = 8;

// İnce belli çay bardağı, tabak ve buhar.
function drawTea(ctx, x, y, s, time) {
  ctx.fillStyle = TEA.saucer;
  ctx.beginPath();
  ctx.ellipse(x, y + 0.24 * s, 0.26 * s, 0.06 * s, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = TEA.glass;
  ctx.beginPath();
  ctx.moveTo(x - 0.15 * s, y - 0.25 * s);
  ctx.quadraticCurveTo(x - 0.06 * s, y, x - 0.13 * s, y + 0.22 * s);
  ctx.lineTo(x + 0.13 * s, y + 0.22 * s);
  ctx.quadraticCurveTo(x + 0.06 * s, y, x + 0.15 * s, y - 0.25 * s);
  ctx.fill();
  ctx.fillStyle = TEA.tea;
  ctx.beginPath();
  ctx.moveTo(x - 0.13 * s, y - 0.15 * s);
  ctx.quadraticCurveTo(x - 0.05 * s, y, x - 0.11 * s, y + 0.2 * s);
  ctx.lineTo(x + 0.11 * s, y + 0.2 * s);
  ctx.quadraticCurveTo(x + 0.05 * s, y, x + 0.13 * s, y - 0.15 * s);
  ctx.fill();
  const rise = (time * 0.6) % 1;
  ctx.strokeStyle = TEA.steam;
  ctx.lineWidth = 0.03 * s;
  ctx.globalAlpha = 1 - rise;
  ctx.beginPath();
  ctx.moveTo(x - 0.04 * s, y - (0.3 + rise * 0.2) * s);
  ctx.quadraticCurveTo(x + 0.06 * s, y - (0.38 + rise * 0.2) * s, x - 0.02 * s, y - (0.48 + rise * 0.2) * s);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

// Stilize ulaşım kartı; gerçek kart tasarımı/logosu kopyalanmaz.
export function drawCardIcon(ctx, x, y, w) {
  const h = w * 0.62;
  ctx.fillStyle = CARD.body;
  ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.fillStyle = CARD.stripe;
  ctx.fillRect(x - w / 2, y - h * 0.18, w, h * 0.16);
  ctx.fillStyle = CARD.chip;
  ctx.fillRect(x - w * 0.36, y + h * 0.08, w * 0.2, h * 0.24);
}

// Sade güneş kursu: daire + ışınlar (müze eserinin birebir kopyası değil, sembol).
export function drawSunDisc(ctx, x, y, r, time) {
  ctx.strokeStyle = SUN.ray;
  ctx.lineWidth = r * 0.16;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < RAYS; i++) {
    const a = (i / RAYS) * TAU + time * 0.8;
    ctx.moveTo(x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75);
    ctx.lineTo(x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.25);
  }
  ctx.stroke();
  ctx.fillStyle = SUN.disc;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.7, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = SUN.core;
  ctx.lineWidth = r * 0.1;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.42, 0, TAU);
  ctx.stroke();
}

// Çizim etkiye göre seçilir: aynı etkili yeni bir kayıt da doğru görünür.
export function drawPowerupArt(ctx, typeId, x, y, s, time) {
  const effect = POWERUP_TYPES[typeId]?.effect;
  if (effect === 'shield') drawTea(ctx, x, y, s, time);
  else if (effect === 'magnet') drawCardIcon(ctx, x, y, 0.55 * s);
  else if (effect === 'rocket') drawSunDisc(ctx, x, y, 0.3 * s, time);
}
