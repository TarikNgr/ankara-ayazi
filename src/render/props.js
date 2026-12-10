import { project } from '../engine/projection.js';
import { drawBox, frontRect } from './box3d.js';
import { SIGN_TEXT } from '../config/lines.js';

const TAU = Math.PI * 2;
const A = { x: 0, y: 0, scale: 0 };
const B = { x: 0, y: 0, scale: 0 };
const C = { x: 0, y: 0, scale: 0 };
const D = { x: 0, y: 0, scale: 0 };
const R = { x: 0, y: 0, w: 0, h: 0, scale: 0 };

// Tabela yazısı için font dizeleri önceden üretilir: karede string birleştirme olmasın.
const FONTS = [];
for (let px = 0; px <= 64; px++) FONTS.push(`800 ${px}px system-ui, sans-serif`);

function zOf(o, playerDist, cam) {
  return o.dist - playerDist + cam.playerZ;
}

export function drawRamp(ctx, cam, o, playerDist, time, tuning, c) {
  const z0 = Math.max(zOf(o, playerDist, cam), cam.nearZ + 0.01);
  const z1 = zOf(o, playerDist, cam) + o.length;
  if (z1 <= z0) return;
  const cx = o.lane * tuning.laneWidth;
  const x0 = cx - o.width / 2;
  const x1 = cx + o.width / 2;
  const startY = o.height * (z0 - zOf(o, playerDist, cam)) / o.length;
  // Kameraya bakan yan üçgen: rampanın yerden yükselen bir kütle olduğu okunur.
  const sx = x0 > 0 ? x0 : x1 < 0 ? x1 : null;
  if (sx !== null) {
    project(cam, sx, 0, z0, A);
    project(cam, sx, 0, z1, B);
    project(cam, sx, o.height, z1, C);
    project(cam, sx, startY, z0, D);
    ctx.fillStyle = c.side;
    ctx.beginPath();
    ctx.moveTo(A.x, A.y);
    ctx.lineTo(B.x, B.y);
    ctx.lineTo(C.x, C.y);
    ctx.lineTo(D.x, D.y);
    ctx.closePath();
    ctx.fill();
  }
  project(cam, x0, startY, z0, A);
  project(cam, x1, startY, z0, B);
  project(cam, x1, o.height, z1, C);
  project(cam, x0, o.height, z1, D);
  ctx.fillStyle = c.surface;
  ctx.beginPath();
  ctx.moveTo(A.x, A.y);
  ctx.lineTo(B.x, B.y);
  ctx.lineTo(C.x, C.y);
  ctx.lineTo(D.x, D.y);
  ctx.closePath();
  ctx.fill();
  // Yukarı oklar: rampanın "üstüne koşulur" olduğu ilk bakışta anlaşılsın.
  ctx.strokeStyle = c.arrow;
  ctx.lineWidth = Math.max(1, A.scale * 0.12);
  for (let k = 1; k <= 3; k++) {
    const t = k / 4;
    const z = zOf(o, playerDist, cam) + o.length * t;
    if (z <= cam.nearZ + 0.01) continue;
    project(cam, cx - 0.4, o.height * t, z, A);
    project(cam, cx, o.height * (t + 0.08), z + o.length * 0.08, B);
    project(cam, cx + 0.4, o.height * t, z, C);
    ctx.beginPath();
    ctx.moveTo(A.x, A.y);
    ctx.lineTo(B.x, B.y);
    ctx.lineTo(C.x, C.y);
    ctx.stroke();
  }
}

export function drawSwan(ctx, cam, o, playerDist, time, tuning, c) {
  const z = zOf(o, playerDist, cam) + o.length / 2;
  if (!project(cam, o.lane * tuning.laneWidth, 0, z, A)) return;
  const s = A.scale;
  const bob = Math.sin(time * 3 + o.dist) * 0.03 * s;
  ctx.fillStyle = c.body;
  ctx.beginPath();
  ctx.ellipse(A.x, A.y - 0.35 * s + bob, 0.5 * s, 0.3 * s, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = c.body;
  ctx.lineWidth = 0.12 * s;
  ctx.beginPath();
  ctx.moveTo(A.x + 0.25 * s, A.y - 0.45 * s + bob);
  ctx.quadraticCurveTo(A.x + 0.55 * s, A.y - 0.9 * s + bob, A.x + 0.3 * s, A.y - 0.85 * s + bob);
  ctx.stroke();
  ctx.fillStyle = c.beak;
  ctx.beginPath();
  ctx.moveTo(A.x + 0.28 * s, A.y - 0.88 * s + bob);
  ctx.lineTo(A.x + 0.12 * s, A.y - 0.84 * s + bob);
  ctx.lineTo(A.x + 0.28 * s, A.y - 0.8 * s + bob);
  ctx.fill();
  ctx.fillStyle = c.scarf;
  ctx.fillRect(A.x + 0.2 * s, A.y - 0.62 * s + bob, 0.22 * s, 0.08 * s);
  ctx.fillStyle = c.eye;
  ctx.beginPath();
  ctx.arc(A.x + 0.33 * s, A.y - 0.9 * s + bob, 0.03 * s, 0, TAU);
  ctx.fill();
}

function stripes(ctx, x, y, w, h, c) {
  const n = 6;
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = i % 2 === 0 ? c.red : c.white;
    ctx.fillRect(x + (w * i) / n, y, w / n + 0.5, h);
  }
}

// Trafik konisi: turuncu üçgen ve beyaz bant.
function cone(ctx, cam, x, z, c) {
  if (!project(cam, x, 0, z, B) || !project(cam, x, 0.7, z, C)) return;
  const w = 0.22 * B.scale;
  ctx.fillStyle = c.cone;
  ctx.beginPath();
  ctx.moveTo(C.x, C.y);
  ctx.lineTo(B.x + w, B.y);
  ctx.lineTo(B.x - w, B.y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = c.coneBand;
  const by = B.y + (C.y - B.y) * 0.55;
  ctx.fillRect(B.x - w * 0.5, by, w, (B.y - C.y) * 0.1);
}

// Yanıp sönen sarı uyarı lambası (yanıkken etrafında hale).
function warnLamp(ctx, cam, x, y, z, time, phase, c) {
  if ((time * 1.6 + phase) % 1 > 0.55 || !project(cam, x, y, z, D)) return;
  ctx.fillStyle = c.lampGlow;
  ctx.beginPath();
  ctx.arc(D.x, D.y, 0.32 * D.scale, 0, TAU);
  ctx.fill();
  ctx.fillStyle = c.lamp;
  ctx.beginPath();
  ctx.arc(D.x, D.y, 0.1 * D.scale, 0, TAU);
  ctx.fill();
}

export function drawBarrierLow(ctx, cam, o, playerDist, time, tuning, c) {
  const z0 = zOf(o, playerDist, cam);
  const cx = o.lane * tuning.laneWidth;
  const x0 = cx - o.width / 2;
  const x1 = cx + o.width / 2;
  drawBox(ctx, cam, x0 + 0.1, x0 + 0.25, 0, o.height, z0, z0 + o.length, c.leg, c.leg, c.leg);
  drawBox(ctx, cam, x1 - 0.25, x1 - 0.1, 0, o.height, z0, z0 + o.length, c.leg, c.leg, c.leg);
  cone(ctx, cam, x0 - 0.05, z0 + 0.3, c);
  cone(ctx, cam, x1 + 0.05, z0 + 0.3, c);
  if (!frontRect(cam, x0, x1, o.height * 0.55, o.height, z0, R)) return;
  stripes(ctx, R.x, R.y, R.w, R.h, c);
  warnLamp(ctx, cam, x0 + 0.25, o.height + 0.12, z0, time, 0, c);
}

export function drawBarrierHigh(ctx, cam, o, playerDist, time, tuning, c) {
  const z0 = zOf(o, playerDist, cam);
  const cx = o.lane * tuning.laneWidth;
  const x0 = cx - o.width / 2;
  const x1 = cx + o.width / 2;
  drawBox(ctx, cam, x0, x0 + 0.12, 0, o.height, z0, z0 + 0.12, c.post, c.post, c.post);
  drawBox(ctx, cam, x1 - 0.12, x1, 0, o.height, z0, z0 + 0.12, c.post, c.post, c.post);
  if (!frontRect(cam, x0, x1, o.bottom, o.height, z0, R)) return;
  stripes(ctx, R.x, R.y + R.h * 0.75, R.w, R.h * 0.25, c);
  ctx.fillStyle = c.sign;
  ctx.fillRect(R.x, R.y, R.w, R.h * 0.75);
  const px = Math.min(64, Math.floor(R.h * 0.22));
  if (px < 6) return;
  ctx.fillStyle = c.text;
  ctx.font = FONTS[px];
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(SIGN_TEXT[o.typeId] ?? '', R.x + R.w / 2, R.y + R.h * 0.38, R.w * 0.9);
  warnLamp(ctx, cam, x0 + 0.1, o.height + 0.12, z0, time, 0, c);
  warnLamp(ctx, cam, x1 - 0.1, o.height + 0.12, z0, time, 0.5, c);
}

// Deterministik çeşitlilik: aynı engel her karede aynı kişileri göstersin (rastgelelik karede yok).
function pick(list, n) {
  return list[n % list.length];
}

// Tek kişi: bacaklar, mont, atkı, baş, bere ya da saç; bazılarında çanta. A ayak noktası, s ölçek.
function person(ctx, x, y, s, n, sway, c) {
  const h = 1.55 + (n % 5) * 0.07;
  const half = 0.27 + (n % 3) * 0.03;
  ctx.fillStyle = c.legs;
  ctx.fillRect(x - 0.17 * s, y - 0.8 * s, 0.13 * s, 0.8 * s);
  ctx.fillRect(x + 0.04 * s, y - 0.8 * s, 0.13 * s, 0.8 * s);
  const bx = x + sway;
  const coatTop = y - (h - 0.3) * s;
  ctx.fillStyle = pick(c.coats, n);
  ctx.fillRect(bx - half * s, coatTop, half * 2 * s, (h - 0.3 - 0.65) * s);
  ctx.beginPath();
  ctx.arc(bx, coatTop + 0.08 * s, half * s, Math.PI, 0);
  ctx.fill();
  if (n % 4 === 1) {
    ctx.fillStyle = c.bag;
    ctx.fillRect(bx + half * s, y - 1.05 * s, 0.16 * s, 0.3 * s);
  }
  ctx.fillStyle = pick(c.scarves, n * 3 + 1);
  ctx.fillRect(bx - half * 0.8 * s, coatTop - 0.04 * s, half * 1.6 * s, 0.11 * s);
  const headY = y - (h - 0.12) * s;
  ctx.fillStyle = pick(c.skins, n * 5 + 2);
  ctx.beginPath();
  ctx.arc(bx, headY, 0.15 * s, 0, TAU);
  ctx.fill();
  ctx.fillStyle = n % 3 === 0 ? pick(c.hair, n) : pick(c.hats, n);
  ctx.beginPath();
  ctx.arc(bx, headY - 0.03 * s, 0.16 * s, Math.PI, 0);
  ctx.fill();
}

// Dolmuş kalabalığı: şeridi kaplayan kışlık insanlar, uzaktan yakına çizilir.
export function drawCrowd(ctx, cam, o, playerDist, time, tuning, c) {
  const base = zOf(o, playerDist, cam);
  const cx = o.lane * tuning.laneWidth;
  for (let j = 5; j >= 0; j--) {
    const z = base + (o.length * j) / 6;
    const x = cx + ((j % 3) - 1) * 0.55;
    if (!project(cam, x, 0, z, A)) continue;
    const s = A.scale;
    person(ctx, A.x, A.y, s, o.serial * 7 + j * 3, Math.sin(time * 2 + j) * 0.04 * s, c);
  }
}

// Ayaz rüzgârı: yolu kaplayan, yana savrulan kısa beyaz kar çizgileri.
export function drawFrost(ctx, cam, o, playerDist, time, tuning, c) {
  const base = zOf(o, playerDist, cam);
  const half = (tuning.laneWidth * tuning.laneCount) / 2;
  ctx.strokeStyle = c.streak;
  ctx.lineCap = 'round';
  for (let k = 0; k < 28; k++) {
    const z = base + ((k * 7.31) % o.length);
    if (z <= cam.nearZ + 0.5) continue;
    const x = -half + ((k * 3.7 + time * 6) % (half * 2));
    const y = 0.3 + ((k * 0.37) % 1.4);
    if (!project(cam, x, y, z, A) || !project(cam, x + 0.9, y - 0.08, z, B)) continue;
    ctx.lineWidth = Math.max(1, A.scale * 0.05);
    ctx.beginPath();
    ctx.moveTo(A.x, A.y);
    ctx.lineTo(B.x, B.y);
    ctx.stroke();
  }
}
