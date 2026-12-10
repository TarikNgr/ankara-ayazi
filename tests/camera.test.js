import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TUNING } from '../src/config/tuning.js';
import { updateCameraLift } from '../src/game/camera.js';

function fakeGame(y, grounded) {
  return { cameraLift: 0, cameraGround: 0, power: null, player: { y, grounded } };
}

function run(game, seconds) {
  for (let t = 0; t < seconds; t += 1 / 60) updateCameraLift(game, 1 / 60, TUNING);
}

test('yerde kamera yükselmez', () => {
  const g = fakeGame(0, true);
  run(g, 1);
  assert.equal(g.cameraLift, 0);
});

test('vagon üstünde kamera yumuşakça oyuncuyla yükselir', () => {
  const g = fakeGame(3.2, true);
  updateCameraLift(g, 1 / 60, TUNING);
  assert.ok(g.cameraLift > 0 && g.cameraLift < 0.3, `ilk kare sıçramamalı: ${g.cameraLift}`);
  run(g, 1.5);
  const target = 3.2 * TUNING.camera.followRatio;
  assert.ok(Math.abs(g.cameraLift - target) < 0.05, `${g.cameraLift} ≈ ${target}`);
});

test('zıplarken kamera zıplamayı izlemez', () => {
  const g = fakeGame(2, false);
  run(g, 0.5);
  assert.equal(g.cameraLift, 0);
});

test('otobüsten inince kamera yere döner', () => {
  const g = fakeGame(2, true);
  run(g, 1.5);
  g.player.y = 0;
  run(g, 1.5);
  assert.ok(g.cameraLift < 0.05);
});

import { createPowerState } from '../src/game/powerups.js';

function rocketGame(lift, ground, y, timeLeft) {
  const power = createPowerState();
  power.type = 'sun';
  power.duration = 5;
  power.timeLeft = timeLeft;
  return { cameraLift: lift, cameraGround: ground, power, player: { y, grounded: false } };
}

test('otobüs üstünde roket başlarken kamera bir karede düşmez', () => {
  const g = rocketGame(1.8, 2, 0.05, 5);
  updateCameraLift(g, 1 / 60, TUNING);
  assert.ok(g.cameraLift > 1.5, `${g.cameraLift}`);
});

test('roket vagon üstüne inerken kamera aşağı dalmaz', () => {
  const g = rocketGame(3.0, 0, 3.25, 0.02);
  updateCameraLift(g, 1 / 60, TUNING);
  assert.ok(g.cameraLift > 2.8, `${g.cameraLift}`);
});
