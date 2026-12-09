import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRng } from '../src/engine/rng.js';

test('aynı tohum aynı diziyi üretir', () => {
  const a = createRng(42), b = createRng(42);
  for (let i = 0; i < 20; i++) assert.equal(a.next(), b.next());
});

test('farklı tohum farklı dizi üretir', () => {
  assert.notEqual(createRng(1).next(), createRng(2).next());
});

test('next() [0,1) aralığında kalır', () => {
  const r = createRng(7);
  for (let i = 0; i < 1000; i++) {
    const v = r.next();
    assert.ok(v >= 0 && v < 1);
  }
});

test('int(min,max) iki ucu da kapsar', () => {
  const r = createRng(3);
  const seen = new Set();
  for (let i = 0; i < 1000; i++) seen.add(r.int(0, 2));
  assert.deepEqual([...seen].sort(), [0, 1, 2]);
});

test('pick diziden eleman seçer', () => {
  const r = createRng(5);
  assert.ok(['a', 'b'].includes(r.pick(['a', 'b'])));
});
