import { drawBox, frontRect } from './box3d.js';
import { drawAdFace } from './ad-face.js';
import { slotRange, slotDist, signSide } from '../game/ad-slots.js';
import { zoneIndexAt } from '../game/zones.js';

// Yol kenarı reklam dekoru: tabela, dev pano, dükkân binası. Engel değildir; çarpışma yok.
// Anıtkabir bölgesinde (calm) hiçbiri, varsayılan metin dahil, çizilmez.
const R = { x: 0, y: 0, w: 0, h: 0, scale: 0 };
const range = { first: 0, last: 0 };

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

function drawBillboard(ctx, cam, i, z, ad, ads, tuning) {
  const b = tuning.ads.billboard;
  const c = tuning.colors;
  const side = signSide(i);
  const cx = side * (roadEdge(tuning) + b.gap + b.width / 2);
  const top = b.bottom + b.height;
  const leg = b.legWidth;
  for (let k = -1; k <= 1; k += 2) {
    const lx = cx + k * b.width * 0.3;
    drawBox(ctx, cam, lx - leg / 2, lx + leg / 2, 0, b.bottom, z + 0.2, z + 0.2 + leg, c.lampPost, c.lampPost, c.lampPost);
  }
  drawBox(ctx, cam, cx - b.width / 2, cx + b.width / 2, b.bottom, top, z, z + 0.25, c.adFrame, c.adFrame, c.adFrame);
  face(ctx, cam, cx - b.width / 2 + 0.15, cx + b.width / 2 - 0.15, b.bottom + 0.15, top - 0.15, z, ad, ads, tuning);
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

function drawKind(ctx, cam, game, ads, tuning, kind, detail) {
  const cameraDist = game.distance - cam.playerZ;
  slotRange(kind, cameraDist, game.distance + tuning.camera.drawDistance, tuning, range);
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

// phase 'back': pano ve bina (lambaların arkasında kalır); 'front': kaldırımdaki tabelalar.
export function drawRoadsideAds(ctx, cam, game, view, tuning, phase) {
  const ads = view.ads;
  if (!ads) return;
  if (phase === 'back') {
    drawKind(ctx, cam, game, ads, tuning, 'bina', view.quality !== 'low');
    drawKind(ctx, cam, game, ads, tuning, 'pano', true);
  } else {
    drawKind(ctx, cam, game, ads, tuning, 'tabela', true);
  }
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
