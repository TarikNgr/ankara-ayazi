import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGame, updateGame } from '../src/game/game.js';
import { placeObstacle } from '../src/game/obstacles.js';
import { queueAction } from '../src/game/player.js';
import { TUNING } from '../src/config/tuning.js';

const DT = 1 / 60;

function emptyGame(start = 0) {
  const game = createGame(7, 'simit', TUNING, start);
  for (const pool of [game.obstacles, game.collectibles, game.powerups]) {
    for (const it of pool.items) if (it.active) pool.release(it);
  }
  game.spawner.rows.nextDist = 1e9;
  game.spawner.nextPowerupDist = 1e9;
  return game;
}

// Koşturur ve verilen olayın görüldüğü kare sayısını döner.
function count(game, seconds, pred) {
  let n = 0;
  for (let i = 0; i < Math.round(seconds / DT) && !game.crashed; i++) {
    updateGame(game, DT, TUNING);
    if (pred(game.events)) n++;
  }
  return n;
}

test('başlangıç mesafesi verilebilir; bölge ve tur oradan hesaplanır', () => {
  const game = createGame(3, 'simit', TUNING, 800 * 3);
  assert.equal(game.distance, 2400);
  assert.equal(game.zoneIndex, 3);
  assert.ok(game.obstacles.items.some((o) => o.active && o.dist > 2400));
});

test('zıplama ve şerit değişimi olay üretir', () => {
  const game = emptyGame();
  queueAction(game.player, 'up', TUNING);
  updateGame(game, DT, TUNING);
  assert.equal(game.events.jump, true);
  updateGame(game, DT, TUNING);
  assert.equal(game.events.jump, false);
  queueAction(game.player, 'right', TUNING);
  updateGame(game, DT, TUNING);
  assert.equal(game.events.lane, true);
});

test('bölge ve tur geçişi bir kez olay üretir', () => {
  const game = emptyGame(790);
  assert.equal(count(game, 2, (e) => e.zone === 1), 1);
  const g2 = emptyGame(6390);
  assert.equal(count(g2, 2, (e) => e.round), 1);
  assert.equal(g2.round, 1);
});

test('otobüs üstüne çıkış bir kez busTop üretir', () => {
  const game = emptyGame();
  placeObstacle(game.obstacles, 'ramp', 0, 5, 2.0);
  placeObstacle(game.obstacles, 'busParked', 0, 15);
  assert.equal(count(game, 2.5, (e) => e.busTop), 1);
});

test('engelin şeridinden son anda çıkmak kıl payı sayılır', () => {
  const game = emptyGame();
  placeObstacle(game.obstacles, 'crowd', 0, 20);
  count(game, 1.2, () => false);
  queueAction(game.player, 'right', TUNING);
  assert.equal(count(game, 1, (e) => e.nearMiss), 1);
  assert.equal(game.crashed, false);
});

test('erken şerit değiştirmek kıl payı sayılmaz', () => {
  const game = emptyGame();
  placeObstacle(game.obstacles, 'crowd', 0, 20);
  queueAction(game.player, 'right', TUNING);
  assert.equal(count(game, 2, (e) => e.nearMiss), 0);
});

test('toplama sayısı ve çarpma olayı', () => {
  const game = emptyGame();
  const it = game.collectibles.acquire();
  Object.assign(it, { lane: 0, x: 0, dist: 5, y: TUNING.collect.itemHeight, pulled: false });
  assert.equal(count(game, 1, (e) => e.collect === 1), 1);
  placeObstacle(game.obstacles, 'crowd', 0, game.distance + 5);
  count(game, 1, () => false);
  assert.equal(game.events.crash, true);
});

test('inişte tampondan uygulanan zıplama da olay üretir', () => {
  const game = emptyGame();
  queueAction(game.player, 'up', TUNING);
  count(game, TUNING.jumpDuration - 0.1, () => false);
  queueAction(game.player, 'up', TUNING); // havada: tampona alınır
  assert.equal(count(game, 0.3, (e) => e.jump), 1);
});
