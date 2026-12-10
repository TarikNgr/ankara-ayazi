import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TUNING } from '../src/config/tuning.js';
import { ZONES } from '../src/config/zones.js';
import { signDist, signSide, billboardDist, buildingDist, slotDist, slotRange, createAdTracker, mergeImpressions } from '../src/game/ad-slots.js';
import { createAdBook, normalizeAds } from '../src/game/ads.js';
import { createObstaclePool, placeObstacle } from '../src/game/obstacles.js';

const lamp = TUNING.world.lampSpacing;

test('tabela iki lambanın ortasında ve sıralı', () => {
  let prev = -Infinity;
  for (let i = 0; i < 50; i++) {
    const d = signDist(i, TUNING);
    assert.equal(d % lamp, lamp / 2);
    assert.ok(d > prev);
    prev = d;
  }
  assert.notEqual(signSide(0), signSide(1));
});

test('pano ve bina aralıkları config\'ten', () => {
  const a = TUNING.ads;
  assert.equal(billboardDist(2, TUNING), 2 * a.billboardSpacing + a.billboardOffset);
  assert.equal(buildingDist(3, TUNING), 3 * a.buildingSpacing + a.buildingOffset);
  assert.equal(slotDist('pano', 2, TUNING), billboardDist(2, TUNING));
});

test('slotRange aralıktaki indeksleri verir', () => {
  const out = { first: 0, last: 0 };
  slotRange('pano', 0, 1000, TUNING, out);
  assert.deepEqual(out, { first: 0, last: 1 });
  slotRange('tabela', 100, 400, TUNING, out);
  for (let i = out.first; i <= out.last; i++) {
    const d = signDist(i, TUNING);
    assert.ok(d >= 100 && d <= 400, `i=${i} d=${d}`);
  }
  assert.ok(signDist(out.first - 1, TUNING) < 100);
  assert.ok(signDist(out.last + 1, TUNING) > 400);
});

function bookWith(ads) {
  return createAdBook(normalizeAds({ ads }, ZONES), ZONES, '2026-12-10', 40);
}

function fakeGame(distance) {
  return { distance, obstacles: createObstaclePool(4) };
}

const ALL = [
  { id: 't', zone: '*', type: 'tabela', text: 'T' },
  { id: 'p', zone: '*', type: 'pano', text: 'P' },
  { id: 'b', zone: '*', type: 'bina', text: 'B' },
  { id: 'o', zone: '*', type: 'otobus', text: 'O' },
];

test('gösterim: aynı slot bir kez sayılır, take sayacı sıfırlar', () => {
  const tracker = createAdTracker(bookWith(ALL), TUNING);
  const game = fakeGame(0);
  tracker.update(game);
  const first = tracker.take();
  assert.ok(first.t >= 1);
  tracker.update(game);
  assert.deepEqual(tracker.take(), {});
  game.distance = 200;
  tracker.update(game);
  assert.ok(tracker.take().t >= 1);
});

test('gösterim: varsayılan metin sayılmaz', () => {
  const tracker = createAdTracker(bookWith([]), TUNING);
  tracker.update(fakeGame(0));
  assert.deepEqual(tracker.take(), {});
});

test('gösterim: Anıtkabir bölgesindeki slotlar sayılmaz', () => {
  const calm = ZONES.findIndex((z) => z.calm);
  const start = calm * TUNING.zoneLength;
  const tracker = createAdTracker(bookWith(ALL), TUNING);
  const game = fakeGame(start);
  tracker.reset(start);
  // Önceki bölgede kalan slotları geç: yalnızca bölgenin içindekiler kalsın.
  game.distance = start + 10;
  tracker.reset(start + 10 + TUNING.camera.drawDistance);
  game.distance = start + 400;
  tracker.update(game);
  assert.deepEqual(tracker.take(), {});
});

test('gösterim: otobüs görüş mesafesine girince bir kez sayılır', () => {
  const tracker = createAdTracker(bookWith(ALL.filter((a) => a.type === 'otobus')), TUNING);
  const game = fakeGame(0);
  const bus = placeObstacle(game.obstacles, 'busParked', 0, 300);
  tracker.update(game);
  assert.deepEqual(tracker.take(), {});
  game.distance = 300 - TUNING.camera.drawDistance;
  tracker.update(game);
  tracker.update(game);
  assert.deepEqual(tracker.take(), { o: 1 });
  assert.equal(bus.adSeen, true);
});

test('sponsor gösterimi ve kayda ekleme', () => {
  const tracker = createAdTracker(bookWith([]), TUNING);
  tracker.countSponsor({ id: 's' });
  tracker.countSponsor(null);
  const save = { adImpressions: { s: 2 } };
  mergeImpressions(save, tracker.take());
  assert.deepEqual(save.adImpressions, { s: 3 });
});

test('reklam sonradan yüklenirse önce görülen otobüs yeni kitapla sayılır', () => {
  const game = fakeGame(0);
  placeObstacle(game.obstacles, 'busParked', 0, 50);
  createAdTracker(bookWith([]), TUNING).update(game);
  const tracker = createAdTracker(bookWith(ALL.filter((a) => a.type === 'otobus')), TUNING);
  tracker.update(game);
  assert.deepEqual(tracker.take(), { o: 1 });
});

test('Object prototipindeki adlarla çakışan id kaydı bozmaz', () => {
  const book = bookWith([{ id: 'constructor', zone: '*', type: 'tabela', text: 'X' }]);
  const tracker = createAdTracker(book, TUNING);
  tracker.update(fakeGame(0));
  const save = { adImpressions: {} };
  mergeImpressions(save, tracker.take());
  assert.equal(typeof save.adImpressions.constructor, 'number');
  assert.ok(save.adImpressions.constructor >= 1);
});
