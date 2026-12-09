import { createRowState, createRowOut, planNextRow } from './rows.js';
import { placeObstacle } from './obstacles.js';
import { maybeSpawnPowerup } from './powerups.js';
import { speedAt } from './world.js';

// Engeller adil sıra planlayıcıdan (rows.js) gelir; susamlar sıraların arasındaki boşluğa
// ve otobüs/vagon üstüne konur, böylece hiçbir susam bir engelin içine düşmez.

export function createSpawner(tuning) {
  return { rows: createRowState(tuning), rowOut: createRowOut(), nextPowerupDist: tuning.powerups.firstAt };
}

function place(pool, lane, dist, y, tuning) {
  const item = pool.acquire();
  if (!item) return; // Havuz doluysa desenin kalanı atlanır; oynanışı bozmaz.
  item.lane = lane;
  item.x = lane * tuning.laneWidth;
  item.pulled = false;
  item.dist = dist;
  item.y = y;
}

function spawnLine(pool, lane, start, count, y, tuning) {
  for (let i = 0; i < count; i++) place(pool, lane, start + i * tuning.spawn.line.spacing, y, tuning);
}

// Yay uzunluğu o anki hızda bir zıplamanın kat ettiği mesafedir: tek zıplamayla toplanabilsin.
function spawnArc(pool, lane, start, length, tuning) {
  const arc = tuning.spawn.arc;
  const peak = tuning.jumpHeight * arc.peakRatio;
  for (let i = 0; i < arc.count; i++) {
    const t = i / (arc.count - 1);
    place(pool, lane, start + t * length, tuning.collect.itemHeight + peak * 4 * t * (1 - t), tuning);
  }
}

function spawnPlatformSusam(pool, entry, rng, tuning, kind) {
  if (kind !== 'platform' || rng.next() >= tuning.obstacles.platformSusamChance) return;
  const spacing = tuning.spawn.line.spacing;
  const count = Math.min(tuning.spawn.line.count, Math.floor((entry.length - 2) / spacing) + 1);
  spawnLine(pool, entry.lane, entry.dist + 1, count, entry.height + tuning.collect.itemHeight, tuning);
}

// Konulan dizinin şerit indeksini döner (-1: konmadı); power-up aynı şeride düşmesin.
function spawnGapSusam(spawner, speed, pool, rng, tuning, start, end) {
  const rows = spawner.rows;
  const n = tuning.laneCount;
  const i = Math.floor(rng.next() * n);
  if (rows.occupiedUntil[i] > start) return -1; // karşıdan gelen otobüsün şeridine susam konmaz
  const lane = i - (n - 1) / 2;
  const s = tuning.spawn;
  const arcLength = speed * tuning.jumpDuration;
  const wantsArc = rng.next() * (s.line.weight + s.arc.weight) >= s.line.weight;
  if (wantsArc && arcLength <= end - start) {
    spawnArc(pool, lane, start, arcLength, tuning);
    return i;
  }
  const count = Math.min(s.line.count, Math.floor((end - start) / s.line.spacing) + 1);
  if (count < 2) return -1;
  spawnLine(pool, lane, start, count, tuning.collect.itemHeight, tuning);
  return i;
}

export function updateSpawner(spawner, playerDist, speed, pools, rng, tuning) {
  const out = spawner.rowOut;
  while (spawner.rows.nextDist < playerDist + tuning.spawn.aheadDistance) {
    // Sıra 140 m ileride: oyuncu oraya vardığında hız basamak ya da tur bonusuyla artmış olabilir.
    const rowSpeed = Math.max(speed, speedAt(spawner.rows.nextDist, tuning));
    planNextRow(spawner.rows, rowSpeed, rng, tuning, out);
    for (let k = 0; k < out.count; k++) {
      const e = out.entries[k];
      const o = placeObstacle(pools.obstacles, e.typeId, e.lane, e.dist, e.height);
      if (o) spawnPlatformSusam(pools.collectibles, e, rng, tuning, o.kind);
    }
    const start = out.dist + out.span + 2;
    const end = spawner.rows.nextDist - 2;
    const susamLane = spawnGapSusam(spawner, rowSpeed, pools.collectibles, rng, tuning, start, end);
    maybeSpawnPowerup(spawner, start, end, spawner.rows.occupiedUntil, susamLane, pools.powerups, rng, tuning);
  }
}
