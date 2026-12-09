import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getFlags } from '../src/debug.js';

test('debug ve seed parametreleri okunur', () => {
  assert.deepEqual(getFlags('?debug=1&seed=7'), { debug: true, seed: 7, zone: null });
});

test('parametre yoksa kapalı', () => {
  assert.deepEqual(getFlags(''), { debug: false, seed: null, zone: null });
});

test('geçersiz seed yok sayılır', () => {
  assert.deepEqual(getFlags('?seed=abc'), { debug: false, seed: null, zone: null });
});

test('zone yalnızca debug modunda okunur', () => {
  assert.equal(getFlags('?debug=1&zone=7').zone, 7);
  assert.equal(getFlags('?zone=7').zone, null);
  assert.equal(getFlags('?debug=1&zone=x').zone, null);
});
