import { drawBox, drawSideBand, frontRect } from './box3d.js';
import { project } from '../engine/projection.js';
import { busRoute } from '../game/signage.js';
import { BUS_ROUTES } from '../config/lines.js';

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

// Hat tabelası yazısı için fontlar önceden üretilir (karede string birleştirme yok).
const LED_FONTS = [];
for (let px = 0; px <= 48; px++) LED_FONTS.push(`800 ${px}px Nunito, system-ui, sans-serif`);

// Turuncu LED hat tabelası: koyu zemin üstünde hat adı.
function routeSign(ctx, x, y, w, h, text, c) {
  ctx.fillStyle = c.ledBg;
  ctx.fillRect(x, y, w, h);
  const px = Math.min(48, Math.floor(h * 0.75));
  if (px < 5) return;
  ctx.fillStyle = c.led;
  ctx.font = LED_FONTS[px];
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + h / 2, w * 0.92);
}

// Park etmiş otobüsün arkası: arka cam, LED tabela, dikey stop lambaları, plaka, tampon.
function busRear(ctx, R, o, c) {
  routeSign(ctx, R.x + R.w * 0.22, R.y + R.h * 0.05, R.w * 0.56, R.h * 0.1, busRoute(o.serial, BUS_ROUTES), c);
  foggyGlass(ctx, R.x + R.w * 0.1, R.y + R.h * 0.18, R.w * 0.8, R.h * 0.3, c);
  ctx.fillStyle = c.tail;
  ctx.fillRect(R.x + R.w * 0.03, R.y + R.h * 0.55, R.w * 0.07, R.h * 0.3);
  ctx.fillRect(R.x + R.w * 0.9, R.y + R.h * 0.55, R.w * 0.07, R.h * 0.3);
  ctx.fillStyle = c.plate;
  ctx.fillRect(R.x + R.w * 0.38, R.y + R.h * 0.8, R.w * 0.24, R.h * 0.07);
  ctx.fillStyle = c.bumper;
  ctx.fillRect(R.x, R.y + R.h * 0.92, R.w, R.h * 0.08);
}

// Karşıdan gelen otobüsün önü: büyük ön cam, LED tabela, yanan farlar ve yola düşen ışık.
function busFront(ctx, cam, R, o, cx, z0, c) {
  routeSign(ctx, R.x + R.w * 0.15, R.y + R.h * 0.04, R.w * 0.7, R.h * 0.1, busRoute(o.serial, BUS_ROUTES), c);
  foggyGlass(ctx, R.x + R.w * 0.06, R.y + R.h * 0.16, R.w * 0.88, R.h * 0.36, c);
  ctx.fillStyle = c.light;
  const r = R.w * 0.07;
  ctx.beginPath();
  ctx.arc(R.x + R.w * 0.14, R.y + R.h * 0.8, r, 0, TAU);
  ctx.arc(R.x + R.w * 0.86, R.y + R.h * 0.8, r, 0, TAU);
  ctx.fill();
  ctx.fillStyle = c.bumper;
  ctx.fillRect(R.x, R.y + R.h * 0.92, R.w, R.h * 0.08);
  if (project(cam, cx, 0, z0, A)) {
    ctx.fillStyle = 'rgba(255,240,200,0.18)';
    ctx.beginPath();
    ctx.ellipse(A.x, A.y, R.w * 0.7, R.h * 0.12, 0, 0, TAU);
    ctx.fill();
  }
}

export function drawBus(ctx, cam, o, playerDist, time, tuning, c) {
  const z0 = o.dist - playerDist + cam.playerZ;
  const z1 = z0 + o.length;
  const cx = o.lane * tuning.laneWidth;
  const x0 = cx - o.width / 2;
  const x1 = cx + o.width / 2;
  if (!drawBox(ctx, cam, x0, x1, 0, o.height, z0, z1, c.body, c.bodyDark, c.roof)) return;
  // Yan gövde: koyu cam bandı ve arka yarıda beyaz kuşak (park hâlinde arka bize yakın uçtadır).
  drawSideBand(ctx, cam, x0, x1, o.height * 0.48, o.height * 0.86, z0 + 0.6, z1 - 0.4, c.glass);
  const rearNear = o.speed <= 0;
  const wz0 = rearNear ? z0 + 0.4 : z1 - o.length * 0.45;
  const wz1 = rearNear ? z0 + o.length * 0.45 : z1 - 0.4;
  drawSideBand(ctx, cam, x0, x1, o.height * 0.1, o.height * 0.42, wz0, wz1, c.stripe);
  if (z0 <= cam.nearZ || !frontRect(cam, x0, x1, 0, o.height, z0, R)) return;
  if (o.speed > 0) busFront(ctx, cam, R, o, cx, z0, c);
  else busRear(ctx, R, o, c);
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
