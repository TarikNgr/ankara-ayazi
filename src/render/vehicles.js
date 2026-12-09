import { drawBox, drawSideBand, frontRect } from './box3d.js';
import { project } from '../engine/projection.js';

// Araçlar stilize çizilir; gerçek EGO/Ankaray logo ve kurumsal renkleri birebir kopyalanmaz.
const R = { x: 0, y: 0, w: 0, h: 0, scale: 0 };
const A = { x: 0, y: 0, scale: 0 };
const TAU = Math.PI * 2;

// Buğulu cam: yarı saydam açık mavi + birkaç beyaz buğu lekesi (ayaz kimliği).
function foggyGlass(ctx, x, y, w, h, c) {
  ctx.fillStyle = c.glass;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = c.fog;
  ctx.beginPath();
  ctx.ellipse(x + w * 0.3, y + h * 0.6, w * 0.22, h * 0.3, 0, 0, TAU);
  ctx.ellipse(x + w * 0.72, y + h * 0.4, w * 0.18, h * 0.25, 0, 0, TAU);
  ctx.fill();
}

export function drawBus(ctx, cam, o, playerDist, time, tuning, c) {
  const z0 = o.dist - playerDist + cam.playerZ;
  const z1 = z0 + o.length;
  const cx = o.lane * tuning.laneWidth;
  const x0 = cx - o.width / 2;
  const x1 = cx + o.width / 2;
  if (!drawBox(ctx, cam, x0, x1, 0, o.height, z0, z1, c.body, c.bodyDark, c.roof)) return;
  drawSideBand(ctx, cam, x0, x1, o.height * 0.5, o.height * 0.85, z0 + 1, z1 - 1, c.glass);
  drawSideBand(ctx, cam, x0, x1, o.height * 0.3, o.height * 0.38, z0, z1, c.stripe);
  if (z0 <= cam.nearZ || !frontRect(cam, x0, x1, 0, o.height, z0, R)) return;
  foggyGlass(ctx, R.x + R.w * 0.08, R.y + R.h * 0.1, R.w * 0.84, R.h * 0.4, c);
  ctx.fillStyle = c.stripe;
  ctx.fillRect(R.x, R.y + R.h * 0.62, R.w, R.h * 0.06);
  // Karşıdan gelen otobüsün farları yanar; park etmiş otobüsün arkası görünür (kırmızı stop).
  ctx.fillStyle = o.speed > 0 ? c.light : '#c8323a';
  const r = R.w * 0.06;
  ctx.beginPath();
  ctx.arc(R.x + R.w * 0.15, R.y + R.h * 0.8, r, 0, TAU);
  ctx.arc(R.x + R.w * 0.85, R.y + R.h * 0.8, r, 0, TAU);
  ctx.fill();
  if (o.speed > 0 && project(cam, cx, 0, z0, A)) {
    ctx.fillStyle = 'rgba(255,240,200,0.18)';
    ctx.beginPath();
    ctx.ellipse(A.x, A.y, R.w * 0.7, R.h * 0.12, 0, 0, TAU);
    ctx.fill();
  }
}

export function drawAnkaray(ctx, cam, o, playerDist, time, tuning, c) {
  const z0 = o.dist - playerDist + cam.playerZ;
  const z1 = z0 + o.length;
  const x0 = o.lane * tuning.laneWidth - o.width / 2;
  const x1 = x0 + o.width;
  if (!drawBox(ctx, cam, x0, x1, 0, o.height, z0, z1, c.body, c.bodyDark, c.roof)) return;
  drawSideBand(ctx, cam, x0, x1, o.height * 0.5, o.height * 0.8, z0 + 0.5, z1 - 0.5, c.glass);
  drawSideBand(ctx, cam, x0, x1, o.height * 0.3, o.height * 0.38, z0, z1, c.stripe);
  if (z0 <= cam.nearZ || !frontRect(cam, x0, x1, 0, o.height, z0, R)) return;
  ctx.fillStyle = c.glass;
  ctx.fillRect(R.x + R.w * 0.1, R.y + R.h * 0.15, R.w * 0.35, R.h * 0.35);
  ctx.fillRect(R.x + R.w * 0.55, R.y + R.h * 0.15, R.w * 0.35, R.h * 0.35);
  ctx.fillStyle = c.stripe;
  ctx.fillRect(R.x, R.y + R.h * 0.62, R.w, R.h * 0.08);
}
