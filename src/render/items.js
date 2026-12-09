import { project } from '../engine/projection.js';
import { drawCollectible } from './collectible-art.js';
import { drawPowerupArt } from './powerup-art.js';

const p = { x: 0, y: 0, scale: 0 };
const TAU = Math.PI * 2;

function glow(ctx, x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
  ctx.fill();
}

// collectibleId: seçili karakterin toplanabiliri.
export function drawItem(ctx, cam, item, playerDist, time, tuning, collectibleId) {
  const z = item.dist - playerDist + cam.playerZ;
  if (!project(cam, item.x, item.y, z, p)) return;
  const s = p.scale;
  glow(ctx, p.x, p.y, 0.32 * s, tuning.colors.lampGlow);
  drawCollectible(ctx, collectibleId, p.x, p.y, s, Math.sin(time * 4 + item.dist) * 0.5);
}

// Power-up öğesi hafifçe yüzer; ışığı toplanabilirden büyük ki uzaktan fark edilsin.
export function drawPowerupItem(ctx, cam, item, playerDist, time, tuning) {
  const z = item.dist - playerDist + cam.playerZ;
  const bob = Math.sin(time * 3 + item.dist) * 0.12;
  if (!project(cam, item.lane * tuning.laneWidth, item.y + bob, z, p)) return;
  const s = p.scale;
  glow(ctx, p.x, p.y, 0.55 * s, tuning.colors.lampGlow);
  drawPowerupArt(ctx, item.typeId, p.x, p.y, s, time);
}
