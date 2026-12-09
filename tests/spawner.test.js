import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSpawner, updateSpawner } from '../src/game/spawner.js';
import { createCollectiblePool } from '../src/game/collectibles.js';
import { createRng } from '../src/engine/rng.js';
import { TUNING } from '../src/config/tuning.js';

function layout(seed) {
  const rng = createRng(seed);
  const pool = createCollectiblePool(TUNING.collect.poolSize);
  const spawner = createSpawner(TUNING);
  updateSpawner(spawner, 0, TUNING.baseSpeed, pool, rng, TUNING);
  return pool.items.filter((o) => o.active).map((o) => [o.lane, o.dist, o.y]);
}

test('aynı tohum aynı susam dizilimini üretir', () => {
  assert.deepEqual(layout(99), layout(99));
  assert.ok(layout(99).length > 0);
});

test('susamlar görüş mesafesinin çok ötesine üretilmez', () => {
  const rng = createRng(1);
  const pool = createCollectiblePool(TUNING.collect.poolSize);
  const spawner = createSpawner(TUNING);
  updateSpawner(spawner, 200, TUNING.baseSpeed, pool, rng, TUNING);
  const maxPattern = Math.max(TUNING.baseSpeed * TUNING.jumpDuration,
    (TUNING.spawn.line.count - 1) * TUNING.spawn.line.spacing);
  for (const o of pool.items) {
    if (o.active) assert.ok(o.dist <= 200 + TUNING.spawn.aheadDistance + maxPattern);
  }
});

test('yay deseninin tepesi zıplama ile erişilebilir yükseklikte', () => {
  const limit = TUNING.collect.itemHeight + TUNING.jumpHeight * TUNING.spawn.arc.peakRatio + 1e-9;
  for (let seed = 1; seed < 30; seed++) {
    const rng = createRng(seed);
    const pool = createCollectiblePool(TUNING.collect.poolSize);
    updateSpawner(createSpawner(TUNING), 0, TUNING.baseSpeed, pool, rng, TUNING);
    for (const o of pool.items) if (o.active) assert.ok(o.y <= limit);
  }
});

test('havuz dolunca hata vermeden durur', () => {
  const pool = createCollectiblePool(3);
  updateSpawner(createSpawner(TUNING), 0, TUNING.baseSpeed, pool, createRng(2), TUNING);
  assert.equal(pool.items.filter((o) => o.active).length, 3);
});
