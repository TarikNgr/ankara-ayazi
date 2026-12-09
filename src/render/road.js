import { project } from '../engine/projection.js';

// Döngüde yeni obje üretmemek için modül düzeyinde tekrar kullanılan noktalar.
const a = { x: 0, y: 0, scale: 0 };
const b = { x: 0, y: 0, scale: 0 };
const c = { x: 0, y: 0, scale: 0 };
const d = { x: 0, y: 0, scale: 0 };

function quad(ctx, cam, x0, x1, z0, z1, color) {
  if (!project(cam, x0, 0, z0, a) || !project(cam, x1, 0, z0, b)) return;
  if (!project(cam, x1, 0, z1, c) || !project(cam, x0, 0, z1, d)) return;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.lineTo(c.x, c.y);
  ctx.lineTo(d.x, d.y);
  ctx.closePath();
  ctx.fill();
}

function roadHalfWidth(tuning) {
  return (tuning.laneWidth * tuning.laneCount) / 2;
}

function drawStripes(ctx, cam, playerDist, tuning) {
  const w = tuning.world;
  const period = w.stripeLength + w.stripeGap;
  const cameraDist = playerDist - cam.playerZ;
  const zNear = cam.nearZ + 0.01;
  const far = tuning.camera.drawDistance;
  const half = w.stripeWidth / 2;
  for (let lane = 1; lane < tuning.laneCount; lane++) {
    const x = (lane - tuning.laneCount / 2) * tuning.laneWidth;
    for (let start = Math.floor(cameraDist / period) * period; start - cameraDist < far; start += period) {
      const z0 = Math.max(start - cameraDist, zNear);
      const z1 = start + w.stripeLength - cameraDist;
      if (z1 <= zNear) continue;
      quad(ctx, cam, x - half, x + half, z0, z1, tuning.colors.stripe);
    }
  }
}

export function drawRoad(ctx, cam, playerDist, tuning) {
  const colors = tuning.colors;
  const half = roadHalfWidth(tuning);
  const walk = tuning.world.sidewalkWidth;
  const zNear = cam.nearZ + 0.01;
  const far = tuning.camera.drawDistance;
  quad(ctx, cam, -half - walk, -half, zNear, far, colors.sidewalk);
  quad(ctx, cam, half, half + walk, zNear, far, colors.sidewalk);
  quad(ctx, cam, -half, half, zNear, far, colors.asphalt);
  // Kaldırım kenarının mavimsi gölgesi: karlı bordürü asfalttan ayırır.
  quad(ctx, cam, -half - 0.15, -half, zNear, far, colors.sidewalkShadow);
  quad(ctx, cam, half, half + 0.15, zNear, far, colors.sidewalkShadow);
  drawStripes(ctx, cam, playerDist, tuning);
}

// Sokak lambaları uzaktan yakına çizilir ki yakındakiler uzaktakilerin önünde kalsın.
export function drawLamps(ctx, cam, playerDist, tuning) {
  const w = tuning.world;
  const colors = tuning.colors;
  const cameraDist = playerDist - cam.playerZ;
  const xSide = roadHalfWidth(tuning) + w.sidewalkWidth * 0.6;
  const first = Math.ceil(cameraDist / w.lampSpacing) * w.lampSpacing;
  const lastIndex = Math.floor((cameraDist + tuning.camera.drawDistance) / w.lampSpacing);
  for (let i = lastIndex; i * w.lampSpacing >= first; i--) {
    const z = i * w.lampSpacing - cameraDist;
    for (let side = -1; side <= 1; side += 2) {
      const x = side * xSide;
      if (!project(cam, x, 0, z, a) || !project(cam, x, w.lampHeight, z, b)) continue;
      const s = a.scale;
      ctx.strokeStyle = colors.lampPost;
      ctx.lineWidth = Math.max(1, 0.12 * s);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.fillStyle = colors.lampGlow;
      ctx.beginPath();
      ctx.arc(b.x, b.y, 0.75 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = colors.lamp;
      ctx.beginPath();
      ctx.arc(b.x, b.y, 0.22 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
