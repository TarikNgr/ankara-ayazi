import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGame, updateGame, spawnAhead } from '../src/game/game.js';
import { placeObstacle } from '../src/game/obstacles.js';
import { activatePower, rocketAltitude, createPowerState } from '../src/game/powerups.js';
import { queueAction } from '../src/game/player.js';
import { TUNING } from '../src/config/tuning.js';
import { botStep } from './helpers/bot.js';

const DT = 1 / 60;
const P = TUNING.powerups;

// Elle kurulan sahne: tohumun ürettiği her şey temizlenir, spawner uzağa itilir.
function emptyGame() {
  const game = createGame(7, 'simit', TUNING);
  for (const pool of [game.obstacles, game.collectibles, game.powerups]) {
    for (const it of pool.items) if (it.active) pool.release(it);
  }
  game.spawner.rows.nextDist = 1e9;
  game.spawner.nextPowerupDist = 1e9;
  return game;
}

function run(game, seconds) {
  const n = Math.round(seconds / DT);
  for (let i = 0; i < n && !game.crashed; i++) updateGame(game, DT, TUNING);
}

function placeItem(game, lane, dist, y) {
  const it = game.collectibles.acquire();
  it.lane = lane;
  it.x = lane * TUNING.laneWidth;
  it.dist = dist;
  it.y = y;
  it.pulled = false;
  return it;
}

test('çay: önden çarpma koşuyu bitirmez, kalkan tükenir, engel kalkar', () => {
  const game = emptyGame();
  const crowd = placeObstacle(game.obstacles, 'crowd', 0, 10);
  activatePower(game, 'tea', TUNING);
  run(game, 1);
  assert.equal(game.crashed, false);
  assert.equal(game.power.type, null);
  assert.equal(crowd.active, false);
});

test('çay: kırıldıktan sonra 1 sn dokunulmaz, sonra değil', () => {
  const game = emptyGame();
  placeObstacle(game.obstacles, 'crowd', 0, 5);
  activatePower(game, 'tea', TUNING);
  while (game.power.type === 'tea') updateGame(game, DT, TUNING);
  // Hemen arkasındaki alçak bariyer dokunulmazlık içinde.
  placeObstacle(game.obstacles, 'barrierLow', 0, game.distance + 4);
  run(game, 0.6);
  assert.equal(game.crashed, false);
  run(game, 0.6);
  placeObstacle(game.obstacles, 'barrierLow', 0, game.distance + 4);
  run(game, 1);
  assert.equal(game.crashed, true);
});

test('çay 15 sn sonunda biter', () => {
  const game = emptyGame();
  activatePower(game, 'tea', TUNING);
  run(game, 14.9);
  assert.equal(game.power.type, 'tea');
  run(game, 0.2);
  assert.equal(game.power.type, null);
});

test('çay varken ayaz alanı yavaşlatmaz', () => {
  const game = emptyGame();
  placeObstacle(game.obstacles, 'frost', 0, 5);
  activatePower(game, 'tea', TUNING);
  run(game, 1);
  assert.ok(game.slowUntil <= game.time);
});

test('kart: yan şeritteki yakın toplanabilir çekilir, uzaktaki çekilmez', () => {
  const game = emptyGame();
  placeItem(game, 1, 10, TUNING.collect.itemHeight);
  const far = placeItem(game, 1, 40, TUNING.collect.itemHeight);
  activatePower(game, 'card', TUNING);
  run(game, 0.6);
  assert.equal(game.collected, 1);
  assert.equal(far.active, true);
  assert.equal(far.x, TUNING.laneWidth);
});

test('kart süresi bitince çekim durur', () => {
  const game = emptyGame();
  activatePower(game, 'card', TUNING);
  run(game, 10.1);
  assert.equal(game.power.type, null);
  const it = placeItem(game, 1, game.distance + 10, TUNING.collect.itemHeight);
  run(game, 0.3);
  assert.equal(it.x, TUNING.laneWidth);
});

test('güneş: irtifaya çıkar, kalabalığın üstünden geçer, yola iner', () => {
  const game = emptyGame();
  activatePower(game, 'sun', TUNING);
  run(game, P.rocketAscend);
  assert.ok(Math.abs(game.player.y - P.rocketAltitude) < 0.05);
  placeObstacle(game.obstacles, 'crowd', 0, game.distance + 10);
  placeObstacle(game.obstacles, 'ankaray', 0, game.distance + 20);
  run(game, 4.7);
  assert.equal(game.crashed, false);
  assert.equal(game.power.type, null);
  run(game, 0.3);
  assert.ok(game.player.grounded);
  assert.ok(game.player.y < 0.01);
});

test('güneş: altında park otobüsü varsa üstüne iner', () => {
  const game = emptyGame();
  activatePower(game, 'sun', TUNING);
  const flight = TUNING.baseSpeed * 5;
  placeObstacle(game.obstacles, 'busParked', 0, flight - 6);
  run(game, 5.2);
  assert.equal(game.crashed, false);
  assert.ok(Math.abs(game.player.y - 2.0) < 0.01, `y=${game.player.y}`);
});

test('güneş inişi: 0,5 sn sonra engele girmek çarpmaz, 1,5 sn sonra çarpar', () => {
  const game = emptyGame();
  activatePower(game, 'sun', TUNING);
  run(game, 5.05);
  assert.equal(game.power.type, null);
  placeObstacle(game.obstacles, 'crowd', 0, game.distance + 3);
  run(game, 0.5);
  assert.equal(game.crashed, false);
  run(game, 1);
  placeObstacle(game.obstacles, 'crowd', 0, game.distance + 3);
  run(game, 0.5);
  assert.equal(game.crashed, true);
});

test('dokunulmazlık biterken vagonun içinde kalmak çarpma üretmez', () => {
  const game = emptyGame();
  activatePower(game, 'sun', TUNING);
  run(game, 5.05);
  placeObstacle(game.obstacles, 'ankaray', 0, game.distance + 1);
  run(game, 1.6); // vagon 24 m; dokunulmazlık içinde girildi, bitince hâlâ içinde
  assert.equal(game.crashed, false);
});

test('güneş: şeritte irtifada toplanabilir dizisi, çoğu toplanır', () => {
  const game = emptyGame();
  activatePower(game, 'sun', TUNING);
  const placed = game.collectibles.items.filter((i) => i.active && i.y > 3).length;
  assert.ok(placed >= 10, `placed ${placed}`);
  run(game, 5.5);
  assert.ok(game.collected >= placed * 0.8, `${game.collected}/${placed}`);
});

test('roket sırasında zıplama/kayma etkisiz, şerit değişimi çalışır', () => {
  const game = emptyGame();
  activatePower(game, 'sun', TUNING);
  run(game, 1);
  queueAction(game.player, 'up', TUNING);
  queueAction(game.player, 'down', TUNING);
  run(game, 0.1);
  assert.equal(game.player.state, 'fly');
  assert.ok(Math.abs(game.player.y - P.rocketAltitude) < 0.01);
  queueAction(game.player, 'right', TUNING);
  run(game, 0.3);
  assert.equal(game.player.lane, 1);
});

test('yeni power-up eskisinin yerine geçer', () => {
  const game = emptyGame();
  activatePower(game, 'tea', TUNING);
  run(game, 1);
  activatePower(game, 'card', TUNING);
  assert.equal(game.power.type, 'card');
  assert.equal(game.power.timeLeft, 10);
});

test('rocketAltitude: yükselme, seyir ve iniş', () => {
  const s = createPowerState();
  s.type = 'sun';
  s.duration = 5;
  s.timeLeft = 5 - P.rocketAscend / 2;
  assert.ok(Math.abs(rocketAltitude(s, TUNING, 0) - P.rocketAltitude / 2) < 1e-9);
  s.timeLeft = 2;
  assert.equal(rocketAltitude(s, TUNING, 0), P.rocketAltitude);
  s.timeLeft = P.rocketDescend / 2;
  assert.ok(Math.abs(rocketAltitude(s, TUNING, 2) - (P.rocketAltitude + 2) / 2) < 1e-9);
});

test('power-up yerden toplanır ve etkinleşir', () => {
  const game = emptyGame();
  const pu = game.powerups.acquire();
  pu.typeId = 'card';
  pu.lane = 0;
  pu.dist = 8;
  pu.y = P.itemHeight;
  run(game, 1);
  assert.equal(game.power.type, 'card');
  assert.equal(pu.active, false);
});

function powerupsAlong(seed, maxDist) {
  const game = createGame(seed, 'simit', TUNING);
  const seen = new Map();
  while (game.distance < maxDist) {
    game.distance += 2; // çarpışmasız ilerleme: yalnızca üretim incelenir
    game.prevDistance = game.distance;
    spawnAhead(game, TUNING);
    for (const p of game.powerups.items) if (p.active && !seen.has(p.dist)) seen.set(p.dist, { typeId: p.typeId, lane: p.lane, dist: p.dist });
    for (const p of game.powerups.items) if (p.active && p.dist < game.distance - 10) game.powerups.release(p);
    for (const o of game.obstacles.items) {
      if (!o.active) continue;
      for (const p of game.powerups.items) {
        if (!p.active || o.kind === 'wind' || o.lane !== p.lane) continue;
        assert.ok(p.dist < o.dist - 0.5 || p.dist > o.dist + o.length + 0.5, `seed ${seed}: ${p.typeId} içinde ${o.typeId}`);
      }
    }
    for (const o of game.obstacles.items) if (o.active && o.dist + o.length < game.distance - 10) game.obstacles.release(o);
  }
  return [...seen.values()];
}

test('spawner: power-up mesafeleri kurala uyar, engel içine düşmez, tohumla tekrarlanır', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const list = powerupsAlong(seed, 3000);
    assert.ok(list.length >= 4, `seed ${seed}: ${list.length}`);
    assert.ok(list[0].dist >= P.firstAt);
    for (let i = 1; i < list.length; i++) assert.ok(list[i].dist - list[i - 1].dist >= P.minGap - 1e-9);
  }
  assert.deepEqual(powerupsAlong(3, 2000), powerupsAlong(3, 2000));
});

test('otomatik pilot power-up\'larla da 1000 m çarpmadan koşar', () => {
  for (let seed = 1; seed <= 8; seed++) {
    const game = createGame(seed, 'simit', TUNING);
    while (!game.crashed && game.distance < 1000) {
      botStep(game, TUNING);
      updateGame(game, DT, TUNING);
    }
    assert.equal(game.crashed, false, `seed ${seed} crashed at ${Math.round(game.distance)} m`);
  }
});

test('otomatik pilot roketle başlayınca da çarpmaz', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const game = createGame(seed, 'simit', TUNING);
    let fired = false;
    while (!game.crashed && game.distance < 500) {
      if (!fired && game.distance > 80) { activatePower(game, 'sun', TUNING); fired = true; }
      botStep(game, TUNING);
      updateGame(game, DT, TUNING);
    }
    assert.equal(game.crashed, false, `seed ${seed} crashed at ${Math.round(game.distance)} m`);
  }
});

test('roket sırasında başka güç alınırsa roket biter, oyuncu havada kalmaz', () => {
  const game = emptyGame();
  activatePower(game, 'sun', TUNING);
  run(game, 1);
  activatePower(game, 'tea', TUNING);
  run(game, 2);
  assert.equal(game.power.type, 'tea');
  assert.ok(game.player.grounded, `state=${game.player.state} y=${game.player.y}`);
  assert.ok(game.player.y < 0.01);
});

test('etkiler id ile değil effect ile çalışır (yeni kalkan kaydı da korur)', async () => {
  const { POWERUP_TYPES } = await import('../src/config/powerups.js');
  POWERUP_TYPES.tea2 = { ...POWERUP_TYPES.tea, weight: 0 };
  try {
    const game = emptyGame();
    placeObstacle(game.obstacles, 'crowd', 0, 10);
    activatePower(game, 'tea2', TUNING);
    run(game, 1);
    assert.equal(game.crashed, false);
  } finally {
    delete POWERUP_TYPES.tea2;
  }
});
