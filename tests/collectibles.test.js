import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCollectiblePool, collectAndCull } from '../src/game/collectibles.js';
import { createPlayer } from '../src/game/player.js';
import { TUNING } from '../src/config/tuning.js';

function poolWith(lane, dist, y = TUNING.collect.itemHeight) {
  const pool = createCollectiblePool(4);
  const item = pool.acquire();
  item.lane = lane; item.x = lane * TUNING.laneWidth; item.dist = dist; item.y = y;
  return { pool, item };
}

test('aynı şeritte üstünden geçince toplanır', () => {
  const { pool, item } = poolWith(0, 100);
  assert.equal(collectAndCull(pool, createPlayer(), 100, TUNING), 1);
  assert.equal(item.active, false);
});

test('komşu şeritteki susam toplanmaz', () => {
  const { pool, item } = poolWith(1, 100);
  assert.equal(collectAndCull(pool, createPlayer(), 100, TUNING), 0);
  assert.equal(item.active, true);
});

test('zıplarken yerdeki susam toplanmaz', () => {
  const { pool } = poolWith(0, 100);
  const p = createPlayer();
  p.y = 1.6;
  assert.equal(collectAndCull(pool, p, 100, TUNING), 0);
});

test('geride kalan susam sayılmadan havuza döner', () => {
  const { pool, item } = poolWith(0, 90);
  assert.equal(collectAndCull(pool, createPlayer(), 100, TUNING), 0);
  assert.equal(item.active, false);
});
