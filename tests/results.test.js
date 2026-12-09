import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeScore, applyRunResult, pickEndMessage } from '../src/game/results.js';
import { defaultSave } from '../src/engine/storage.js';
import { CHARACTERS } from '../src/config/characters.js';
import { END_MESSAGES } from '../src/config/lines.js';
import { TUNING } from '../src/config/tuning.js';

test('skor = tam metre + toplanan × 10', () => {
  assert.equal(computeScore(123.9, 5, TUNING), 173);
});

test('yeni rekor kaydedilir', () => {
  const save = { ...defaultSave(), bestScore: 100 };
  const r = applyRunResult(save, 150, 0, CHARACTERS);
  assert.equal(r.isNewRecord, true);
  assert.equal(r.save.bestScore, 150);
});

test('düşük skor rekoru bozmaz', () => {
  const r = applyRunResult({ ...defaultSave(), bestScore: 100 }, 50, 0, CHARACTERS);
  assert.equal(r.isNewRecord, false);
  assert.equal(r.save.bestScore, 100);
});

test('toplam puan 100\'ü geçince kedi açılır, bir kez duyurulur', () => {
  const r1 = applyRunResult({ ...defaultSave(), totalPoints: 95 }, 10, 10, CHARACTERS);
  assert.equal(r1.save.totalPoints, 105);
  assert.deepEqual(r1.newlyUnlocked, ['kedi']);
  const r2 = applyRunResult(r1.save, 10, 1, CHARACTERS);
  assert.deepEqual(r2.newlyUnlocked, []);
});

test('girdi kayıt değiştirilmez', () => {
  const save = defaultSave();
  applyRunResult(save, 500, 400, CHARACTERS);
  assert.deepEqual(save, defaultSave());
});

test('bitiş mesajı bir öncekinden farklı seçilir', () => {
  assert.equal(pickEndMessage(['a', 'b'], 0, () => 0), 1);
  assert.equal(pickEndMessage(['a'], 0, () => 0.9), 0);
  for (let i = 0; i < 50; i++) {
    const idx = pickEndMessage(END_MESSAGES, 3, Math.random);
    assert.notEqual(idx, 3);
    assert.ok(idx >= 0 && idx < END_MESSAGES.length);
  }
});

test('en az 10 bitiş mesajı var, "Game Over" yok, bir kısmı ayaz temalı', () => {
  assert.ok(END_MESSAGES.length >= 10);
  assert.ok(END_MESSAGES.every((m) => !/game over/i.test(m)));
  assert.ok(END_MESSAGES.filter((m) => /ayaz|soğuk|üşü|buz/i.test(m)).length >= 3);
});

test('önceki mesaj yokken ilk mesaj da seçilebilir', () => {
  assert.equal(pickEndMessage(['a', 'b', 'c'], -1, () => 0), 0);
  assert.equal(pickEndMessage(['a', 'b', 'c'], -1, () => 0.99), 2);
});
