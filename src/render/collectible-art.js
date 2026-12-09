import { COLLECTIBLE_TYPES } from '../config/characters.js';

const TAU = Math.PI * 2;

// Hepsi sıcak tonlu, küçük ve sade: uzaktan da seçilsin, karede ucuz olsun.
function susam(ctx, x, y, s, tilt, c) {
  ctx.fillStyle = c.main;
  ctx.beginPath();
  ctx.ellipse(x, y, 0.11 * s, 0.19 * s, tilt, 0, TAU);
  ctx.fill();
}

function armut(ctx, x, y, s, tilt, c) {
  ctx.fillStyle = c.main;
  ctx.beginPath();
  ctx.arc(x, y + 0.05 * s, 0.15 * s, 0, TAU);
  ctx.arc(x, y - 0.1 * s, 0.09 * s, 0, TAU);
  ctx.fill();
  ctx.fillStyle = c.light;
  ctx.beginPath();
  ctx.arc(x - 0.05 * s, y + 0.02 * s, 0.04 * s, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = c.stem;
  ctx.lineWidth = 0.03 * s;
  ctx.beginPath();
  ctx.moveTo(x, y - 0.18 * s);
  ctx.lineTo(x + 0.03 * s, y - 0.26 * s);
  ctx.stroke();
}

function balik(ctx, x, y, s, tilt, c) {
  const w = tilt * 0.06 * s;
  ctx.fillStyle = c.main;
  ctx.beginPath();
  ctx.ellipse(x, y, 0.2 * s, 0.1 * s, 0, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 0.16 * s, y);
  ctx.lineTo(x + 0.3 * s, y - 0.1 * s + w);
  ctx.lineTo(x + 0.3 * s, y + 0.1 * s + w);
  ctx.fill();
  ctx.fillStyle = c.eye;
  ctx.beginPath();
  ctx.arc(x - 0.11 * s, y - 0.02 * s, 0.022 * s, 0, TAU);
  ctx.fill();
}

function tiftik(ctx, x, y, s, tilt, c) {
  ctx.fillStyle = c.main;
  ctx.beginPath();
  ctx.arc(x, y, 0.16 * s, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = c.line;
  ctx.lineWidth = 0.025 * s;
  ctx.beginPath();
  ctx.arc(x, y, 0.1 * s, tilt, tilt + 2.2);
  ctx.moveTo(x - 0.14 * s, y + 0.05 * s);
  ctx.quadraticCurveTo(x, y - 0.12 * s, x + 0.14 * s, y + 0.05 * s);
  ctx.stroke();
}

const DRAWERS = { susam, armut, balik, tiftik };

export function drawCollectible(ctx, id, x, y, s, tilt) {
  const draw = DRAWERS[id] ?? susam;
  draw(ctx, x, y, s, tilt, (COLLECTIBLE_TYPES[id] ?? COLLECTIBLE_TYPES.susam).colors);
}
