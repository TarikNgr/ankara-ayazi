// Aşama 1: yalnızca susam desenleri. Engeller Aşama 2'de bu modüle eklenecek.

export function createSpawner(tuning) {
  return { nextDist: tuning.spawn.firstSpawnDistance };
}

function place(pool, lane, dist, y) {
  const item = pool.acquire();
  if (!item) return; // Havuz doluysa desenin kalanı atlanır; oynanışı bozmaz.
  item.lane = lane;
  item.dist = dist;
  item.y = y;
}

function spawnLine(pool, lane, start, tuning) {
  const line = tuning.spawn.line;
  for (let i = 0; i < line.count; i++) {
    place(pool, lane, start + i * line.spacing, tuning.collect.itemHeight);
  }
  return (line.count - 1) * line.spacing;
}

// Yay uzunluğu o anki hızda bir zıplamanın kat ettiği mesafedir; böylece hız artsa da
// tek zıplamayla tüm yay toplanabilir.
function spawnArc(pool, lane, start, speed, tuning) {
  const arc = tuning.spawn.arc;
  const length = speed * tuning.jumpDuration;
  const peak = tuning.jumpHeight * arc.peakRatio;
  for (let i = 0; i < arc.count; i++) {
    const t = i / (arc.count - 1);
    place(pool, lane, start + t * length, tuning.collect.itemHeight + peak * 4 * t * (1 - t));
  }
  return length;
}

export function updateSpawner(spawner, playerDist, speed, pool, rng, tuning) {
  const s = tuning.spawn;
  const maxLane = (tuning.laneCount - 1) / 2;
  const totalWeight = s.line.weight + s.arc.weight;
  while (spawner.nextDist < playerDist + s.aheadDistance) {
    const lane = rng.int(-maxLane, maxLane);
    const length = rng.next() * totalWeight < s.line.weight
      ? spawnLine(pool, lane, spawner.nextDist, tuning)
      : spawnArc(pool, lane, spawner.nextDist, speed, tuning);
    spawner.nextDist += length + s.gapMin + rng.next() * (s.gapMax - s.gapMin);
  }
}
