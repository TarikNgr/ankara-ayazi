import { test } from 'node:test';
import assert from 'node:assert/strict';
import { detectSwipe, createSwipeTracker, isControlTarget, attachInput } from '../src/engine/input.js';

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
  t.start(1, 0, 0);
  assert.equal(t.move(1, 10, 0), null);
  assert.equal(t.move(1, 35, 0), 'right');
  assert.equal(t.move(1, 80, 0), null);
  t.end(1);
  t.start(2, 0, 0);
  assert.equal(t.move(2, 0, -35), 'up');
});

test('start olmadan move eylem üretmez', () => {
  const t = createSwipeTracker(30);
  assert.equal(t.move(1, 100, 0), null);
});

test('ikinci parmak takip edilen hareketi sıfırlamaz, tetiklemez', () => {
  const t = createSwipeTracker(30);
  t.start(1, 100, 500);
  t.start(2, 300, 500); // ikinci başparmak ekrana konur
  assert.equal(t.move(1, 105, 500), null); // ilk parmağın küçük kayması sol eylem üretmemeli
  assert.equal(t.move(2, 360, 500), null); // takip edilmeyen parmak eylem üretmez
  assert.equal(t.move(1, 140, 500), 'right');
});

test('başka parmağın kalkması süren kaydırmayı bitirmez', () => {
  const t = createSwipeTracker(30);
  t.start(1, 0, 0);
  t.end(2);
  assert.equal(t.move(1, 0, 40), 'down');
});

test('ateşlenmiş hareket ikinci parmak gelince tekrar ateşlenmez', () => {
  const t = createSwipeTracker(30);
  t.start(1, 0, 0);
  assert.equal(t.move(1, 40, 0), 'right');
  t.start(2, 200, 0);
  assert.equal(t.move(1, 120, 0), null);
});

test('buton üstünde başlayan dokunuş kaydırma sayılmaz', () => {
  assert.equal(isControlTarget({ closest: (sel) => (sel === 'button' ? {} : null) }), true);
  assert.equal(isControlTarget({ closest: () => null }), false);
  assert.equal(isControlTarget(null), false);
});

// Bilgisayarda test için yön tuşları debug olmadan da çalışır (telefonda klavye yok, zararsız).
test('yön tuşları debug olmadan da hareket üretir', () => {
  const listeners = {};
  const fakeTarget = () => ({ addEventListener(type, fn) { listeners[type] = fn; }, removeEventListener(type) { delete listeners[type]; } });
  const prevWindow = globalThis.window;
  globalThis.window = fakeTarget();
  try {
    const actions = [];
    const detach = attachInput(fakeTarget(), (a) => actions.push(a), { threshold: 30 });
    for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'x']) listeners.keydown({ key, preventDefault() {} });
    assert.deepEqual(actions, ['left', 'right', 'up', 'down']);
    detach();
    assert.equal(listeners.keydown, undefined);
  } finally {
    globalThis.window = prevWindow;
  }
});

test('basılı tutulan tuş tekrar etmez, kısayollar ve büyük harf WASD doğru işlenir', () => {
  const listeners = {};
  const fakeTarget = () => ({ addEventListener(type, fn) { listeners[type] = fn; }, removeEventListener() {} });
  const prevWindow = globalThis.window;
  globalThis.window = fakeTarget();
  try {
    const actions = [];
    let prevented = 0;
    attachInput(fakeTarget(), (a) => actions.push(a), { threshold: 30 });
    const key = (k, extra = {}) => listeners.keydown({ key: k, repeat: false, preventDefault() { prevented++; }, ...extra });
    key('ArrowUp');
    key('ArrowUp', { repeat: true });
    key('d', { ctrlKey: true });
    key('ArrowLeft', { altKey: true });
    key('W');
    assert.deepEqual(actions, ['up', 'up']);
    assert.equal(prevented, 2);
  } finally {
    globalThis.window = prevWindow;
  }
});
