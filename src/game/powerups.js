import { createPool } from '../engine/pool.js';
import { POWERUP_TYPES } from '../config/powerups.js';
import { zoneAt } from './zones.js';

// Power-up'lar: yoldaki öğeler (havuz) + oyuncunun etkin gücü (game.power).
// Aynı anda tek güç olur; yenisi eskisinin yerine geçer, dokunulmazlık süresi korunur.

const TYPE_IDS = Object.keys(POWERUP_TYPES);
const TOTAL_WEIGHT = TYPE_IDS.reduce((s, id) => s + POWERUP_TYPES[id].weight, 0);

export function createPowerupPool(size) {
  return createPool(() => ({ active: false, typeId: '', lane: 0, dist: 0, y: 0 }), size);
}

export function createPowerState() {
  return { type: null, timeLeft: 0, duration: 0, invulnUntil: 0 };
}

function pickType(rng) {
  let r = rng.next() * TOTAL_WEIGHT;
  for (let i = 0; i < TYPE_IDS.length; i++) {
    r -= POWERUP_TYPES[TYPE_IDS[i]].weight;
    if (r < 0) return TYPE_IDS[i];
  }
  return TYPE_IDS[TYPE_IDS.length - 1];
}

// Sıra arasındaki boşluğa konur (engel içine düşmesin). Boşluk dar ya da serbest şerit yoksa
// sıradaki boşluk beklenir. skipLane: aynı boşluğa konan susam dizisinin şeridi.
export function maybeSpawnPowerup(spawner, gapStart, gapEnd, occupiedUntil, skipLane, pool, rng, tuning) {
  const P = tuning.powerups;
  if (spawner.nextPowerupDist > gapStart || gapEnd - gapStart < P.minGapLength) return;
  const dist = (gapStart + gapEnd) / 2;
  if (!zoneAt(dist, tuning).powerups) return; // sıradaki uygun boşluk beklenir
  const n = tuning.laneCount;
  const first = Math.floor(rng.next() * n);
  for (let k = 0; k < n; k++) {
    const i = (first + k) % n;
    if (i === skipLane || occupiedUntil[i] > dist) continue;
    const item = pool.acquire();
    if (!item) return;
    item.typeId = pickType(rng);
    item.lane = i - (n - 1) / 2;
    item.dist = dist;
    item.y = P.itemHeight;
    spawner.nextPowerupDist = dist + P.minGap + rng.next() * (P.maxGap - P.minGap);
    return;
  }
}

// Toplanabilirle aynı yarıçaplar. Geride kalanlar havuza döner.
export function pickupPowerups(pool, player, playerDist, tuning) {
  const c = tuning.collect;
  const behind = playerDist - tuning.camera.playerZ;
  const playerMid = player.y + c.playerMidHeight;
  let picked = null;
  const items = pool.items;
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    if (!it.active) continue;
    if (it.dist < behind) {
      pool.release(it);
      continue;
    }
    if (Math.abs(it.dist - playerDist) > c.radiusZ) continue;
    if (Math.abs(it.lane * tuning.laneWidth - player.x) > c.radiusX) continue;
    if (Math.abs(it.y - playerMid) > c.radiusY) continue;
    picked = it.typeId;
    pool.release(it);
  }
  return picked;
}

// Uçuş boyunca, oyuncunun şeridinde gövde ortası hizasında bir dizi.
function placeRocketItems(game, duration, tuning) {
  const P = tuning.powerups;
  const pool = game.collectibles;
  const end = game.distance + game.speed * duration;
  const y = P.rocketAltitude + tuning.collect.playerMidHeight;
  const lane = game.player.lane;
  for (let d = game.distance + P.rocketItemStart; d < end; d += P.rocketItemSpacing) {
    const it = pool.acquire();
    if (!it) return;
    it.lane = lane;
    it.x = lane * tuning.laneWidth;
    it.dist = d;
    it.y = y;
    it.pulled = false;
  }
}

// Etkin gücün etkisi ('shield' | 'magnet' | 'rocket' | null). Kod id'ye değil etkiye bakar:
// yeni power-up = config kaydı + çizim.
export function effectOf(power) {
  return power.type === null ? null : POWERUP_TYPES[power.type].effect;
}

// Roket erken biterse (başka güç alındı) ya da süresi dolarsa: yerçekimine bırak, inişte dokunulmaz.
function endRocket(game, tuning) {
  game.player.state = 'jump';
  game.player.vy = 0;
  game.power.invulnUntil = game.time + tuning.powerups.rocketInvuln;
}

export function activatePower(game, typeId, tuning) {
  const def = POWERUP_TYPES[typeId];
  const s = game.power;
  if (effectOf(s) === 'rocket' && def.effect !== 'rocket') endRocket(game, tuning);
  s.type = typeId;
  s.duration = def.duration;
  s.timeLeft = def.duration;
  if (def.effect === 'rocket') {
    const p = game.player;
    p.state = 'fly';
    p.grounded = false;
    p.vy = 0;
    p.buffered = null;
    placeRocketItems(game, def.duration, tuning);
  }
}

// Süre biter: roket bittiyse oyuncu yerçekimine bırakılır ve inişte dokunulmazlık başlar.
export function updatePower(game, dt, tuning) {
  const s = game.power;
  if (!s.type) return;
  s.timeLeft -= dt;
  if (s.timeLeft > 0) return;
  if (effectOf(s) === 'rocket') endRocket(game, tuning);
  s.type = null;
  s.timeLeft = 0;
}

export function isRocket(power) {
  return effectOf(power) === 'rocket';
}

// Yükselme → seyir → altındaki yüzeye doğrusal iniş.
export function rocketAltitude(power, tuning, surfaceUnder) {
  const P = tuning.powerups;
  const elapsed = power.duration - power.timeLeft;
  if (elapsed < P.rocketAscend) return (P.rocketAltitude * elapsed) / P.rocketAscend;
  if (power.timeLeft > P.rocketDescend) return P.rocketAltitude;
  const t = Math.max(0, power.timeLeft) / P.rocketDescend;
  return surfaceUnder + (P.rocketAltitude - surfaceUnder) * t;
}

// Önündeki menzil içindeki toplanabilirler işaretlenir ve oyuncuya doğru süzülür.
export function applyMagnet(pool, player, playerDist, dt, tuning) {
  const P = tuning.powerups;
  const k = Math.min(1, P.magnetPull * dt);
  const targetY = player.y + tuning.collect.playerMidHeight;
  const items = pool.items;
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    if (!it.active) continue;
    if (!it.pulled && it.dist >= playerDist - 1 && it.dist <= playerDist + P.magnetRange) it.pulled = true;
    if (!it.pulled) continue;
    it.x += (player.x - it.x) * k;
    it.dist += (playerDist - it.dist) * k;
    it.y += (targetY - it.y) * k;
  }
}
