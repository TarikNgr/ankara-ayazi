import { TAU, drawEyes, drawScarf, drawBreath } from './character-parts.js';

// Angora kedisi: beyaz, kabarık; bir göz mavi, bir göz kehribar. Kuyruk kabarık ve sallanır.
export function drawKediBody(ctx, cx, cy, r, c, time, tuning) {
  const wag = Math.sin(time * 5) * r * 0.2;
  ctx.strokeStyle = c.furShade;
  ctx.lineWidth = r * 0.32;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + r * 0.6, cy + r * 0.5);
  ctx.quadraticCurveTo(cx + r * 1.3, cy + r * 0.2, cx + r * 1.05 + wag, cy - r * 0.6);
  ctx.stroke();
  // Kulaklar (iç kısmı pembe)
  ctx.fillStyle = c.fur;
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.8, cy - r * 0.45);
  ctx.lineTo(cx - r * 0.62, cy - r * 1.25);
  ctx.lineTo(cx - r * 0.15, cy - r * 0.85);
  ctx.moveTo(cx + r * 0.8, cy - r * 0.45);
  ctx.lineTo(cx + r * 0.62, cy - r * 1.25);
  ctx.lineTo(cx + r * 0.15, cy - r * 0.85);
  ctx.fill();
  ctx.fillStyle = c.earInner;
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.66, cy - r * 0.62);
  ctx.lineTo(cx - r * 0.6, cy - r * 1.05);
  ctx.lineTo(cx - r * 0.33, cy - r * 0.82);
  ctx.moveTo(cx + r * 0.66, cy - r * 0.62);
  ctx.lineTo(cx + r * 0.6, cy - r * 1.05);
  ctx.lineTo(cx + r * 0.33, cy - r * 0.82);
  ctx.fill();
  // Gövde: üst üste iki daire, alt kısım hafif gölgeli
  ctx.fillStyle = c.furShade;
  ctx.beginPath();
  ctx.arc(cx, cy + r * 0.12, r * 0.95, 0, TAU);
  ctx.fill();
  ctx.fillStyle = c.fur;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.92, 0, TAU);
  ctx.fill();
  drawEyes(ctx, cx, cy - r * 0.35, r, 0.3, c.eyeLeft, c.eyeRight);
  ctx.fillStyle = c.pupil;
  ctx.fillRect(cx - r * 0.31, cy - r * 0.43, r * 0.04, r * 0.16);
  ctx.fillRect(cx + r * 0.29, cy - r * 0.43, r * 0.04, r * 0.16);
  ctx.fillStyle = c.nose;
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.08, cy - r * 0.18);
  ctx.lineTo(cx + r * 0.08, cy - r * 0.18);
  ctx.lineTo(cx, cy - r * 0.08);
  ctx.fill();
  // Bıyıklar
  ctx.strokeStyle = c.furShade;
  ctx.lineWidth = r * 0.03;
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.2, cy - r * 0.1);
  ctx.lineTo(cx - r * 0.75, cy - r * 0.18);
  ctx.moveTo(cx - r * 0.2, cy - r * 0.05);
  ctx.lineTo(cx - r * 0.72, cy + r * 0.02);
  ctx.moveTo(cx + r * 0.2, cy - r * 0.1);
  ctx.lineTo(cx + r * 0.75, cy - r * 0.18);
  ctx.moveTo(cx + r * 0.2, cy - r * 0.05);
  ctx.lineTo(cx + r * 0.72, cy + r * 0.02);
  ctx.stroke();
  drawScarf(ctx, cx, cy + r * 0.2, r * 0.8, r, c.scarf, time);
  drawBreath(ctx, cx - r * 0.3, cy - r * 0.05, r, c.breath, time, tuning.character);
}
