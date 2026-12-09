import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPool } from '../src/engine/pool.js';

test('havuz dolunca acquire null döner, büyümez', () => {
  const pool = createPool(() => ({}), 2);
  assert.ok(pool.acquire());
  assert.ok(pool.acquire());
  assert.equal(pool.acquire(), null);
  assert.equal(pool.items.length, 2);
});

test('release edilen nesne tekrar verilir', () => {
  const pool = createPool(() => ({}), 1);
  const a = pool.acquire();
  pool.release(a);
  assert.equal(a.active, false);
  assert.equal(pool.acquire(), a);
  assert.equal(a.active, true);
});

test('releaseAll hepsini pasifler', () => {
  const pool = createPool(() => ({}), 3);
  pool.acquire(); pool.acquire();
  pool.releaseAll();
  assert.ok(pool.items.every((o) => o.active === false));
});
