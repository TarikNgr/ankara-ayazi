import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGame, updateGame } from '../src/game/game.js';
import { TUNING } from '../src/config/tuning.js';

test('bir saniyede başlangıç hızıyla ilerlenir', () => {
  const game = createGame(5, 'simit', TUNING);
  for (let i = 0; i < 60; i++) updateGame(game, 1 / 60, TUNING);
  assert.ok(Math.abs(game.distance - TUNING.baseSpeed) < 1e-6);
});

test('susamın şeridinde koşan oyuncu onu toplar', () => {
  const game = createGame(5, 'simit', TUNING);
  const target = game.collectibles.items
    .filter((o) => o.active && o.y === TUNING.collect.itemHeight)
    .sort((a, b) => a.dist - b.dist)[0];
  game.player.lane = target.lane;
  game.player.fromLane = target.lane;
  while (game.distance < target.dist + 1) updateGame(game, 1 / 60, TUNING);
  assert.ok(game.collected >= 1);
  assert.equal(target.active, false);
});
