import { project } from '../engine/projection.js';

const p = { x: 0, y: 0, scale: 0 };
const TAU = Math.PI * 2;

// nearPass=false: oyuncudan uzaktakiler (oyuncudan önce çizilir), true: yakındakiler (sonra).
export function drawItems(ctx, cam, pool, playerDist, time, tuning, nearPass) {
  const items = pool.items;
  const far = tuning.camera.drawDistance;
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (!item.active) continue;
    const z = item.dist - playerDist + cam.playerZ;
    if (z > far || (z < cam.playerZ) !== nearPass) continue;
    if (!project(cam, item.lane * tuning.laneWidth, item.y, z, p)) continue;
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
}
