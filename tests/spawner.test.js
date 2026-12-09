import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSpawner, updateSpawner } from '../src/game/spawner.js';
import { createCollectiblePool } from '../src/game/collectibles.js';
import { createObstaclePool } from '../src/game/obstacles.js';
import { createPowerupPool } from '../src/game/powerups.js';
import { createRng } from '../src/engine/rng.js';
import { TUNING } from '../src/config/tuning.js';

function build(seed, upTo = 0) {
  const rng = createRng(seed);
  const pools = {
    collectibles: createCollectiblePool(TUNING.collect.poolSize),
    obstacles: createObstaclePool(TUNING.obstacles.poolSize),
    powerups: createPowerupPool(TUNING.powerups.poolSize),
  };
  const spawner = createSpawner(TUNING);
  updateSpawner(spawner, upTo, TUNING.baseSpeed, pools, rng, TUNING);
  return pools;
}
const snapshot = (pools) => ({
  c: pools.collectibles.items.filter((o) => o.active).map((o) => [o.lane, o.dist, o.y]),
  o: pools.obstacles.items.filter((o) => o.active).map((o) => [o.typeId, o.lane, o.dist]),
});

test('aynı tohum aynı susam ve engel dizilimini üretir', () => {
  assert.deepEqual(snapshot(build(99)), snapshot(build(99)));
  const s = snapshot(build(99));
  assert.ok(s.c.length > 0 && s.o.length > 0);
});

test('susam hiçbir engelin içinde değil (platform üstü hariç)', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const pools = build(seed, seed * 7);
    const obs = pools.obstacles.items.filter((o) => o.active && o.kind !== 'wind');
    for (const c of pools.collectibles.items) {
      if (!c.active) continue;
      for (const o of obs) {
        if (o.lane !== c.lane || c.dist < o.dist || c.dist > o.dist + o.length) continue;
        assert.ok(o.kind === 'platform' && c.y >= o.height, `seed ${seed} ${o.typeId}`);
      }
    }
  }
});

test('susamlar görüş mesafesinin çok ötesine üretilmez', () => {
  const pools = build(1, 200);
  const limit = 200 + TUNING.spawn.aheadDistance + 120;
  for (const o of pools.collectibles.items) if (o.active) assert.ok(o.dist <= limit);
});

test('yay deseninin tepesi zıplama ile erişilebilir yükseklikte', () => {
  for (let seed = 1; seed < 30; seed++) {
    const pools = build(seed);
    const obsTop = Math.max(...pools.obstacles.items.filter((o) => o.active).map((o) => o.height));
    const limit = Math.max(TUNING.collect.itemHeight + TUNING.jumpHeight * TUNING.spawn.arc.peakRatio,
      obsTop + TUNING.collect.itemHeight) + 1e-9;
    for (const o of pools.collectibles.items) if (o.active) assert.ok(o.y <= limit);
  }
});

test('havuz dolunca hata vermeden durur', () => {
  const pools = { collectibles: createCollectiblePool(3), obstacles: createObstaclePool(2) };
  updateSpawner(createSpawner(TUNING), 0, TUNING.baseSpeed, pools, createRng(2), TUNING);
  assert.ok(pools.collectibles.items.filter((o) => o.active).length <= 3);
});
