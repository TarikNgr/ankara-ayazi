import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createLineDirector, parseHighlight } from '../src/game/line-director.js';
import { LINES, END_MESSAGES_CALM } from '../src/config/lines.js';
import { ZONES } from '../src/config/zones.js';
import { TUNING } from '../src/config/tuning.js';

const KIZILAY = ZONES[0];
const ANIT = ZONES.find((z) => z.id === 'anitkabir');

test('replik araları en az minGap', () => {
  const d = createLineDirector(LINES, TUNING);
  assert.ok(d.request('start', null, 0, KIZILAY, Math.random));
  assert.equal(d.request('nearMiss', null, 3, KIZILAY, Math.random), null);
  assert.ok(d.request('nearMiss', null, 4.1, KIZILAY, Math.random));
});

test('aynı replik arka arkaya gelmez', () => {
  const d = createLineDirector(LINES, TUNING);
  let last = null;
  for (let i = 0; i < 200; i++) {
    const line = d.request('idle', null, i * 5, KIZILAY, Math.random);
    assert.notEqual(line, last);
    last = line;
  }
});

test('Anıtkabir yolunda replik yok', () => {
  const d = createLineDirector(LINES, TUNING);
  for (const key of ['start', 'nearMiss', 'busTop', 'newRecord', 'idle']) {
    assert.equal(d.request(key, null, 100, ANIT, Math.random), null);
  }
  assert.equal(d.request('zoneEnter', 'anitkabir', 100, ANIT, Math.random), null);
});

test('alt anahtarlı olaylar (bölge, power-up)', () => {
  const d = createLineDirector(LINES, TUNING);
  assert.ok(LINES.zoneEnter.ulus.includes(d.request('zoneEnter', 'ulus', 0, ZONES[1], Math.random)));
  assert.ok(LINES.powerup.tea.includes(d.request('powerup', 'tea', 10, KIZILAY, Math.random)));
  assert.equal(d.request('powerup', 'yok', 20, KIZILAY, Math.random), null);
});

test('vurgu ayrıştırma', () => {
  assert.deepEqual(parseHighlight('Orta *açılın*!'), [
    { text: 'Orta ', hot: false }, { text: 'açılın', hot: true }, { text: '!', hot: false },
  ]);
  assert.deepEqual(parseHighlight('düz'), [{ text: 'düz', hot: false }]);
});

test('replik havuzu kuralları', () => {
  let total = 0;
  const walk = (v) => (Array.isArray(v) ? (total += v.length) : Object.values(v).forEach(walk));
  walk(LINES);
  assert.ok(total >= 40, `toplam ${total}`);
  for (const key of ['start', 'zoneEnter', 'powerup', 'nearMiss', 'busTop', 'newRecord', 'idle']) assert.ok(LINES[key], key);
  const ids = new Set(ZONES.map((z) => z.id));
  for (const id of Object.keys(LINES.zoneEnter)) assert.ok(ids.has(id), id);
  assert.equal(LINES.zoneEnter.anitkabir, undefined);
  assert.ok(END_MESSAGES_CALM.length >= 3);
  for (const m of END_MESSAGES_CALM) assert.ok(!m.includes('*'));
});
