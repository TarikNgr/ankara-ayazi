import { test } from 'node:test';
import assert from 'node:assert/strict';
import { detectSwipe, createSwipeTracker } from '../src/engine/input.js';

test('baskın eksene göre yön bulunur', () => {
  assert.equal(detectSwipe(40, 5, 30), 'right');
  assert.equal(detectSwipe(-40, 5, 30), 'left');
  assert.equal(detectSwipe(3, -40, 30), 'up');
  assert.equal(detectSwipe(3, 40, 30), 'down');
});

test('eşiğin altındaki hareket yok sayılır', () => {
  assert.equal(detectSwipe(20, 20, 30), null);
});

test('tracker eşik geçilince parmak kalkmadan eylem verir, bir kez', () => {
  const t = createSwipeTracker(30);
  t.start(0, 0);
  assert.equal(t.move(10, 0), null);
  assert.equal(t.move(35, 0), 'right');
  assert.equal(t.move(80, 0), null);
  t.end();
  t.start(0, 0);
  assert.equal(t.move(0, -35), 'up');
});

test('start olmadan move eylem üretmez', () => {
  const t = createSwipeTracker(30);
  assert.equal(t.move(100, 0), null);
});
