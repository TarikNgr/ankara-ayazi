import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ZONES } from '../src/config/zones.js';
import { SKYLINES } from '../src/render/skylines.js';
import { createRng } from '../src/engine/rng.js';

// Sahte 2D bağlam: her yöntemi kabul eder, tanımsız renk atanırsa (palette eksik anahtar) kaydeder.
function fakeCtx(errors) {
  const state = {};
  return new Proxy(state, {
    get(target, key) {
      if (key in target) return target[key];
      return () => ({ addColorStop() {} });
    },
    set(target, key, value) {
      if ((key === 'fillStyle' || key === 'strokeStyle') && (value === undefined || value === null)) errors.push(String(key));
      target[key] = value;
      return true;
    },
  });
}

test('her bölgenin kendine özgü silueti var', () => {
  const ids = ZONES.map((z) => z.skyline);
  assert.equal(new Set(ids).size, ZONES.length, `tekrar eden siluet: ${ids}`);
  for (const zone of ZONES) assert.equal(typeof SKYLINES[zone.skyline], 'function', zone.id);
});

test('siluetler hatasız çizilir ve palet renkleri eksiksiz', () => {
  for (const zone of ZONES) {
    for (const detail of [true, false]) {
      const errors = [];
      SKYLINES[zone.skyline](fakeCtx(errors), 390, 287, zone.palette, createRng(7), detail);
      assert.deepEqual(errors, [], `${zone.id} (detail=${detail})`);
    }
  }
});
