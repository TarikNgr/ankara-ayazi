import { drawBox, frontRect } from './box3d.js';
import { project } from '../engine/projection.js';
import { drawAdFace } from './ad-face.js';
import { slotRange, slotDist, signSide } from '../game/ad-slots.js';
import { zoneIndexAt } from '../game/zones.js';

// Yol kenarı reklam dekoru: tabela, dev pano, dükkân binası. Engel değildir; çarpışma yok.
// Anıtkabir bölgesinde (calm) hiçbiri, varsayılan metin dahil, çizilmez.
const R = { x: 0, y: 0, w: 0, h: 0, scale: 0 };
const range = { first: 0, last: 0 };
const P0 = { x: 0, y: 0, scale: 0 };
const P1 = { x: 0, y: 0, scale: 0 };

function roadEdge(tuning) {
  return (tuning.laneWidth * tuning.laneCount) / 2 + tuning.world.sidewalkWidth;
}

function face(ctx, cam, x0, x1, y0, y1, z, ad, ads, tuning) {
  if (z <= cam.nearZ || !frontRect(cam, x0, x1, y0, y1, z, R)) return;
  drawAdFace(ctx, R.x, R.y, R.w, R.h, ad, ads, tuning);
}

function drawSign(ctx, cam, i, z, ad, ads, tuning) {
  const s = tuning.ads.sign;
  const c = tuning.colors;
  const cx = signSide(i) * (roadEdge(tuning) - tuning.world.sidewalkWidth * (1 - s.sideOffset));
  const top = s.bottom + s.height;
  drawBox(ctx, cam, cx - 0.06, cx + 0.06, 0, top, z + 0.1, z + 0.22, c.lampPost, c.lampPost, c.lampPost);
  drawBox(ctx, cam, cx - s.width / 2, cx + s.width / 2, s.bottom, top, z, z + 0.1, c.adFrame, c.adFrame, c.adFrame);
  face(ctx, cam, cx - s.width / 2 + 0.06, cx + s.width / 2 - 0.06, s.bottom + 0.06, top - 0.06, z, ad, ads, tuning);
}

// Spot lambası: panonun üstünden öne uzanan kol ve ucunda parlak kafa.
function lamp(ctx, cam, x, yTop, z, arm, c) {
  if (!project(cam, x, yTop, z, P0) || !project(cam, x, yTop + arm * 0.6, z - arm, P1)) return;
  ctx.strokeStyle = c.lampPost;
  ctx.lineWidth = Math.max(1, P0.scale * 0.06);
  ctx.beginPath();
  ctx.moveTo(P0.x, P0.y);
  ctx.lineTo(P1.x, P1.y);
  ctx.stroke();
  ctx.fillStyle = c.adLamp;
  ctx.beginPath();
  ctx.arc(P1.x, P1.y, Math.max(1, P1.scale * 0.14), 0, Math.PI * 2);
  ctx.fill();
}

// Ayaktaki merdiven: yalnızca yakındayken (ayak ekranda yeterince genişse) çizilir.
function ladder(ctx, cam, x, y0, y1, z, c) {
  if (!project(cam, x, y0, z, P0) || !project(cam, x, y1, z, P1) || P0.scale * 0.25 < 4) return;
  const half = P0.scale * 0.12;
  ctx.strokeStyle = c.lampPost;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(P0.x - half, P0.y);
  ctx.lineTo(P1.x - half, P1.y);
  ctx.moveTo(P0.x + half, P0.y);
  ctx.lineTo(P1.x + half, P1.y);
  const steps = 10;
  for (let k = 1; k < steps; k++) {
    const y = P0.y + ((P1.y - P0.y) * k) / steps;
    ctx.moveTo(P0.x - half, y);
    ctx.lineTo(P0.x + half, y);
  }
  ctx.stroke();
}

function drawBillboard(ctx, cam, i, z, ad, ads, tuning) {
  const b = tuning.ads.billboard;
  const c = tuning.colors;
  const cx = signSide(i) * (roadEdge(tuning) + b.gap + b.width / 2);
  const top = b.bottom + b.height;
  const half = b.width / 2;
  const pw = b.poleWidth / 2;
  drawBox(ctx, cam, cx - pw, cx + pw, 0, b.bottom, z + 0.3, z + 0.3 + b.poleWidth, c.adPole, c.adPlatform, c.adPole);
  ladder(ctx, cam, cx, 0.3, b.bottom - 0.2, z + 0.28, c);
  drawBox(ctx, cam, cx - half - 0.2, cx + half + 0.2, b.bottom - 0.25, b.bottom, z - b.platformDepth, z + 0.3, c.adPlatform, c.adPlatform, c.adPole);
  drawBox(ctx, cam, cx - half, cx + half, b.bottom, top, z, z + 0.25, c.adFrame, c.adFrame, c.adFrame);
  if (z <= cam.nearZ || !frontRect(cam, cx - half + 0.15, cx + half - 0.15, b.bottom + 0.15, top - 0.15, z, R)) return;
  drawAdFace(ctx, R.x, R.y, R.w, R.h, ad, ads, tuning);
  // Spotların panoya vuran sıcak ışığı: üst yarıda yarı saydam bant (gradient yok).
  ctx.fillStyle = c.adLampWash;
  ctx.fillRect(R.x, R.y, R.w, R.h * 0.45);
  for (let k = 0; k < b.lampCount; k++) {
    lamp(ctx, cam, cx - half + (b.width * (k + 0.5)) / b.lampCount, top, z, b.lampArm, c);
  }
}

// Alçak dükkân binası: krem cephe, mavimsi gölge, karlı çatı, sıcak vitrin; cephede afiş şeridi.
function drawBuilding(ctx, cam, i, z, ad, ads, tuning, detail) {
  const b = tuning.ads.building;
  const c = tuning.colors;
  const side = -signSide(i);
  const inner = roadEdge(tuning) + b.gap;
  const x0 = side > 0 ? inner : -inner - b.width;
  const x1 = x0 + b.width;
  if (!drawBox(ctx, cam, x0, x1, 0, b.height, z, z + b.depth, c.adBuildingFront, c.adBuildingSide, c.adBuildingRoof)) return;
  if (z <= cam.nearZ) return;
  if (detail && frontRect(cam, x0 + 0.5, x1 - 0.5, 0.2, b.bannerBottom - 0.3, z, R)) {
    ctx.fillStyle = c.adShopWindow;
    ctx.fillRect(R.x, R.y, R.w, R.h);
  }
  face(ctx, cam, x0 + 0.3, x1 - 0.3, b.bannerBottom, b.bannerTop, z, ad, ads, tuning);
}

function drawKind(ctx, cam, game, ads, tuning, kind, detail, fromDist, toDist) {
  const cameraDist = game.distance - cam.playerZ;
  if (toDist < fromDist) return;
  slotRange(kind, fromDist, toDist, tuning, range);
  // Uzaktan yakına: yakındaki slot uzaktakinin önünde kalsın.
  for (let i = range.last; i >= range.first; i--) {
    const d = slotDist(kind, i, tuning);
    const zone = zoneIndexAt(d, tuning);
    if (ads.book.isCalm(zone)) continue;
    const ad = ads.book.pick(zone, kind, i);
    const z = d - cameraDist;
    if (kind === 'tabela') drawSign(ctx, cam, i, z, ad, ads, tuning);
    else if (kind === 'pano') drawBillboard(ctx, cam, i, z, ad, ads, tuning);
    else drawBuilding(ctx, cam, i, z, ad, ads, tuning, detail);
  }
}

// Kaldırımdaki tabelalar (lambaların önünde).
export function drawRoadsideAds(ctx, cam, game, view, tuning) {
  if (!view.ads) return;
  drawKind(ctx, cam, game, view.ads, tuning, 'tabela', true, game.distance - cam.playerZ, game.distance + tuning.camera.drawDistance);
}

// Pano ve reklam binası, yol kenarı bölütlerinin arasında [d0, d1) aralığı için çizilir
// (render/roadside.js between): önlerindeki binalar onları doğru derinlikte örter.
export function drawBackAdsBetween(ctx, cam, game, view, tuning, d0, d1) {
  if (!view.ads) return;
  const from = Math.max(d0, game.distance - cam.playerZ);
  const to = Math.min(d1 - 1e-6, game.distance + tuning.camera.drawDistance);
  drawKind(ctx, cam, game, view.ads, tuning, 'bina', view.quality !== 'low', from, to);
  drawKind(ctx, cam, game, view.ads, tuning, 'pano', true, from, to);
}

// Otobüsün kameraya bakan yüzündeki (park hâlinde arka, karşıdan gelende ön) reklam paneli.
export function drawBusAd(ctx, cam, o, game, view, tuning) {
  const ads = view.ads;
  if (!ads) return;
  const zone = zoneIndexAt(o.dist, tuning);
  if (ads.book.isCalm(zone)) return;
  const z0 = o.dist - game.distance + cam.playerZ;
  const cx = o.lane * tuning.laneWidth;
  if (z0 <= cam.nearZ || !frontRect(cam, cx - o.width / 2, cx + o.width / 2, 0, o.height, z0, R)) return;
  const p = tuning.ads.busPanel;
  drawAdFace(ctx, R.x + R.w * p.inset, R.y + R.h * p.top, R.w * (1 - 2 * p.inset), R.h * (p.bottom - p.top),
    ads.book.pick(zone, 'otobus', o.serial), ads, tuning);
}
