import { project } from '../engine/projection.js';
import { drawBox, frontRect } from './box3d.js';
import { ROADSIDE } from '../config/roadside.js';
import { CAFE_NAMES } from '../config/lines.js';

// Tunalı kafe katı: binadan yola uzanan tente, önünde masalı teras ve mantar ısıtıcı, tentenin
// üstünde kaldırıma dik (kameraya bakan) tabela. Yazı yalnızca kameraya bakan yüzde çizilir.
const K = ROADSIDE.cafe;
const C = K.colors;
const R = { x: 0, y: 0, w: 0, h: 0, scale: 0 };
const P = { x: 0, y: 0, scale: 0 };
const FONTS = [];
for (let px = 0; px <= 40; px++) FONTS.push(`800 ${px}px Nunito, system-ui, sans-serif`);

function table(ctx, cam, x, z) {
  const t = K.tableSize / 2;
  const c = K.chairSize / 2;
  drawBox(ctx, cam, x - c, x + c, 0, K.chairHeight, z + t + 0.1, z + t + 0.1 + K.chairSize, C.chair, C.chair, C.chair);
  drawBox(ctx, cam, x - 0.04, x + 0.04, 0, K.tableHeight, z - 0.04, z + 0.04, C.table, C.table, C.table);
  drawBox(ctx, cam, x - t, x + t, K.tableHeight - 0.05, K.tableHeight, z - t, z + t, C.table, C.table, C.table);
  drawBox(ctx, cam, x - c, x + c, 0, K.chairHeight, z - t - 0.1 - K.chairSize, z - t - 0.1, C.chair, C.chair, C.chair);
}

// Mantar ısıtıcı: ince direk, tepede kızaran başlık ve çevresine sıcak ışık halesi.
function heater(ctx, cam, x, z) {
  drawBox(ctx, cam, x - 0.04, x + 0.04, 0, K.heaterHeight, z - 0.04, z + 0.04, C.heater, C.heater, C.heater);
  if (!project(cam, x, K.heaterHeight, z, P)) return;
  ctx.fillStyle = C.heaterGlow;
  ctx.beginPath();
  ctx.arc(P.x, P.y, K.heaterGlow * P.scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C.heaterHead;
  ctx.fillRect(P.x - 0.22 * P.scale, P.y - 0.06 * P.scale, 0.44 * P.scale, 0.12 * P.scale);
}

function sign(ctx, cam, faceX, side, z, seed, detail) {
  const xa = faceX - side * K.signWidth;
  const x0 = Math.min(faceX, xa);
  const x1 = Math.max(faceX, xa);
  const y0 = K.signBottom;
  const y1 = y0 + K.signHeight;
  const bg = C.signs[seed % C.signs.length];
  drawBox(ctx, cam, x0, x1, y0, y1, z, z + K.signDepth, C.signFrame, C.signFrame, C.signFrame);
  if (z <= cam.nearZ || !frontRect(cam, x0 + 0.05, x1 - 0.05, y0 + 0.05, y1 - 0.05, z, R)) return;
  ctx.fillStyle = bg;
  ctx.fillRect(R.x, R.y, R.w, R.h);
  const px = Math.min(40, Math.floor(R.h * 0.55));
  if (!detail || px < 6) return;
  ctx.fillStyle = C.signText;
  ctx.font = FONTS[px];
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(CAFE_NAMES[seed % CAFE_NAMES.length], R.x + R.w / 2, R.y + R.h / 2, R.w * 0.9);
}

// faceX: binanın yola bakan yüzü; side: +1 sağ, −1 sol. za..zb: bölütün cephe aralığı.
// near: ayrıntı mesafesi içinde mi (uzakta yalnızca tente kalır).
export function drawCafeFront(ctx, cam, faceX, side, za, zb, seed, variant, detail, near) {
  const inX = faceX - side * K.awningDepth;
  const ax0 = Math.min(faceX, inX);
  const ax1 = Math.max(faceX, inX);
  const show = detail && near;
  if (show) {
    for (let k = K.tables - 1; k >= 0; k--) {
      table(ctx, cam, faceX - side * K.terraceOffset, za + ((zb - za) * (k + 0.5)) / K.tables);
    }
  }
  const awning = C.awnings[variant % C.awnings.length];
  const top = K.awningBottom + K.awningHeight;
  drawBox(ctx, cam, ax0, ax1, top - K.valance, top, za, zb, awning, awning, awning);
  drawBox(ctx, cam, ax0, ax1, top - 0.04, top, za, zb, C.awningEdge, C.awningEdge, awning);
  if (show) heater(ctx, cam, faceX - side * (K.awningDepth + 0.5), (za + zb) / 2);
  if (near) sign(ctx, cam, faceX, side, za + 0.3, seed, detail);
}
