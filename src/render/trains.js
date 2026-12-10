import { drawBox, drawSideBand, frontRect } from './box3d.js';

// Ankaray ve metro: iki vagonlu dizi, yandan cam bandı ve vagon arası boşluk, ön yüzde cam ve farlar.
// Gerçek trenlerin rengine benzer; logo, yazı ve kurum kimliği yok.
const R = { x: 0, y: 0, w: 0, h: 0, scale: 0 };
const TAU = Math.PI * 2;

// Ortak gövde: kutu, alt şasi, cam bandı ve iki vagon arasındaki koyu körük.
function trainBody(ctx, cam, o, z0, z1, x0, x1, c) {
  if (!drawBox(ctx, cam, x0, x1, 0, o.height, z0, z1, c.body, c.bodyDark, c.roof)) return false;
  const h = o.height;
  drawSideBand(ctx, cam, x0, x1, 0, h * 0.08, z0, z1, c.under);
  drawSideBand(ctx, cam, x0, x1, h * 0.5, h * 0.8, z0 + 0.6, z1 - 0.6, c.glass);
  const mid = (z0 + z1) / 2;
  drawSideBand(ctx, cam, x0, x1, 0, h, mid - 0.18, mid + 0.18, c.gap);
  return true;
}

function headlights(ctx, c) {
  ctx.fillStyle = c.light;
  const r = R.w * 0.06;
  ctx.beginPath();
  ctx.arc(R.x + R.w * 0.16, R.y + R.h * 0.78, r, 0, TAU);
  ctx.arc(R.x + R.w * 0.84, R.y + R.h * 0.78, r, 0, TAU);
  ctx.fill();
  ctx.fillStyle = c.under;
  ctx.fillRect(R.x, R.y + R.h * 0.92, R.w, R.h * 0.08);
}

export function drawAnkaray(ctx, cam, o, playerDist, time, tuning, c) {
  const z0 = o.dist - playerDist + cam.playerZ;
  const z1 = z0 + o.length;
  const x0 = o.lane * tuning.laneWidth - o.width / 2;
  const x1 = x0 + o.width;
  if (!trainBody(ctx, cam, o, z0, z1, x0, x1, c)) return;
  const h = o.height;
  // Fotoğraftaki gibi: camın üstünde ve altında ince turuncu çizgi, altta geniş turuncu-sarı kuşak.
  drawSideBand(ctx, cam, x0, x1, h * 0.83, h * 0.86, z0, z1, c.orange);
  drawSideBand(ctx, cam, x0, x1, h * 0.45, h * 0.48, z0, z1, c.orange);
  drawSideBand(ctx, cam, x0, x1, h * 0.28, h * 0.33, z0, z1, c.orange);
  drawSideBand(ctx, cam, x0, x1, h * 0.2, h * 0.28, z0, z1, c.yellow);
  if (z0 <= cam.nearZ || !frontRect(cam, x0, x1, 0, h, z0, R)) return;
  ctx.fillStyle = c.glass;
  ctx.fillRect(R.x + R.w * 0.1, R.y + R.h * 0.14, R.w * 0.8, R.h * 0.34);
  ctx.fillStyle = c.orange;
  ctx.fillRect(R.x, R.y + R.h * 0.55, R.w, R.h * 0.05);
  ctx.fillStyle = c.yellow;
  ctx.fillRect(R.x, R.y + R.h * 0.6, R.w, R.h * 0.07);
  headlights(ctx, c);
}

export function drawMetro(ctx, cam, o, playerDist, time, tuning, c) {
  const z0 = o.dist - playerDist + cam.playerZ;
  const z1 = z0 + o.length;
  const x0 = o.lane * tuning.laneWidth - o.width / 2;
  const x1 = x0 + o.width;
  if (!trainBody(ctx, cam, o, z0, z1, x0, x1, c)) return;
  const h = o.height;
  // Her vagonda iki kırmızı kapı; cam bandının üstüne çizilir, kapı camı koyu.
  for (let k = 0; k < 4; k++) {
    const dz = z0 + o.length * (0.14 + k * 0.24);
    drawSideBand(ctx, cam, x0, x1, h * 0.08, h * 0.84, dz, dz + 1.3, c.red);
    drawSideBand(ctx, cam, x0, x1, h * 0.5, h * 0.78, dz + 0.25, dz + 1.05, c.glass);
  }
  if (z0 <= cam.nearZ || !frontRect(cam, x0, x1, 0, h, z0, R)) return;
  // Ön yüz: kırmızı burun, geniş koyu ön cam.
  ctx.fillStyle = c.red;
  ctx.fillRect(R.x, R.y + R.h * 0.5, R.w, R.h * 0.42);
  ctx.fillStyle = c.redDark;
  ctx.fillRect(R.x, R.y + R.h * 0.5, R.w, R.h * 0.04);
  ctx.fillStyle = c.glass;
  ctx.fillRect(R.x + R.w * 0.08, R.y + R.h * 0.12, R.w * 0.84, R.h * 0.36);
  headlights(ctx, c);
}
