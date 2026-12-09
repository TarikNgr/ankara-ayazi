import { project } from '../engine/projection.js';

// Kutu biçimli engeller için ortak çizim. Kamera yolun ortasında (x=0) ve yukarıda olduğundan
// görünen yüzler önceden bilinir: ön yüz, kameraya bakan yan yüz ve (kamera üstteyse) üst yüz.

const P = [];
for (let i = 0; i < 8; i++) P.push({ x: 0, y: 0, scale: 0 });

function quad(ctx, a, b, c, d, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.lineTo(c.x, c.y);
  ctx.lineTo(d.x, d.y);
  ctx.closePath();
  ctx.fill();
}

// Ön yüzün ekran dikdörtgenini `out`a yazar (detay çizimi için). Görünmüyorsa false.
export function frontRect(cam, x0, x1, y0, y1, z0, out) {
  const z = Math.max(z0, cam.nearZ + 0.01);
  if (!project(cam, x0, y1, z, P[0]) || !project(cam, x1, y0, z, P[1])) return false;
  out.x = P[0].x;
  out.y = P[0].y;
  out.w = P[1].x - P[0].x;
  out.h = P[1].y - P[0].y;
  out.scale = P[0].scale;
  return true;
}

export function drawBox(ctx, cam, x0, x1, y0, y1, z0, z1, front, side, top) {
  if (z1 <= cam.nearZ + 0.01) return false;
  const zn = Math.max(z0, cam.nearZ + 0.01);
  // 0-3 yakın yüz, 4-7 uzak yüz: sol-alt, sağ-alt, sağ-üst, sol-üst
  project(cam, x0, y0, zn, P[0]);
  project(cam, x1, y0, zn, P[1]);
  project(cam, x1, y1, zn, P[2]);
  project(cam, x0, y1, zn, P[3]);
  project(cam, x0, y0, z1, P[4]);
  project(cam, x1, y0, z1, P[5]);
  project(cam, x1, y1, z1, P[6]);
  project(cam, x0, y1, z1, P[7]);
  if (x0 > 0) quad(ctx, P[0], P[4], P[7], P[3], side);
  if (x1 < 0) quad(ctx, P[1], P[5], P[6], P[2], side);
  if (y1 < cam.height) quad(ctx, P[3], P[2], P[6], P[7], top);
  quad(ctx, P[0], P[1], P[2], P[3], front);
  return true;
}

// Yan yüzde bir yatay bant (ör. pencere sırası). Yalnızca görünen yanda çizilir.
export function drawSideBand(ctx, cam, x0, x1, ya, yb, z0, z1, color) {
  const x = x0 > 0 ? x0 : x1 < 0 ? x1 : null;
  if (x === null || z1 <= cam.nearZ + 0.01) return;
  const zn = Math.max(z0, cam.nearZ + 0.01);
  project(cam, x, ya, zn, P[0]);
  project(cam, x, ya, z1, P[1]);
  project(cam, x, yb, z1, P[2]);
  project(cam, x, yb, zn, P[3]);
  quad(ctx, P[0], P[1], P[2], P[3], color);
}

export function strokeBox(ctx, cam, x0, x1, y0, y1, z0, z1) {
  if (z1 <= cam.nearZ + 0.01) return;
  const zn = Math.max(z0, cam.nearZ + 0.01);
  project(cam, x0, y1, zn, P[0]);
  project(cam, x1, y0, zn, P[1]);
  project(cam, x0, y1, z1, P[2]);
  project(cam, x1, y0, z1, P[3]);
  ctx.strokeRect(P[0].x, P[0].y, P[1].x - P[0].x, P[1].y - P[0].y);
  ctx.strokeRect(P[2].x, P[2].y, P[3].x - P[2].x, P[3].y - P[2].y);
}
