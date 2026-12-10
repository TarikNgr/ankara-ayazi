import { project } from '../engine/projection.js';
import { drawBox, frontRect } from './box3d.js';

// Kaldırım süsleri: Ankara kış akşamının sokak hâlleri. Yalnızca dekor; yazı ve logo yok.
// Her çizici (ctx, cam, x, z, side, def, detail) alır: x,z süsün yol kenarına bakan ön-orta noktası.
const R = { x: 0, y: 0, w: 0, h: 0, scale: 0 };
const P = { x: 0, y: 0, scale: 0 };
const TAU = Math.PI * 2;

// Ekranda birkaç pikselden küçükse ayrıntı çizmenin anlamı yok.
function tiny(cam, z, size) {
  return (cam.focal / z) * size < 3;
}

function wheel(ctx, cam, x, z, r, color) {
  if (!project(cam, x, r, z, P)) return;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(P.x, P.y, r * P.scale, 0, TAU);
  ctx.fill();
}

// Simitçi arabası: kırmızı gövde, üstünde camlı dolap ve içinde simitler.
function simitci(ctx, cam, x, z, side, def, detail) {
  if (tiny(cam, z, def.width)) return;
  const c = def.colors;
  const hw = def.width / 2;
  wheel(ctx, cam, x - hw * 0.55, z + 0.1, 0.2, c.wheel);
  wheel(ctx, cam, x + hw * 0.55, z + 0.1, 0.2, c.wheel);
  drawBox(ctx, cam, x - hw, x + hw, 0.35, 0.95, z, z + def.depth, c.cart, c.cartDark, c.cartDark);
  drawBox(ctx, cam, x - hw * 0.9, x + hw * 0.9, 0.95, def.height, z + 0.05, z + def.depth - 0.05, c.glass, c.glass, c.glass);
  if (!detail || !frontRect(cam, x - hw * 0.9, x + hw * 0.9, 0.95, def.height, z + 0.05, R)) return;
  ctx.strokeStyle = c.simit;
  ctx.lineWidth = Math.max(1, R.w * 0.05);
  ctx.beginPath();
  for (let k = 0; k < 3; k++) {
    for (let row = 0; row < 2; row++) {
      const cx = R.x + R.w * (0.2 + k * 0.3);
      const cy = R.y + R.h * (0.35 + row * 0.35);
      ctx.moveTo(cx + R.w * 0.1, cy);
      ctx.arc(cx, cy, R.w * 0.1, 0, TAU);
    }
  }
  ctx.stroke();
}

// Kestaneci: koyu araba, üstte ızgara ve kızaran közler, yükselen duman.
function kestaneci(ctx, cam, x, z, side, def, detail) {
  if (tiny(cam, z, def.width)) return;
  const c = def.colors;
  const hw = def.width / 2;
  wheel(ctx, cam, x, z + 0.1, 0.22, c.wheel);
  drawBox(ctx, cam, x - hw, x + hw, 0.3, def.height - 0.12, z, z + def.depth, c.cart, c.cartDark, c.cartDark);
  drawBox(ctx, cam, x - hw * 0.95, x + hw * 0.95, def.height - 0.12, def.height, z, z + def.depth, c.grill, c.grill, c.grill);
  if (frontRect(cam, x - hw * 0.9, x + hw * 0.9, def.height - 0.1, def.height, z, R)) {
    for (let k = 0; k < 5; k++) {
      ctx.fillStyle = k % 2 ? c.chestnut : c.coal;
      ctx.fillRect(R.x + R.w * (0.06 + k * 0.19), R.y - R.h * 0.4, R.w * 0.12, R.h * 1.1);
    }
  }
  if (!detail || !project(cam, x, def.height + 0.5, z + def.depth / 2, P)) return;
  ctx.fillStyle = c.smoke;
  ctx.beginPath();
  ctx.arc(P.x, P.y, 0.22 * P.scale, 0, TAU);
  ctx.arc(P.x + 0.12 * P.scale, P.y - 0.4 * P.scale, 0.28 * P.scale, 0, TAU);
  ctx.fill();
}

// Çay ocağı / büfe: krem kulübe, çizgili tente, sıcak ışıklı pencere ve tezgâhta çay bardakları.
function cayOcagi(ctx, cam, x, z, side, def, detail) {
  if (tiny(cam, z, def.width)) return;
  const c = def.colors;
  const hw = def.width / 2;
  if (!drawBox(ctx, cam, x - hw, x + hw, 0, def.height, z, z + def.depth, c.wall, c.wallSide, c.roof)) return;
  if (z <= cam.nearZ) return;
  if (frontRect(cam, x - hw * 0.8, x + hw * 0.8, 0.9, 1.9, z, R)) {
    ctx.fillStyle = c.window;
    ctx.fillRect(R.x, R.y, R.w, R.h);
    if (detail) {
      ctx.fillStyle = c.glass;
      for (let k = 0; k < 3; k++) ctx.fillRect(R.x + R.w * (0.2 + k * 0.25), R.y + R.h * 0.7, R.w * 0.07, R.h * 0.2);
    }
  }
  drawBox(ctx, cam, x - hw - 0.1, x + hw + 0.1, 2.0, 2.25, z - 0.5, z, c.awningA, c.awningA, c.awningA);
  if (!detail || !frontRect(cam, x - hw - 0.1, x + hw + 0.1, 2.0, 2.25, z - 0.5, R)) return;
  ctx.fillStyle = c.awningB;
  for (let k = 1; k < 8; k += 2) ctx.fillRect(R.x + (R.w * k) / 8, R.y, R.w / 8, R.h);
}

// Otobüs durağı: iki direk, karlı çatı, arkada cam pano ve bank; yol tarafında mavi durak tabelası.
function durak(ctx, cam, x, z, side, def, detail) {
  if (tiny(cam, z, def.width)) return;
  const c = def.colors;
  const outer = x + side * def.width * 0.5;
  const inner = x - side * def.width * 0.5;
  const xa = Math.min(outer, inner);
  const xb = Math.max(outer, inner);
  const back = side > 0 ? xb - 0.06 : xa;
  drawBox(ctx, cam, back, back + 0.06, 0.15, def.height - 0.1, z, z + def.depth, c.glass, c.glass, c.glass);
  drawBox(ctx, cam, xa, xb, 0.45, 0.52, z + 0.4, z + def.depth - 0.4, c.bench, c.bench, c.bench);
  for (let k = 0; k < 2; k++) {
    const zz = z + k * (def.depth - 0.08);
    drawBox(ctx, cam, xa, xa + 0.08, 0, def.height, zz, zz + 0.08, c.frame, c.frame, c.frame);
    drawBox(ctx, cam, xb - 0.08, xb, 0, def.height, zz, zz + 0.08, c.frame, c.frame, c.frame);
  }
  drawBox(ctx, cam, xa - 0.1, xb + 0.1, def.height - 0.1, def.height + 0.05, z - 0.1, z + def.depth + 0.1, c.frame, c.frame, c.roof);
  const sx = inner - side * 0.3;
  drawBox(ctx, cam, sx - 0.04, sx + 0.04, 0, 2.6, z - 0.6, z - 0.52, c.frame, c.frame, c.frame);
  drawBox(ctx, cam, sx - 0.3, sx + 0.3, 2.1, 2.7, z - 0.64, z - 0.6, c.sign, c.sign, c.sign);
  if (!detail || !frontRect(cam, sx - 0.3, sx + 0.3, 2.1, 2.7, z - 0.64, R)) return;
  // Genel otobüs simgesi (kurum logosu değil): gövde ve iki tekerlek.
  ctx.fillStyle = c.signText;
  ctx.fillRect(R.x + R.w * 0.2, R.y + R.h * 0.25, R.w * 0.6, R.h * 0.35);
  ctx.beginPath();
  ctx.arc(R.x + R.w * 0.32, R.y + R.h * 0.68, R.w * 0.07, 0, TAU);
  ctx.arc(R.x + R.w * 0.68, R.y + R.h * 0.68, R.w * 0.07, 0, TAU);
  ctx.fill();
}

function ball(ctx, x, y, r, c) {
  ctx.fillStyle = c.shade;
  ctx.beginPath();
  ctx.arc(x + r * 0.12, y + r * 0.08, r, 0, TAU);
  ctx.fill();
  ctx.fillStyle = c.snow;
  ctx.beginPath();
  ctx.arc(x - r * 0.06, y, r * 0.94, 0, TAU);
  ctx.fill();
}

// Kardan adam: üç kar topu, atkı, bere, havuç burun (yola doğru bakar).
function kardanAdam(ctx, cam, x, z, side, def, detail) {
  if (tiny(cam, z, def.width) || !project(cam, x, 0, z, P)) return;
  const c = def.colors;
  const s = P.scale;
  const bx = P.x;
  const by = P.y;
  ball(ctx, bx, by - 0.4 * s, 0.42 * s, c);
  ball(ctx, bx, by - 1.0 * s, 0.3 * s, c);
  ball(ctx, bx, by - 1.42 * s, 0.22 * s, c);
  ctx.fillStyle = c.scarf;
  ctx.fillRect(bx - 0.24 * s, by - 1.24 * s, 0.48 * s, 0.08 * s);
  ctx.fillRect(bx + side * 0.1 * s, by - 1.2 * s, 0.08 * s, 0.25 * s);
  ctx.fillStyle = c.hat;
  ctx.fillRect(bx - 0.2 * s, by - 1.66 * s, 0.4 * s, 0.06 * s);
  ctx.fillRect(bx - 0.13 * s, by - 1.9 * s, 0.26 * s, 0.25 * s);
  if (!detail) return;
  ctx.fillStyle = c.carrot;
  ctx.beginPath();
  ctx.moveTo(bx - side * 0.05 * s, by - 1.45 * s);
  ctx.lineTo(bx - side * 0.3 * s, by - 1.42 * s);
  ctx.lineTo(bx - side * 0.05 * s, by - 1.38 * s);
  ctx.fill();
  ctx.fillStyle = c.eye;
  ctx.fillRect(bx - 0.1 * s, by - 1.52 * s, 0.05 * s, 0.05 * s);
  ctx.fillRect(bx + 0.05 * s, by - 1.52 * s, 0.05 * s, 0.05 * s);
}

// Karlı bank: yola paralel oturak, arkalık ve oturağın üstünde kar.
function bank(ctx, cam, x, z, side, def) {
  if (tiny(cam, z, def.width)) return;
  const c = def.colors;
  const hd = def.depth / 2;
  const back = x + side * hd;
  drawBox(ctx, cam, x - hd, x + hd, 0, 0.42, z + 0.1, z + 0.2, c.leg, c.leg, c.leg);
  drawBox(ctx, cam, x - hd, x + hd, 0, 0.42, z + def.width - 0.2, z + def.width - 0.1, c.leg, c.leg, c.leg);
  drawBox(ctx, cam, x - hd, x + hd, 0.42, 0.5, z, z + def.width, c.wood, c.woodDark, c.wood);
  drawBox(ctx, cam, x - hd, x + hd, 0.5, 0.56, z, z + def.width, c.snow, c.snow, c.snow);
  drawBox(ctx, cam, Math.min(back, back - side * 0.08), Math.max(back, back - side * 0.08), 0.56, def.height, z, z + def.width, c.wood, c.woodDark, c.snow);
}

// Kar yığını: yere oturan basık tümsek.
function karYigini(ctx, cam, x, z, side, def) {
  if (tiny(cam, z, def.width) || !project(cam, x, 0, z + def.depth / 2, P)) return;
  const c = def.colors;
  const rx = (def.width / 2) * P.scale;
  const ry = def.height * P.scale;
  ctx.fillStyle = c.shade;
  ctx.beginPath();
  ctx.ellipse(P.x + rx * 0.08, P.y, rx, ry, 0, Math.PI, TAU);
  ctx.fill();
  ctx.fillStyle = c.snow;
  ctx.beginPath();
  ctx.ellipse(P.x - rx * 0.06, P.y, rx * 0.9, ry * 0.92, 0, Math.PI, TAU);
  ctx.fill();
}

export const PROP_DRAWERS = { simitci, kestaneci, cayOcagi, durak, kardanAdam, bank, karYigini };
