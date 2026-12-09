import { drawBox } from './box3d.js';

// Anıtkabir yolunun sade engelleri: koyu yeşil alçak çit ve kesme taş bariyer. Süs ve yazı yok.

function zOf(o, playerDist, cam) {
  return o.dist - playerDist + cam.playerZ;
}

export function drawFenceLow(ctx, cam, o, playerDist, time, tuning, c) {
  const z0 = zOf(o, playerDist, cam);
  const z1 = z0 + o.length;
  const cx = o.lane * tuning.laneWidth;
  const x0 = cx - o.width / 2;
  const x1 = cx + o.width / 2;
  // Dikmeler, iki yatay kuşak ve ince başlık.
  for (let k = 0; k <= 3; k++) {
    const x = x0 + (o.width * k) / 3;
    drawBox(ctx, cam, x - 0.05, x + 0.05, 0, o.height, z0, z1, c.post, c.post, c.cap);
  }
  drawBox(ctx, cam, x0, x1, o.height * 0.35, o.height * 0.47, z0, z1, c.rail, c.rail, c.rail);
  drawBox(ctx, cam, x0, x1, o.height * 0.8, o.height, z0, z1, c.rail, c.rail, c.cap);
}

export function drawStoneBarrier(ctx, cam, o, playerDist, time, tuning, c) {
  const z0 = zOf(o, playerDist, cam);
  const z1 = z0 + o.length;
  const cx = o.lane * tuning.laneWidth;
  const x0 = cx - o.width / 2;
  const x1 = cx + o.width / 2;
  drawBox(ctx, cam, x0, x1, 0, o.height * 0.85, z0, z1, c.stone, c.stoneDark, c.top);
  drawBox(ctx, cam, x0 - 0.05, x1 + 0.05, o.height * 0.85, o.height, z0 - 0.05, z1 + 0.05, c.top, c.stoneDark, c.top);
}
