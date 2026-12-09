import { project } from '../engine/projection.js';
import { strokeBox } from './box3d.js';

const p = { x: 0, y: 0, scale: 0 };

// Toplama ve çarpışma kutularını gösterir: ayar yaparken "neden çarptı/toplamadı?" sorusuna cevap.
export function drawHitboxes(ctx, cam, game, tuning) {
  const c = tuning.collect;
  const player = game.player;
  const pd = game.distance;
  ctx.lineWidth = 1;
  if (project(cam, player.x, player.y + c.playerMidHeight, cam.playerZ, p)) {
    ctx.strokeStyle = '#39ff6a';
    ctx.strokeRect(p.x - c.radiusX * p.scale, p.y - c.radiusY * p.scale, c.radiusX * 2 * p.scale, c.radiusY * 2 * p.scale);
  }
  const items = game.collectibles.items;
  ctx.strokeStyle = '#ff4d6d';
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (!item.active) continue;
    const z = item.dist - pd + cam.playerZ;
    if (z > tuning.camera.drawDistance) continue;
    if (!project(cam, item.lane * tuning.laneWidth, item.y, z, p)) continue;
    ctx.strokeRect(p.x - 0.15 * p.scale, p.y - 0.15 * p.scale, 0.3 * p.scale, 0.3 * p.scale);
  }
  ctx.strokeStyle = '#4dd2ff';
  const obs = game.obstacles.items;
  for (let i = 0; i < obs.length; i++) {
    const o = obs[i];
    if (!o.active || o.kind === 'wind') continue;
    const z0 = o.dist - pd + cam.playerZ;
    if (z0 > tuning.camera.drawDistance) continue;
    const cx = o.lane * tuning.laneWidth;
    strokeBox(ctx, cam, cx - o.width / 2, cx + o.width / 2, o.bottom, o.height, z0, z0 + o.length);
  }
}
