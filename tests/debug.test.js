import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getFlags } from '../src/debug.js';

test('debug ve seed parametreleri okunur', () => {
  assert.deepEqual(getFlags('?debug=1&seed=7'), { debug: true, seed: 7 });
});

test('parametre yoksa kapalı', () => {
  assert.deepEqual(getFlags(''), { debug: false, seed: null });
});

test('geçersiz seed yok sayılır', () => {
  assert.deepEqual(getFlags('?seed=abc'), { debug: false, seed: null });
});
