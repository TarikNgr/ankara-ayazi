import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCamera, resizeCamera, project } from '../src/engine/projection.js';
import { TUNING } from '../src/config/tuning.js';

function camAt(w = 400, h = 800) {
  const cam = createCamera();
  resizeCamera(cam, w, h, TUNING.camera);
  return cam;
}

test('uzaklık arttıkça ölçek küçülür ve nokta ufka yaklaşır', () => {
  const cam = camAt();
  const near = {}, far = {};
  assert.ok(project(cam, 0, 0, 5, near));
  assert.ok(project(cam, 0, 0, 50, far));
  assert.ok(far.scale < near.scale);
  assert.ok(far.y < near.y && far.y > cam.horizonY);
});

test('kamera yakın düzleminin önündeki nokta çizilmez', () => {
  const cam = camAt();
  assert.equal(project(cam, 0, 0, TUNING.camera.nearZ, {}), false);
});

test('x=0 ekran ortasına düşer', () => {
  const cam = camAt();
  const out = {};
  project(cam, 0, 1, 10, out);
  assert.equal(out.x, cam.cx);
});

test('yeniden boyutlanınca ufuk ve merkez yeni boyuttan hesaplanır', () => {
  const cam = camAt(400, 800);
  resizeCamera(cam, 600, 1000, TUNING.camera);
  assert.equal(cam.cx, 300);
  assert.equal(cam.horizonY, 1000 * TUNING.camera.horizonRatio);
  assert.equal(cam.focal, 600 * TUNING.camera.focalFactor);
});
