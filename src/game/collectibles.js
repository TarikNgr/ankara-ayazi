import { createPool } from '../engine/pool.js';

// Toplanabilir öğe: lane (-1..1), dist (yol boyunca mutlak metre), y (yerden yükseklik).
export function createCollectiblePool(size) {
  return createPool(() => ({ active: false, lane: 0, dist: 0, y: 0 }), size);
}

// Toplanan sayısını döner. Kameranın arkasına geçen öğeler sessizce havuza iade edilir.
export function collectAndCull(pool, player, playerDist, tuning) {
  const c = tuning.collect;
  const behind = playerDist - tuning.camera.playerZ;
  const playerMid = player.y + c.playerMidHeight;
  let count = 0;
  const items = pool.items;
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (!item.active) continue;
    if (item.dist < behind) {
      pool.release(item);
      continue;
    }
    if (Math.abs(item.dist - playerDist) > c.radiusZ) continue;
    if (Math.abs(item.lane * tuning.laneWidth - player.x) > c.radiusX) continue;
    if (Math.abs(item.y - playerMid) > c.radiusY) continue;
    pool.release(item);
    count++;
  }
  return count;
}
