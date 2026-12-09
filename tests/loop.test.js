import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clampDt } from '../src/engine/loop.js';

test('uzun aradan sonra dt 1/30 ile sınırlanır', () => {
  assert.equal(clampDt(5, 1 / 30), 1 / 30);
});

test('negatif dt sıfıra çekilir', () => {
  assert.equal(clampDt(-1, 1 / 30), 0);
});

test('normal dt aynen geçer', () => {
  assert.equal(clampDt(0.016, 1 / 30), 0.016);
});
