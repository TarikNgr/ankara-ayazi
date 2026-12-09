import { TAU, drawEyes, drawBeanie, drawScarf, drawBreath } from './character-parts.js';

// Tiftik keçisi: uzun, kıvırcık beyaz tiftik. Tiftik topakları sabit konumlarda (karede üretim yok).
const FLEECE = [
  [-0.55, 0.25, 0.45], [0.55, 0.25, 0.45], [0, 0.45, 0.5], [-0.35, -0.1, 0.45],
  [0.35, -0.1, 0.45], [-0.6, 0.65, 0.32], [0.6, 0.65, 0.32], [0, 0, 0.5],
];

function drawHorn(ctx, x, y, dir, r, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = r * 0.13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + dir * r * 0.55, y - r * 0.35, x + dir * r * 0.45, y + r * 0.15);
  ctx.stroke();
}

export function drawKeciBody(ctx, cx, cy, r, c, time, tuning) {
  for (let i = 0; i < FLEECE.length; i++) {
    const f = FLEECE[i];
    ctx.fillStyle = i < 3 ? c.fleeceShade : c.fleece;
    ctx.beginPath();
    ctx.arc(cx + f[0] * r, cy + f[1] * r, f[2] * r, 0, TAU);
    ctx.fill();
  }
  const headY = cy - r * 0.55;
  drawHorn(ctx, cx - r * 0.32, headY - r * 0.3, -1, r, c.horn);
  drawHorn(ctx, cx + r * 0.32, headY - r * 0.3, 1, r, c.horn);
  ctx.fillStyle = c.face;
  ctx.beginPath();
  ctx.ellipse(cx, headY, r * 0.42, r * 0.5, 0, 0, TAU);
  ctx.fill();
  // Kulaklar yana sarkar
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.5, headY + r * 0.05, r * 0.2, r * 0.09, 0.4, 0, TAU);
  ctx.ellipse(cx + r * 0.5, headY + r * 0.05, r * 0.2, r * 0.09, -0.4, 0, TAU);
  ctx.fill();
  ctx.fillStyle = c.beard;
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.12, headY + r * 0.42);
  ctx.lineTo(cx + r * 0.12, headY + r * 0.42);
  ctx.lineTo(cx, headY + r * 0.75);
  ctx.fill();
  drawEyes(ctx, cx, headY - r * 0.02, r, 0.18, c.eye, c.eye);
  drawBeanie(ctx, cx, headY - r * 0.85, r, 0.36, c.hat, c.fleece);
  drawScarf(ctx, cx, cy - r * 0.05, r * 0.7, r, c.scarf, time);
  drawBreath(ctx, cx - r * 0.3, headY + r * 0.3, r, c.breath, time, tuning.character);
}
