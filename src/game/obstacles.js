import { createPool } from '../engine/pool.js';
import { OBSTACLE_TYPES } from '../config/obstacles.js';

// Engel öğesi: dist yol boyunca engelin başladığı mutlak metre, length ileri doğru uzunluk.
export function createObstaclePool(size) {
  return createPool(() => ({
    active: false, typeId: '', kind: '', lane: 0, dist: 0, length: 0, height: 0, bottom: 0, width: 0,
    speed: 0, moving: false, prevOverlapX: false, prevOverlapZ: false, scraping: false, exempt: false,
    serial: 0, adSeen: false,
  }), size);
}

// height: rampa yüksekliği hedef platformdan gelir, bu yüzden dışarıdan verilebilir.
export function placeObstacle(pool, typeId, lane, dist, height) {
  const o = pool.acquire();
  if (!o) return null;
  const def = OBSTACLE_TYPES[typeId];
  o.typeId = typeId;
  o.kind = def.kind;
  o.lane = lane;
  o.dist = dist;
  o.length = def.length;
  o.height = height ?? def.height;
  o.bottom = def.bottom ?? 0;
  o.width = def.width;
  o.speed = def.speed ?? 0;
  o.moving = false;
  o.prevOverlapX = false;
  o.prevOverlapZ = false;
  o.scraping = false;
  o.exempt = false;
  // Otobüs reklamı bu numarayla seçilir; her yerleştirme yeni bir gösterimdir.
  pool.serial = (pool.serial ?? 0) + 1;
  o.serial = pool.serial;
  o.adSeen = false;
  return o;
}

// Karşıdan gelen otobüs oyuncu yaklaşana kadar durur: buluşma noktası önceden bilinsin ve
// spawner adalet hesabını gerçekte görülecek dizilime göre yapabilsin.
export function updateObstacles(pool, playerDist, dt, tuning) {
  const items = pool.items;
  const behind = playerDist - tuning.camera.playerZ;
  for (let i = 0; i < items.length; i++) {
    const o = items[i];
    if (!o.active) continue;
    if (o.speed > 0) {
      if (!o.moving && o.dist - playerDist <= tuning.obstacles.activationDistance) o.moving = true;
      if (o.moving) o.dist -= o.speed * dt;
    }
    if (o.dist + o.length < behind) pool.release(o);
  }
}

function rampSurface(o, playerDist) {
  const t = (playerDist - o.dist) / o.length;
  return o.height * Math.min(1, Math.max(0, t));
}

function isSurfaceKind(kind) {
  return kind === 'platform' || kind === 'ramp';
}

// Oyuncunun altındaki en yüksek zemin. Yalnızca adımla çıkılabilecek (stepTolerance) yüzeyler sayılır;
// daha yükseği zemin değil, çarpışma konusudur. maxY verilirse (roket inişi) sınır odur.
export function surfaceAt(pool, player, playerDist, tuning, maxY = player.y + tuning.obstacles.stepTolerance) {
  const items = pool.items;
  const limit = maxY;
  let best = 0;
  for (let i = 0; i < items.length; i++) {
    const o = items[i];
    if (!o.active || !isSurfaceKind(o.kind)) continue;
    if (Math.abs(o.lane * tuning.laneWidth - player.x) > o.width / 2) continue;
    if (playerDist < o.dist || playerDist > o.dist + o.length) continue;
    const s = o.kind === 'ramp' ? rampSurface(o, playerDist) : o.height;
    if (s <= limit && s > best) best = s;
  }
  return best;
}

function overlapsY(o, player, playerDist, tuning) {
  const top = player.y + (player.state === 'slide' ? tuning.player.slideHeight : tuning.player.height);
  const tol = tuning.obstacles.stepTolerance;
  switch (o.kind) {
    case 'low':
    case 'wall':
      return player.y < o.height;
    case 'high':
      return top > o.bottom && player.y < o.height;
    case 'platform':
      return player.y < o.height - tol;
    case 'ramp':
      return player.y < rampSurface(o, playerDist) - tol;
    default:
      return false;
  }
}

const NONE = 0;
const SCRAPE = 1;
const CRASH = 2;

// Örtüşmenin nasıl oluştuğuna göre karar: önden (z yeni) → çarpma; yandan (x yeni) → sürtünme;
// dikey (ikisi de zaten vardı) → alçak/yüksek engelde çarpma, yüzeyde konma.
function classify(o, overlapX, overlapZ, overlapY) {
  if (!(overlapX && overlapZ && overlapY)) return NONE;
  if (o.scraping || o.exempt) return NONE;
  if (!o.prevOverlapZ) return CRASH;
  if (!o.prevOverlapX) return SCRAPE;
  return isSurfaceKind(o.kind) ? NONE : CRASH;
}

// prevPlayerDist: önceki karedeki mesafe. Z aralığı oradan süpürülür ki yüksek hızda
// ince engelin "içinden atlanmasın".
// invulnerable: çarpma yerine engel "muaf" işaretlenir; muafiyet oyuncu engelden ayrılana kadar
// sürer, böylece dokunulmazlık biterken içinde kalınan engel sonradan çarpma üretmez.
// Çarpma olursa çarpılan engel pool.lastCrash'te durur (çay kalkanı onu yoldan kaldırır).
export function checkCollisions(pool, player, playerDist, prevPlayerDist, tuning, invulnerable = false) {
  pool.lastCrash = null;
  const items = pool.items;
  const halfW = tuning.player.width / 2;
  const halfD = tuning.player.depth / 2;
  const zMin = Math.min(prevPlayerDist, playerDist) - halfD;
  const zMax = Math.max(prevPlayerDist, playerDist) + halfD;
  let result = NONE;
  for (let i = 0; i < items.length; i++) {
    const o = items[i];
    if (!o.active || o.kind === 'wind') continue;
    const overlapX = Math.abs(o.lane * tuning.laneWidth - player.x) < o.width / 2 + halfW;
    const overlapZ = zMax > o.dist && zMin < o.dist + o.length;
    const overlapY = overlapsY(o, player, playerDist, tuning);
    let r = classify(o, overlapX, overlapZ, overlapY);
    if (r === CRASH && invulnerable) {
      o.exempt = true;
      r = NONE;
    }
    if (r === CRASH) pool.lastCrash = o;
    if (r === SCRAPE) o.scraping = true;
    if (!overlapX || !overlapZ) o.exempt = false;
    // Geri itilirken oyuncu bir süre daha yana değer; bu süre boyunca tekrar sürtünme sayılmaz.
    if (!overlapX) o.scraping = false;
    o.prevOverlapX = overlapX;
    o.prevOverlapZ = overlapZ;
    if (r > result) result = r;
  }
  if (result === CRASH) return 'crash';
  if (result === SCRAPE) return 'scrape';
  return null;
}

export function frostAt(pool, playerDist) {
  const items = pool.items;
  for (let i = 0; i < items.length; i++) {
    const o = items[i];
    if (o.active && o.kind === 'wind' && playerDist >= o.dist && playerDist <= o.dist + o.length) return true;
  }
  return false;
}
