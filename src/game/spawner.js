import { createRowState, createRowOut, planNextRow } from './rows.js';
import { placeObstacle } from './obstacles.js';

// Engeller adil sıra planlayıcıdan (rows.js) gelir; susamlar sıraların arasındaki boşluğa
// ve otobüs/vagon üstüne konur, böylece hiçbir susam bir engelin içine düşmez.

export function createSpawner(tuning) {
  return { rows: createRowState(tuning), rowOut: createRowOut() };
}

function place(pool, lane, dist, y) {
  const item = pool.acquire();
  if (!item) return; // Havuz doluysa desenin kalanı atlanır; oynanışı bozmaz.
  item.lane = lane;
  item.dist = dist;
  item.y = y;
}

function spawnLine(pool, lane, start, count, y, tuning) {
  for (let i = 0; i < count; i++) place(pool, lane, start + i * tuning.spawn.line.spacing, y);
}

// Yay uzunluğu o anki hızda bir zıplamanın kat ettiği mesafedir: tek zıplamayla toplanabilsin.
function spawnArc(pool, lane, start, length, tuning) {
  const arc = tuning.spawn.arc;
  const peak = tuning.jumpHeight * arc.peakRatio;
  for (let i = 0; i < arc.count; i++) {
    const t = i / (arc.count - 1);
    place(pool, lane, start + t * length, tuning.collect.itemHeight + peak * 4 * t * (1 - t));
  }
}

function spawnPlatformSusam(pool, entry, rng, tuning, kind) {
  if (kind !== 'platform' || rng.next() >= tuning.obstacles.platformSusamChance) return;
  const spacing = tuning.spawn.line.spacing;
  const count = Math.min(tuning.spawn.line.count, Math.floor((entry.length - 2) / spacing) + 1);
  spawnLine(pool, entry.lane, entry.dist + 1, count, entry.height + tuning.collect.itemHeight, tuning);
}

function spawnGapSusam(spawner, speed, pool, rng, tuning) {
  const out = spawner.rowOut;
  const rows = spawner.rows;
  const start = out.dist + out.span + 2;
  const end = rows.nextDist - 2;
  const n = tuning.laneCount;
  const i = Math.floor(rng.next() * n);
  if (rows.occupiedUntil[i] > start) return; // karşıdan gelen otobüsün şeridine susam konmaz
  const lane = i - (n - 1) / 2;
  const s = tuning.spawn;
  const arcLength = speed * tuning.jumpDuration;
  const wantsArc = rng.next() * (s.line.weight + s.arc.weight) >= s.line.weight;
  if (wantsArc && arcLength <= end - start) {
    spawnArc(pool, lane, start, arcLength, tuning);
    return;
  }
  const count = Math.min(s.line.count, Math.floor((end - start) / s.line.spacing) + 1);
  if (count >= 2) spawnLine(pool, lane, start, count, tuning.collect.itemHeight, tuning);
}

export function updateSpawner(spawner, playerDist, speed, pools, rng, tuning) {
  const out = spawner.rowOut;
  while (spawner.rows.nextDist < playerDist + tuning.spawn.aheadDistance) {
    planNextRow(spawner.rows, speed, rng, tuning, out);
    for (let k = 0; k < out.count; k++) {
      const e = out.entries[k];
      const o = placeObstacle(pools.obstacles, e.typeId, e.lane, e.dist, e.height);
      if (o) spawnPlatformSusam(pools.collectibles, e, rng, tuning, o.kind);
    }
    spawnGapSusam(spawner, speed, pools.collectibles, rng, tuning);
  }
}
