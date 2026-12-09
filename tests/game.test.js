import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGame, updateGame } from '../src/game/game.js';
import { TUNING } from '../src/config/tuning.js';
import { botStep } from './helpers/bot.js';

const DT = 1 / 60;

test('bir saniyede başlangıç hızıyla ilerlenir', () => {
  const game = createGame(5, 'simit', TUNING);
  for (let i = 0; i < 60; i++) updateGame(game, DT, TUNING);
  assert.ok(Math.abs(game.distance - TUNING.baseSpeed) < 1e-6);
});

test('hiç dokunmayan oyuncu er ya da geç çarpar, sonra mesafe artmaz', () => {
  for (let seed = 1; seed <= 5; seed++) {
    const game = createGame(seed, 'simit', TUNING);
    while (!game.crashed && game.distance < 2000) updateGame(game, DT, TUNING);
    assert.equal(game.crashed, true, `seed ${seed}`);
    const d = game.distance;
    updateGame(game, DT, TUNING);
    assert.equal(game.distance, d);
  }
});

test('otomatik pilot adil yolda 1000 m çarpmadan koşar', () => {
  for (let seed = 1; seed <= 5; seed++) {
    const game = createGame(seed, 'simit', TUNING);
    while (!game.crashed && game.distance < 1000) {
      botStep(game, TUNING);
      updateGame(game, DT, TUNING);
    }
    assert.equal(game.crashed, false, `seed ${seed} crashed at ${Math.round(game.distance)} m`);
    assert.ok(game.collected > 0);
  }
});

test('ayaz alanına girince şerit geçişi yavaşlar', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const game = createGame(seed, 'simit', TUNING);
    while (!game.crashed && game.distance < 1500) {
      botStep(game, TUNING);
      updateGame(game, DT, TUNING);
      if (game.slowUntil > game.time) return;
    }
  }
  assert.fail('hiçbir tohumda ayaz alanına girilmedi');
});

test('ayaz yavaşlatması alana girişte bir kez başlar, içindeyken uzamaz', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const game = createGame(seed, 'simit', TUNING);
    let entered = -1;
    while (!game.crashed && game.distance < 1500) {
      botStep(game, TUNING);
      updateGame(game, DT, TUNING);
      if (entered < 0 && game.slowUntil > 0) entered = game.time;
      if (entered >= 0) {
        // Girişten sonraki ilk 1 sn içinde slowUntil sabit kalmalı (alan 15 m, < 1 sn).
        if (game.time - entered < 1) assert.ok(game.slowUntil <= entered + TUNING.obstacles.frostSlowDuration + 1e-9);
        else return;
      }
    }
  }
  assert.fail('ayaz alanına girilmedi');
});
