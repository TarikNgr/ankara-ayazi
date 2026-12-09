import { OBSTACLE_TYPES } from '../config/obstacles.js';
import { ZONES } from '../config/zones.js';
import { zoneIndexAt } from './zones.js';

// Adil engel planlayıcı. Engeller "sıra" halinde gelir; her sırada en az bir geçilebilir şerit
// kalır ve sıralar arası mesafe oyuncunun tepki + iki şerit değişimi süresine yeter (CLAUDE.md adalet kuralı).

const FROST_ID = Object.keys(OBSTACLE_TYPES).find((id) => OBSTACLE_TYPES[id].kind === 'wind');
const RAMP_ID = Object.keys(OBSTACLE_TYPES).find((id) => OBSTACLE_TYPES[id].kind === 'ramp');

// Bölge başına tip/ağırlık tabloları modül yüklenirken bir kez kurulur: planlamada allocation yok.
const ZONE_TABLES = ZONES.map((z) => {
  const ids = [];
  const weights = [];
  let frost = 0;
  for (const id of Object.keys(z.obstacleWeights)) {
    const w = z.obstacleWeights[id];
    if (w <= 0) continue;
    if (OBSTACLE_TYPES[id].kind === 'wind') frost += w;
    else {
      ids.push(id);
      weights.push(w);
    }
  }
  const total = weights.reduce((s, w) => s + w, 0) + frost;
  return { ids, weights, frost, total };
});

// Bir sıranın engelleri R'den bu kadar ileri uzanabilir: en uzun engel + rampası + karşıdan gelen
// otobüsün buluşma payı (en fazla activationDistance).
const MAX_LENGTH = Math.max(...Object.values(OBSTACLE_TYPES).map((t) => t.length));

// Sakin bölgeye (Anıtkabir yolu) yaklaşırken o bölgenin tablosu kullanılır: uzun engeller
// sınırı aşıp mizahi bir engeli ya da reklam taşıyan bir aracı oraya sokmasın.
function tableFor(R, tuning) {
  const here = zoneIndexAt(R, tuning);
  const reach = MAX_LENGTH + OBSTACLE_TYPES[RAMP_ID].length + tuning.obstacles.activationDistance;
  const ahead = zoneIndexAt(R + reach, tuning);
  return ahead !== here && ZONES[ahead].calm ? ZONE_TABLES[ahead] : ZONE_TABLES[here];
}
const MAX_ENTRIES = 6;

export function createRowState(tuning) {
  const n = tuning.laneCount;
  return {
    nextDist: tuning.obstacles.firstRowDistance,
    occupiedUntil: new Array(n).fill(0), // bu mesafeye kadar şeride yeni engel konmaz
    blockingUntil: new Array(n).fill(0), // bu mesafeye kadar şerit geçilemez sayılır
    lowClearFrom: new Array(n).fill(0), // platform inişi sonrası alçak/yüksek engel yasağı
    frostSlowEnd: -Infinity, // ayaz yavaşlatmasının bittiği mesafe: o zamana kadar aralıklar geniş
    // Seçim için tekrar kullanılan geçici diziler: planlama sırasında allocation olmasın.
    lanes: new Array(n).fill(0),
    picks: new Array(n).fill(null),
    ramps: new Array(n).fill(false),
  };
}

export function createRowOut() {
  const entries = [];
  for (let i = 0; i < MAX_ENTRIES; i++) {
    entries.push({ typeId: '', lane: 0, dist: 0, length: 0, height: 0, blocking: false });
  }
  return { dist: 0, span: 0, count: 0, hasOncoming: false, oncomingSpeed: 0, entries };
}

export function isPassable(typeId, hasRamp) {
  const t = OBSTACLE_TYPES[typeId];
  return !t.blocking || (t.kind === 'platform' && hasRamp);
}

function pushEntry(out, typeId, lane, dist, length, height, blocking) {
  const e = out.entries[out.count++];
  e.typeId = typeId;
  e.lane = lane;
  e.dist = dist;
  e.length = length;
  e.height = height;
  e.blocking = blocking;
}

function isLowHigh(id) {
  const k = OBSTACLE_TYPES[id].kind;
  return k === 'low' || k === 'high';
}

// Seçilebilir tip kalmazsa null: o şerit boş kalır.
function pickType(rng, allowLowHigh, table) {
  let total = 0;
  for (let i = 0; i < table.ids.length; i++) {
    if (allowLowHigh || !isLowHigh(table.ids[i])) total += table.weights[i];
  }
  if (total <= 0) return null;
  let r = rng.next() * total;
  let last = null;
  for (let i = 0; i < table.ids.length; i++) {
    if (!allowLowHigh && isLowHigh(table.ids[i])) continue;
    last = table.ids[i];
    r -= table.weights[i];
    if (r < 0) return last;
  }
  return last;
}

// Oyuncu alana girince frostSlowDuration boyunca yavaşlar; bu süre mesafeye çevrilip
// sonraki tüm sıraların aralığına yansıtılır (arka arkaya iki ayaz da kapsanır).
function planFrost(state, out, R, speed, tuning) {
  const t = OBSTACLE_TYPES[FROST_ID];
  pushEntry(out, FROST_ID, 0, R, t.length, 0, false);
  out.span = t.length;
  state.frostSlowEnd = Math.max(state.frostSlowEnd, R + speed * tuning.obstacles.frostSlowDuration);
}

// Şerit seç, tip seç; hiç geçilebilir şerit kalmazsa engelleyicileri geri al.
function choose(state, R, speed, rng, tuning, table) {
  const n = tuning.laneCount;
  let available = 0;
  for (let i = 0; i < n; i++) {
    state.picks[i] = null;
    state.ramps[i] = false;
    if (state.occupiedUntil[i] <= R) state.lanes[available++] = i;
  }
  if (available === 0) return;
  // Fisher-Yates ile karıştırıp ilk k şeridi al.
  for (let i = available - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1));
    const tmp = state.lanes[i];
    state.lanes[i] = state.lanes[j];
    state.lanes[j] = tmp;
  }
  const k = 1 + Math.floor(rng.next() * Math.min(tuning.obstacles.maxPerRow, available));
  for (let c = 0; c < k; c++) {
    const i = state.lanes[c];
    const id = pickType(rng, R >= state.lowClearFrom[i], table);
    state.picks[i] = id;
    if (id === null) continue;
    const chance = OBSTACLE_TYPES[id].rampChance ?? 0;
    state.ramps[i] = chance > 0 && rng.next() < chance;
  }
  for (let guard = 0; guard < n; guard++) {
    let passable = 0;
    let lastBlocking = -1;
    for (let i = 0; i < n; i++) {
      const pick = state.picks[i];
      const laneBlocked = state.blockingUntil[i] > R || (pick !== null && !isPassable(pick, state.ramps[i]));
      if (!laneBlocked) passable++;
      if (pick !== null && !isPassable(pick, state.ramps[i])) lastBlocking = i;
    }
    if (passable > 0 || lastBlocking < 0) return;
    state.picks[lastBlocking] = null;
  }
}

function commit(state, out, R, speed, tuning) {
  const n = tuning.laneCount;
  const half = (n - 1) / 2;
  const O = tuning.obstacles;
  for (let i = 0; i < n; i++) {
    const id = state.picks[i];
    if (id === null) continue;
    const t = OBSTACLE_TYPES[id];
    const lane = i - half;
    let start = R;
    if (state.ramps[i]) {
      const ramp = OBSTACLE_TYPES[RAMP_ID];
      pushEntry(out, RAMP_ID, lane, R, ramp.length, t.height, false);
      start = R + ramp.length;
    }
    if (t.speed) {
      // Otobüs oyuncu activationDistance kadar yaklaşınca harekete geçer; o sürede kat ettiği
      // yol kadar ileri konur ki oyuncuyla tam sıra konumunda buluşsun.
      start = R + (t.speed * O.activationDistance) / (speed + t.speed);
      out.hasOncoming = true;
      out.oncomingSpeed = Math.max(out.oncomingSpeed, t.speed);
    }
    const blocking = !isPassable(id, state.ramps[i]);
    pushEntry(out, id, lane, start, t.length, t.height, blocking);
    const end = start + t.length;
    state.occupiedUntil[i] = end;
    if (blocking) state.blockingUntil[i] = end;
    if (t.kind === 'platform') state.lowClearFrom[i] = end + speed * O.landingClearance;
    if (!t.speed) out.span = Math.max(out.span, end - R);
  }
}

export function planNextRow(state, speed, rng, tuning, out) {
  const R = state.nextDist;
  const O = tuning.obstacles;
  out.dist = R;
  out.span = 0;
  out.count = 0;
  out.hasOncoming = false;
  out.oncomingSpeed = 0;
  const table = tableFor(R, tuning);
  if (FROST_ID && rng.next() * table.total < table.frost) {
    planFrost(state, out, R, speed, tuning);
  } else {
    choose(state, R, speed, rng, tuning, table);
    commit(state, out, R, speed, tuning);
  }

  const frostScale = R < state.frostSlowEnd ? O.frostSlowFactor : 1;
  const gapSpeed = speed + out.oncomingSpeed;
  state.nextDist = R + out.span + gapSpeed * (O.reactionTime + 2 * tuning.laneChangeDuration * frostScale);
}
