import { project } from '../engine/projection.js';

const p = { x: 0, y: 0, scale: 0 };
const TAU = Math.PI * 2;

export function drawItem(ctx, cam, item, playerDist, time, tuning) {
  const z = item.dist - playerDist + cam.playerZ;
  if (!project(cam, item.lane * tuning.laneWidth, item.y, z, p)) return;
  const s = p.scale;
  const tilt = Math.sin(time * 4 + item.dist) * 0.5;
  ctx.fillStyle = tuning.colors.lampGlow;
  ctx.beginPath();
  ctx.arc(p.x, p.y, 0.32 * s, 0, TAU);
  ctx.fill();
  ctx.fillStyle = tuning.colors.susam;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, 0.11 * s, 0.19 * s, tilt, 0, TAU);
  ctx.fill();
}
