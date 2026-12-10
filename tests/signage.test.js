import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ledState, busRoute } from '../src/game/signage.js';
import { TUNING } from '../src/config/tuning.js';
import { BUS_ROUTES, NEON_TEXT } from '../src/config/lines.js';
import { ZONES } from '../src/config/zones.js';
import { normalizeAds, createAdBook } from '../src/game/ads.js';
import { createAdTracker } from '../src/game/ad-slots.js';
import { createObstaclePool } from '../src/game/obstacles.js';

const cfg = { cycle: 10, adShare: 0.4 };

test('LED: döngünün başı görüntü, son %40\'ı reklam', () => {
  const out = { showAd: false, index: 0 };
  ledState(0, cfg, out);
  assert.deepEqual(out, { showAd: false, index: 0 });
  ledState(5.9, cfg, out);
  assert.equal(out.showAd, false);
  ledState(6, cfg, out);
  assert.deepEqual(out, { showAd: true, index: 0 });
  ledState(23, cfg, out);
  assert.deepEqual(out, { showAd: false, index: 2 });
});

test('hat tabelası sıra numarasıyla döner, config\'ten gelir', () => {
  assert.ok(BUS_ROUTES.length >= 4);
  assert.equal(busRoute(0, BUS_ROUTES), BUS_ROUTES[0]);
  assert.equal(busRoute(BUS_ROUTES.length + 1, BUS_ROUTES), BUS_ROUTES[1]);
  assert.equal(NEON_TEXT, 'LOVE');
});

test('Kızılay\'da LED var, Anıtkabir\'de yok', () => {
  assert.equal(ZONES.find((z) => z.id === 'kizilay').led, true);
  assert.notEqual(ZONES.find((z) => z.calm).led, true);
  assert.equal(ZONES.find((z) => z.id === 'kizilay').skyline, 'kizilay');
});

test('ekran reklam tipi kabul edilir', () => {
  const ads = normalizeAds({ ads: [{ id: 'e', zone: 'kizilay', type: 'ekran', text: 'LED' }] }, ZONES);
  assert.equal(ads.length, 1);
  assert.equal(createAdBook(ads, ZONES, '2026-12-10', 40).pick(0, 'ekran', 3).id, 'e');
});

test('LED gösterimi reklam evresine her girişte bir kez sayılır', () => {
  const book = createAdBook(normalizeAds({ ads: [{ id: 'e', zone: '*', type: 'ekran', text: 'LED' }] }, ZONES), ZONES, '2026-12-10', 40);
  const tracker = createAdTracker(book, TUNING, ZONES);
  const { cycle, adShare } = TUNING.led;
  const game = { distance: 0, zoneIndex: 0, time: 0, obstacles: createObstaclePool(1) };
  tracker.reset(1e6); // yol kenarı slotlarını dışarıda tut
  for (let t = 0; t < cycle * 3; t += 0.1) {
    game.time = t;
    tracker.update(game);
  }
  assert.deepEqual(tracker.take(), { e: 3 });
  assert.ok(adShare > 0 && adShare < 1);
  game.zoneIndex = 1; // LED'siz bölge
  game.time = cycle * 3 + cycle * (1 - adShare / 2);
  tracker.update(game);
  assert.deepEqual(tracker.take(), {});
});
