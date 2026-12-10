import { project } from '../engine/projection.js';
import { drawBox, drawSideBand } from './box3d.js';
import { flag } from './skyline-kit.js';
import { ROADSIDE } from '../config/roadside.js';
import { ZONES } from '../config/zones.js';
import { facadeAt, propAt, hash01 } from '../game/roadside.js';
import { PROP_DRAWERS } from './roadside-props.js';
import { drawCafeFront } from './roadside-cafe.js';

// Kaldırımın arkasındaki bina sırası / çam sırası ve kaldırım süsleri. Uzaktan yakına çizilir.
const seg = { dist0: 0, dist1: 0, zoneIndex: 0, skip: false, ad: false, height: 0, variant: 0, seed: 0 };
const slot = { type: null, dist: 0, side: 0, zoneIndex: 0 };
const B = { x: 0, y: 0, scale: 0 };
const T = { x: 0, y: 0, scale: 0 };
const C = ROADSIDE.colors;

function roadEdge(tuning) {
  return (tuning.laneWidth * tuning.laneCount) / 2 + tuning.world.sidewalkWidth;
}

// Bina: kutu, zemin katta sıcak vitrin bandı, katlarda pencere bantları, tepede karlı silme.
function facade(ctx, cam, x0, x1, z0, z1, style, detail) {
  const h = seg.height;
  const v = seg.variant % style.fronts.length;
  if (!drawBox(ctx, cam, x0, x1, 0, h, z0, z1, style.fronts[v], style.sides[v], C.cornice)) return;
  const za = z0 + 0.4;
  const zb = z1 - 0.4;
  const fh = ROADSIDE.floorHeight;
  if (style.shop) {
    if (detail) drawSideBand(ctx, cam, x0, x1, 0.4, 2.4, za, zb, C.shopFrame);
    drawSideBand(ctx, cam, x0, x1, 0.55, 2.25, za + 0.15, zb - 0.15, C.shop);
  }
  // Uzakta ve Düşük kalitede yalnızca kütle, vitrin ve silme kalır.
  const near = z0 < ROADSIDE.lodDistance;
  const step = detail ? 1 : 2;
  for (let f = 1; near && (f + 1) * fh <= h + 0.5; f += step) {
    const lit = hash01(seg.seed, f) < style.litShare;
    drawSideBand(ctx, cam, x0, x1, f * fh + 0.9, f * fh + 2.0, za, zb, lit ? C.windowLit : C.window);
  }
  // Dikey ayaçlar bantları tek tek pencerelere/vitrinlere böler (Düşük kalitede çizilmez).
  if (detail && near) {
    const n = ROADSIDE.pierCount;
    const half = ROADSIDE.pierWidth / 2;
    const pier = style.sides[v];
    for (let k = 1; k < n; k++) {
      const zc = za + ((zb - za) * k) / n;
      drawSideBand(ctx, cam, x0, x1, 0.3, h - 0.35, zc - half, zc + half, pier);
    }
  }
  if (detail) drawSideBand(ctx, cam, x0, x1, h - 0.35, h, z0, z1, C.cornice);
  if (style.cafe) {
    const side = x0 > 0 ? 1 : -1;
    drawCafeFront(ctx, cam, side > 0 ? x0 : x1, side, za, zb, seg.seed, seg.variant, detail);
  }
}

// Karlı çam: gövde ve üç kat üçgen, her katın ucunda kar (Düşük kalitede iki kat, karsız).
function pine(ctx, cam, x, z, h, detail) {
  if (!project(cam, x, 0, z, B) || !project(cam, x, h, z, T)) return;
  const s = B.scale;
  const ph = B.y - T.y;
  if (ph < 3) return;
  ctx.fillStyle = C.trunk;
  ctx.fillRect(B.x - 0.12 * s, B.y - ph * 0.18, 0.24 * s, ph * 0.18);
  const tiers = detail ? 3 : 2;
  for (let t = 0; t < tiers; t++) {
    const yBase = B.y - ph * (0.12 + t * 0.25);
    const yTop = B.y - ph * (0.5 + t * 0.25);
    const half = 0.22 * h * s * (1 - t * 0.25);
    ctx.fillStyle = t % 2 ? C.pineDark : C.pine;
    ctx.beginPath();
    ctx.moveTo(B.x, yTop);
    ctx.lineTo(B.x + half, yBase);
    ctx.lineTo(B.x - half, yBase);
    ctx.closePath();
    ctx.fill();
    if (!detail) continue;
    ctx.fillStyle = C.pineSnow;
    ctx.beginPath();
    ctx.moveTo(B.x, yTop);
    ctx.lineTo(B.x + half * 0.35, yTop + (yBase - yTop) * 0.35);
    ctx.lineTo(B.x - half * 0.35, yTop + (yBase - yTop) * 0.35);
    ctx.closePath();
    ctx.fill();
  }
}

function flagPole(ctx, cam, x, z) {
  const f = ROADSIDE.flagPole;
  if (!project(cam, x, 0, z, B) || !project(cam, x, f.height, z, T)) return;
  const s = B.scale;
  ctx.fillStyle = C.flagPole;
  ctx.fillRect(B.x - 0.05 * s, T.y, Math.max(1, 0.1 * s), B.y - T.y);
  flag(ctx, B.x, B.y, B.y - T.y, f.size * s, C.flagRed, C.flagWhite, C.flagPole);
}

function trees(ctx, cam, i, side, edge, cameraDist, style, detail) {
  const len = ROADSIDE.segmentLength;
  const count = detail ? style.perSegment : 1;
  for (let k = count - 1; k >= 0; k--) {
    const z = seg.dist0 + len * (k + hash01(seg.seed, k + 1)) / count - cameraDist;
    const x = side * (edge + ROADSIDE.setback + 1 + hash01(seg.seed, k + 7) * ROADSIDE.treeSpread);
    const h = style.minHeight + hash01(seg.seed, k + 13) * (style.maxHeight - style.minHeight);
    pine(ctx, cam, x, z, h, detail);
  }
  if (style.flagEvery && i % style.flagEvery === 0) flagPole(ctx, cam, side * (edge + ROADSIDE.setback * 0.5), seg.dist0 - cameraDist);
}

function segmentSide(ctx, cam, i, side, edge, cameraDist, far, style, detail) {
  const len = ROADSIDE.segmentLength;
  if (seg.skip) {
    // Bina arasındaki boşluğa (reklam yeri değilse) bir ağaç.
    const g = ROADSIDE.gapTree;
    if (style.kind === 'facade' && !seg.ad && hash01(seg.seed, 3) < g.chance) {
      pine(ctx, cam, side * (edge + g.offset), seg.dist0 + len / 2 - cameraDist, style.gapTreeHeight ?? g.height, detail);
    }
    return;
  }
  if (style.kind === 'trees') {
    trees(ctx, cam, i, side, edge, cameraDist, style, detail);
    return;
  }
  const inner = edge + ROADSIDE.setback;
  const x0 = side > 0 ? inner : -inner - ROADSIDE.depth;
  facade(ctx, cam, x0, x0 + ROADSIDE.depth, seg.dist0 - cameraDist, Math.min(seg.dist1 - cameraDist, far), style, detail);
}

// Kaldırımın arkası: bina ya da ağaç sırası, uzaktan yakına. between(ctx, d0, d1) her bölütten
// sonra çağrılır: reklam dekoru (pano, reklam binası) bölütlerin arasına doğru derinlikte girsin.
// Görüş sınırındaki bölütler fadeDistance boyunca saydamlıkla belirir (birden çıkmasın).
export function drawRoadsideBack(ctx, cam, playerDist, tuning, detail, between) {
  const len = ROADSIDE.segmentLength;
  const cameraDist = playerDist - cam.playerZ;
  const edge = roadEdge(tuning);
  const far = tuning.camera.drawDistance;
  const fadeFrom = far - ROADSIDE.fadeDistance;
  const first = Math.max(0, Math.floor(cameraDist / len));
  const last = Math.floor((cameraDist + far) / len);
  for (let i = last; i >= first; i--) {
    const z0 = i * len - cameraDist;
    ctx.globalAlpha = z0 > fadeFrom ? Math.max(0, (far - z0) / ROADSIDE.fadeDistance) : 1;
    for (let side = -1; side <= 1; side += 2) {
      facadeAt(i, side, tuning, seg);
      segmentSide(ctx, cam, i, side, edge, cameraDist, far, ROADSIDE.styles[ZONES[seg.zoneIndex].roadside.style], detail);
    }
    ctx.globalAlpha = 1;
    between(ctx, i * len, (i + 1) * len);
  }
}

// Kaldırım süsleri (simitçi, kestaneci, çay ocağı, durak...). Lambalardan önce çizilir.
export function drawRoadsideProps(ctx, cam, playerDist, tuning, detail) {
  const cameraDist = playerDist - cam.playerZ;
  const sp = ROADSIDE.propSpacing;
  const first = Math.max(0, Math.floor((cameraDist - ROADSIDE.propOffset) / sp));
  const last = Math.floor((cameraDist + tuning.camera.drawDistance) / sp);
  const half = (tuning.laneWidth * tuning.laneCount) / 2;
  for (let j = last; j >= first; j--) {
    propAt(j, tuning, slot);
    if (!slot.type) continue;
    const z = slot.dist - cameraDist;
    if (z <= cam.nearZ) continue;
    const x = slot.side * (half + tuning.world.sidewalkWidth * ROADSIDE.propSideRatio);
    PROP_DRAWERS[slot.type](ctx, cam, x, z, slot.side, ROADSIDE.props[slot.type], detail);
  }
}
