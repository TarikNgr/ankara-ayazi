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

// Masa (tek blok: ayak + tabla gibi okunur) ve iki yanında sandalye.
function table(ctx, cam, x, z) {
  const t = K.tableSize / 2;
  const c = K.chairSize / 2;
  const g = K.chairGap;
  drawBox(ctx, cam, x - c, x + c, 0, K.chairHeight, z + t + g, z + t + g + K.chairSize, C.chair, C.chair, C.chair);
  drawBox(ctx, cam, x - t, x + t, K.tableHeight * 0.6, K.tableHeight, z - t, z + t, C.table, C.table, C.table);
  drawBox(ctx, cam, x - c, x + c, 0, K.chairHeight, z - t - g - K.chairSize, z - t - g, C.chair, C.chair, C.chair);
}

// Mantar ısıtıcı: ince direk, tepede kızaran başlık ve çevresine sıcak ışık halesi.
function heater(ctx, cam, x, z) {
  const w = K.pole;
  drawBox(ctx, cam, x - w, x + w, 0, K.heaterHeight, z - w, z + w, C.heater, C.heater, C.heater);
  if (!project(cam, x, K.heaterHeight, z, P)) return;
  ctx.fillStyle = C.heaterGlow;
  ctx.beginPath();
  ctx.arc(P.x, P.y, K.heaterGlow * P.scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C.heaterHead;
  const r = K.heaterHead * P.scale;
  ctx.fillRect(P.x - r, P.y - r * 0.3, r * 2, r * 0.6);
}

function sign(ctx, cam, faceX, side, z, seed) {
  const xa = faceX - side * K.signWidth;
  const x0 = Math.min(faceX, xa);
  const x1 = Math.max(faceX, xa);
  const y0 = K.signBottom;
  const y1 = y0 + K.signHeight;
  const bg = C.signs[seed % C.signs.length];
  drawBox(ctx, cam, x0, x1, y0, y1, z, z + K.signDepth, C.signFrame, C.signFrame, C.signFrame);
  const i = K.signInset;
  if (z <= cam.nearZ || !frontRect(cam, x0 + i, x1 - i, y0 + i, y1 - i, z, R)) return;
  ctx.fillStyle = bg;
  ctx.fillRect(R.x, R.y, R.w, R.h);
  const px = Math.min(FONTS.length - 1, Math.floor(R.h * K.signTextRatio));
  if (px < 6) return;
  ctx.fillStyle = C.signText;
  ctx.font = FONTS[px];
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(CAFE_NAMES[seed % CAFE_NAMES.length], R.x + R.w / 2, R.y + R.h / 2, R.w * 0.9);
}

// faceX: binanın yola bakan yüzü; side: +1 sağ, −1 sol. za..zb: bölütün cephe aralığı.
// Maliyet mesafeyle kademelenir: uzakta hiçbir şey, orta mesafede yalnızca tente, yakında
// (terraceDistance) masa, ısıtıcı ve tabela. Düşük kalitede yalnızca yakındaki tente.
export function drawCafeFront(ctx, cam, faceX, side, za, zb, seed, variant, detail) {
  const near = za < K.terraceDistance;
  if (za > K.awningDistance || (!detail && !near)) return;
  const inX = faceX - side * K.awningDepth;
  const ax0 = Math.min(faceX, inX);
  const ax1 = Math.max(faceX, inX);
  if (detail && near) {
    for (let k = K.tables - 1; k >= 0; k--) {
      table(ctx, cam, faceX - side * K.terraceOffset, za + ((zb - za) * (k + 0.5)) / K.tables);
    }
  }
  const awning = C.awnings[variant % C.awnings.length];
  const top = K.awningBottom + K.awningHeight;
  drawBox(ctx, cam, ax0, ax1, top - K.valance, top, za, zb, awning, awning, near && detail ? C.awningEdge : awning);
  if (detail && near) heater(ctx, cam, faceX - side * (K.awningDepth + K.heaterOffset), (za + zb) / 2);
  if (detail && near) sign(ctx, cam, faceX, side, za + K.signZ, seed);
}
