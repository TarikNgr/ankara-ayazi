import { project } from '../engine/projection.js';

const p = { x: 0, y: 0, scale: 0 };

// Toplama/çarpışma yarıçaplarını gösterir: ayar yaparken "neden toplamadı?" sorusuna cevap.
export function drawHitboxes(ctx, cam, player, pool, playerDist, tuning) {
  const c = tuning.collect;
  ctx.lineWidth = 1;
  if (project(cam, player.x, player.y + c.playerMidHeight, cam.playerZ, p)) {
    ctx.strokeStyle = '#39ff6a';
    ctx.strokeRect(p.x - c.radiusX * p.scale, p.y - c.radiusY * p.scale, c.radiusX * 2 * p.scale, c.radiusY * 2 * p.scale);
  }
  ctx.strokeStyle = '#ff4d6d';
  const items = pool.items;
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (!item.active) continue;
    const z = item.dist - playerDist + cam.playerZ;
    if (z > tuning.camera.drawDistance) continue;
    if (!project(cam, item.lane * tuning.laneWidth, item.y, z, p)) continue;
    ctx.strokeRect(p.x - 0.15 * p.scale, p.y - 0.15 * p.scale, 0.3 * p.scale, 0.3 * p.scale);
  }
}
