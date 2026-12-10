import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createObstaclePool, placeObstacle, updateObstacles, surfaceAt, checkCollisions, frostAt,
} from '../src/game/obstacles.js';
import { createPlayer } from '../src/game/player.js';
import { TUNING } from '../src/config/tuning.js';
import { OBSTACLE_TYPES } from '../src/config/obstacles.js';
import { ZONES } from '../src/config/zones.js';

function setup(typeId, lane, dist, height) {
  const pool = createObstaclePool(8);
  const o = placeObstacle(pool, typeId, lane, dist, height);
  return { pool, o };
}
const check = (pool, p, pd, prev = pd) => checkCollisions(pool, p, pd, prev, TUNING);

test('yerdeki oyuncu alçak bariyere önden çarpar', () => {
  const { pool } = setup('barrierLow', 0, 100);
  const p = createPlayer();
  assert.equal(check(pool, p, 99), null);
  assert.equal(check(pool, p, 100.1, 99), 'crash');
});

test('zıplamış oyuncu alçak bariyerin üstünden geçer', () => {
  const { pool } = setup('barrierLow', 0, 100);
  const p = createPlayer();
  p.y = 1.2;
  assert.equal(check(pool, p, 99), null);
  assert.equal(check(pool, p, 100.3, 99), null);
});

test('kayan oyuncu yüksek tabelanın altından geçer, ayaktaki çarpar', () => {
  const a = setup('barrierHigh', 0, 100);
  const sliding = createPlayer();
  sliding.state = 'slide';
  check(a.pool, sliding, 99);
  assert.equal(check(a.pool, sliding, 100.3, 99), null);
  const b = setup('barrierHigh', 0, 100);
  const standing = createPlayer();
  check(b.pool, standing, 99);
  assert.equal(check(b.pool, standing, 100.3, 99), 'crash');
});

test('kalabalığın yanına şerit değiştirmek sürtünmedir, geri itilince tekrarlamaz', () => {
  const { pool } = setup('crowd', 1, 100);
  const p = createPlayer();
  assert.equal(check(pool, p, 101), null);
  p.x = 1.5;
  assert.equal(check(pool, p, 101.1, 101), 'scrape');
  p.x = 1.0;
  assert.equal(check(pool, p, 101.2, 101.1), null);
  p.x = 0;
  assert.equal(check(pool, p, 101.3, 101.2), null);
});

test('otobüsün önüne yerden çarpmak biter, yeterince yüksekten konulur', () => {
  const a = setup('busParked', 0, 100);
  const ground = createPlayer();
  check(a.pool, ground, 99.6);
  assert.equal(check(a.pool, ground, 100.1, 99.6), 'crash');
  const b = setup('busParked', 0, 100);
  const high = createPlayer();
  high.y = 1.75;
  check(b.pool, high, 99.6);
  assert.equal(check(b.pool, high, 100.1, 99.6), null);
  assert.equal(surfaceAt(b.pool, high, 100.1, TUNING), 2.0);
});

test('kuğunun üstüne yukarıdan inmek çarpmadır', () => {
  const { pool } = setup('swan', 0, 100);
  const p = createPlayer();
  p.y = 1.5;
  assert.equal(check(pool, p, 100.5), null);
  p.y = 0.5;
  assert.equal(check(pool, p, 100.6, 100.5), 'crash');
});

test('yüksek hızda ince engelin içinden geçilemez (süpürme)', () => {
  const { pool } = setup('barrierLow', 0, 100);
  const p = createPlayer();
  check(pool, p, 99);
  assert.equal(check(pool, p, 101.03, 99.0), 'crash');
});

test('rampa ortasında yüzey yarı yükseklik, yandan girmek sürtünme', () => {
  const { pool } = setup('ramp', 1, 100, 3.2);
  const p = createPlayer();
  p.x = 2;
  p.y = 1.6;
  assert.ok(Math.abs(surfaceAt(pool, p, 105, TUNING) - 1.6) < 1e-9);
  const b = setup('ramp', 1, 100, 3.2);
  const side = createPlayer();
  assert.equal(check(b.pool, side, 105), null);
  side.x = 1.5;
  assert.equal(check(b.pool, side, 105.1, 105), 'scrape');
});

test('karşıdan gelen otobüs aktivasyon mesafesine kadar bekler, sonra 8 m/sn gelir', () => {
  const { pool, o } = setup('busOncoming', 0, 200);
  for (let i = 0; i < 60; i++) updateObstacles(pool, 0, 1 / 60, TUNING);
  assert.equal(o.dist, 200);
  for (let i = 0; i < 60; i++) updateObstacles(pool, 150, 1 / 60, TUNING);
  assert.ok(Math.abs(o.dist - 192) < 1e-6);
});

test('geride kalan engel havuza döner', () => {
  const { pool, o } = setup('barrierLow', 0, 100);
  updateObstacles(pool, 120, 1 / 60, TUNING);
  assert.equal(o.active, false);
});

test('ayaz alanı içinde frostAt true, dışında false, çarpışma üretmez', () => {
  const { pool } = setup('frost', 0, 100);
  const p = createPlayer();
  assert.equal(frostAt(pool, 105), true);
  assert.equal(frostAt(pool, 120), false);
  check(pool, p, 99);
  assert.equal(check(pool, p, 101, 99), null);
});

test('placeObstacle ardışık sıra numarası verir ve reklam gösterimini sıfırlar', async () => {
  const { createObstaclePool, placeObstacle } = await import('../src/game/obstacles.js');
  const pool = createObstaclePool(4);
  const a = placeObstacle(pool, 'busParked', 0, 10);
  a.adSeen = true;
  pool.release(a);
  const b = placeObstacle(pool, 'busParked', 0, 20);
  assert.equal(a, b);
  assert.equal(b.serial, 2);
  assert.equal(b.adSeen, false);
});

// Metro, Ankaray ile aynı kurallardadır (zıplanamaz, rampadan çıkılır); yalnızca görünüşü farklı.
test('metro treni Ankaray ile aynı ölçü ve kurallarda', () => {
  const { ankaray, metro } = OBSTACLE_TYPES;
  assert.ok(metro, 'metro tanımlı');
  for (const key of ['kind', 'length', 'height', 'width', 'rampChance', 'blocking']) assert.equal(metro[key], ankaray[key], key);
});

test('trenler gerçek hatlarına göre bölgelerde çıkar', () => {
  const w = (id) => ZONES.find((z) => z.id === id).obstacleWeights;
  assert.ok(w('kizilay').ankaray > 0 && w('kizilay').metro > 0);
  assert.ok(w('ulus').metro > 0);
  assert.equal(w('tunali').ankaray, undefined); // Tunalı'dan raylı hat geçmez
  assert.equal(w('anitkabir').metro, undefined);
});
