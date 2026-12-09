import { test } from 'node:test';
import assert from 'node:assert/strict';
import { speedAt } from '../src/game/world.js';
import { TUNING } from '../src/config/tuning.js';

const close = (a, b) => Math.abs(a - b) < 1e-9;

test('hız her 500 m\'de %5 artar', () => {
  assert.equal(speedAt(0, TUNING), 14);
  assert.equal(speedAt(499, TUNING), 14);
  assert.ok(close(speedAt(500, TUNING), 14.7));
});

test('hız başlangıcın 2,2 katını geçmez', () => {
  assert.ok(close(speedAt(1e6, TUNING), 30.8));
});

test('her turda hız %10 bonus alır, sınır aynı kalır', () => {
  const expected = Math.min(14 * 2.2, 14 * Math.pow(1.05, 12) * 1.1);
  assert.ok(close(speedAt(6400, TUNING), expected));
  assert.ok(speedAt(6400, TUNING) > speedAt(6399, TUNING));
});
