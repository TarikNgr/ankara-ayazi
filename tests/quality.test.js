import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFpsSampler, shouldDowngrade } from '../src/quality.js';
import { TUNING } from '../src/config/tuning.js';

function feed(dt, seconds) {
  const s = createFpsSampler(TUNING.quality.autoSeconds);
  for (let t = 0; t < seconds; t += dt) s.add(dt);
  return s;
}

test('5 sn boyunca 30 FPS → düşük kaliteye geç', () => {
  assert.equal(shouldDowngrade(feed(1 / 30, 5.1), 'high', TUNING), true);
});

test('60 FPS → geçme', () => {
  assert.equal(shouldDowngrade(feed(1 / 60, 5.1), 'high', TUNING), false);
});

test('zaten düşükse ya da 5 sn dolmadıysa geçme', () => {
  assert.equal(shouldDowngrade(feed(1 / 30, 5.1), 'low', TUNING), false);
  assert.equal(shouldDowngrade(feed(1 / 30, 3), 'high', TUNING), false);
});

test('örnekleyici 5 sn dolunca ortalamayı sabitler', () => {
  const s = feed(1 / 30, 5.1);
  const avg = s.average;
  for (let i = 0; i < 100; i++) s.add(1 / 60);
  assert.equal(s.average, avg);
});

test('sekme dönüşü gibi uzun kare boşlukları örneğe katılmaz', () => {
  const s = createFpsSampler(TUNING.quality.autoSeconds, TUNING.quality.maxSampleDt);
  s.add(3);
  assert.equal(s.done, false);
  for (let t = 0; t < 5.1; t += 1 / 60) s.add(1 / 60);
  assert.ok(s.average > 55);
});
