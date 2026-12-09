import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPlayer, queueAction, updatePlayer, revertLane } from '../src/game/player.js';
import { TUNING } from '../src/config/tuning.js';

const STEP = 1 / 120;
function advance(p, seconds, surfaceY = 0, laneScale = 1) {
  for (let t = 0; t < seconds - 1e-9; t += STEP) updatePlayer(p, STEP, TUNING, surfaceY, laneScale);
}

test('sağa kaydırınca 0,15 sn sonra sağ şeritte', () => {
  const p = createPlayer();
  queueAction(p, 'right', TUNING);
  advance(p, 0.16);
  assert.equal(p.lane, 1);
  assert.ok(Math.abs(p.x - TUNING.laneWidth) < 1e-9);
});

test('en sağ şeritte sağa kaydırma yok sayılır, tamponlanmaz', () => {
  const p = createPlayer();
  queueAction(p, 'right', TUNING);
  advance(p, 0.2);
  queueAction(p, 'right', TUNING);
  assert.equal(p.lane, 1);
  assert.equal(p.buffered, null);
});

test('geçiş sırasında gelen hareketlerden yalnızca sonuncusu tamponda kalır', () => {
  const p = createPlayer();
  queueAction(p, 'right', TUNING);
  queueAction(p, 'left', TUNING);
  queueAction(p, 'up', TUNING); // up hemen uygulanabilir, tampona girmez
  queueAction(p, 'left', TUNING);
  assert.equal(p.buffered, 'left');
  advance(p, 0.4);
  assert.equal(p.lane, 0);
  assert.equal(p.buffered, null);
});

test('zıplama tepesi jumpHeight, 0,65 sn sonra yerde koşar', () => {
  const p = createPlayer();
  queueAction(p, 'up', TUNING);
  advance(p, 0.325);
  assert.ok(Math.abs(p.y - TUNING.jumpHeight) < 0.02);
  advance(p, 0.33);
  assert.equal(p.state, 'run');
  assert.equal(p.y, 0);
});

test('havada aşağı kaydırma hızlı indirir', () => {
  const p = createPlayer();
  queueAction(p, 'up', TUNING);
  advance(p, 0.2);
  queueAction(p, 'down', TUNING);
  assert.equal(p.state, 'fall');
  advance(p, 0.15);
  assert.equal(p.state, 'run');
  assert.equal(p.y, 0);
});

test('aşağı kaydırınca 0,65 sn kayar', () => {
  const p = createPlayer();
  queueAction(p, 'down', TUNING);
  assert.equal(p.state, 'slide');
  advance(p, 0.66);
  assert.equal(p.state, 'run');
});

test('kayarken yukarı kaydırma zıplatır', () => {
  const p = createPlayer();
  queueAction(p, 'down', TUNING);
  advance(p, 0.1);
  queueAction(p, 'up', TUNING);
  assert.equal(p.state, 'jump');
});

test('havadayken yukarı tamponlanır, inişte tekrar zıplar', () => {
  const p = createPlayer();
  queueAction(p, 'up', TUNING);
  advance(p, 0.3);
  queueAction(p, 'up', TUNING);
  assert.equal(p.buffered, 'up');
  advance(p, 0.4);
  assert.equal(p.state, 'jump');
  assert.equal(p.buffered, null);
});

test('zıplarken şerit değiştirilebilir', () => {
  const p = createPlayer();
  queueAction(p, 'up', TUNING);
  queueAction(p, 'left', TUNING);
  advance(p, 0.2);
  assert.equal(p.lane, -1);
  assert.equal(p.state, 'jump');
});

test('zıplayıp 2 m yüksekliğindeki yüzeye konar', () => {
  const p = createPlayer();
  queueAction(p, 'up', TUNING);
  advance(p, 0.05);
  advance(p, 1, 2);
  assert.equal(p.y, 2);
  assert.equal(p.grounded, true);
  assert.equal(p.state, 'run');
});

test('yüzeyin ucundan çıkınca düşer ve yola iner', () => {
  const p = createPlayer();
  p.y = 2;
  advance(p, 0.02, 2);
  advance(p, 0.02, 0);
  assert.equal(p.grounded, false);
  advance(p, 1, 0);
  assert.equal(p.y, 0);
  assert.equal(p.grounded, true);
});

test('rampada yüzeyi izleyerek yükselir', () => {
  const p = createPlayer();
  let surface = 0;
  for (let i = 0; i < 40; i++) {
    surface += 0.05;
    updatePlayer(p, STEP, TUNING, surface, 1);
  }
  assert.ok(Math.abs(p.y - 2) < 1e-9);
  assert.equal(p.grounded, true);
});

test('ayaz yavaşlatmasında şerit geçişi iki kat sürer', () => {
  const p = createPlayer();
  queueAction(p, 'right', TUNING);
  advance(p, 0.16, 0, 2);
  assert.ok(p.laneT < 1);
  advance(p, 0.16, 0, 2);
  assert.ok(Math.abs(p.x - TUNING.laneWidth) < 1e-9);
});

test('revertLane oyuncuyu eski şeridine geri götürür', () => {
  const p = createPlayer();
  queueAction(p, 'right', TUNING);
  advance(p, 0.05);
  revertLane(p);
  assert.equal(p.lane, 0);
  advance(p, 0.16);
  assert.ok(Math.abs(p.x) < 1e-9);
  assert.equal(p.laneT, 1);
});

test('revertLane anında konum sıçramaz', () => {
  const p = createPlayer();
  queueAction(p, 'right', TUNING);
  advance(p, 0.03);
  const before = p.x;
  revertLane(p);
  updatePlayer(p, 0, TUNING, 0, 1);
  assert.ok(Math.abs(p.x - before) < 1e-6, `${before} → ${p.x}`);
});
