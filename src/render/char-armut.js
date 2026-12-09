import { TAU, drawEyes, drawScarf, drawBreath } from './character-parts.js';

// Ankara armudu: üstü dar, altı geniş. Sapı olduğu için bere yerine kulaklık takar.
export function drawArmutBody(ctx, cx, cy, r, c, time, tuning) {
  const headY = cy - r * 0.45;
  ctx.fillStyle = c.body;
  ctx.beginPath();
  ctx.arc(cx, cy + r * 0.3, r * 0.85, 0, TAU);
  ctx.arc(cx, headY, r * 0.58, 0, TAU);
  ctx.fill();
  ctx.fillStyle = c.bodyLight;
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.35, cy + r * 0.15, r * 0.18, r * 0.38, 0.3, 0, TAU);
  ctx.fill();
  ctx.fillStyle = c.blush;
  ctx.beginPath();
  ctx.arc(cx + r * 0.4, cy + r * 0.55, r * 0.22, 0, TAU);
  ctx.fill();
  // Sap ve yaprak
  ctx.strokeStyle = c.stem;
  ctx.lineWidth = r * 0.1;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, headY - r * 0.55);
  ctx.lineTo(cx + r * 0.12, headY - r * 0.9);
  ctx.stroke();
  ctx.fillStyle = c.leaf;
  ctx.beginPath();
  ctx.ellipse(cx + r * 0.3, headY - r * 0.82, r * 0.2, r * 0.09, -0.5, 0, TAU);
  ctx.fill();
  // Kulaklık: baş üstünden geçen bant + iki yastık
  ctx.strokeStyle = c.band;
  ctx.lineWidth = r * 0.08;
  ctx.beginPath();
  ctx.arc(cx, headY, r * 0.62, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
  ctx.fillStyle = c.earmuff;
  ctx.beginPath();
  ctx.arc(cx - r * 0.6, headY, r * 0.17, 0, TAU);
  ctx.arc(cx + r * 0.6, headY, r * 0.17, 0, TAU);
  ctx.fill();
  drawEyes(ctx, cx, headY, r, 0.2, c.eye, c.eye);
  drawScarf(ctx, cx, cy - r * 0.1, r * 0.62, r, c.scarf, time);
  drawBreath(ctx, cx - r * 0.45, headY + r * 0.15, r, c.breath, time, tuning.character);
}
