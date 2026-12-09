import { TAU, drawEyes, drawBeanie, drawScarf, drawBreath } from './character-parts.js';

// Susam tanelerinin halka üzerindeki açıları: her karede rastgele üretilmesin diye sabit.
const SESAME_ANGLES = [0.2, 0.9, 1.5, 2.3, 2.9, 3.6, 4.2, 4.9, 5.5, 6.0];

function drawRing(ctx, cx, cy, r, c) {
  ctx.lineWidth = r * 0.62;
  ctx.strokeStyle = c.crust;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.69, 0, TAU);
  ctx.stroke();
  ctx.lineWidth = r * 0.2;
  ctx.strokeStyle = c.crustLight;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.75, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  ctx.fillStyle = c.sesame;
  for (let i = 0; i < SESAME_ANGLES.length; i++) {
    const ang = SESAME_ANGLES[i];
    const rr = r * (i % 2 === 0 ? 0.58 : 0.82);
    ctx.beginPath();
    ctx.ellipse(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr, r * 0.06, r * 0.035, ang, 0, TAU);
    ctx.fill();
  }
}

// (cx, cy): gövde merkezi.
export function drawSimitBody(ctx, cx, cy, r, c, time, tuning) {
  drawRing(ctx, cx, cy, r, c);
  drawEyes(ctx, cx, cy - r * 0.68, r, 0.2, c.eye, c.eye);
  drawBeanie(ctx, cx, cy - r * 1.4, r, 0.45, c.hat, c.pompom);
  drawScarf(ctx, cx, cy + r * 0.35, r * 0.75, r, c.scarf, time);
  drawBreath(ctx, cx - r * 0.5, cy - r * 0.55, r, c.breath, time, tuning.character);
}
