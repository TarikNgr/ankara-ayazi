import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRowState, createRowOut, planNextRow } from '../src/game/rows.js';
import { createRng } from '../src/engine/rng.js';
import { OBSTACLE_TYPES } from '../src/config/obstacles.js';
import { TUNING } from '../src/config/tuning.js';

const LIMIT = 3000;
const O = TUNING.obstacles;

function generate(seed, speed, limit = LIMIT) {
  const rng = createRng(seed);
  const state = createRowState(TUNING);
  const out = createRowOut();
  const rows = [];
  while (state.nextDist < limit) {
    planNextRow(state, speed, rng, TUNING, out);
    const entries = [];
    for (let i = 0; i < out.count; i++) entries.push({ ...out.entries[i] });
    rows.push({ dist: out.dist, span: out.span, oncoming: out.hasOncoming, entries });
  }
  return rows;
}

function blockingIntervals(rows) {
  const list = [];
  for (const row of rows) {
    for (const e of row.entries) {
      if (!e.blocking) continue;
      // Karşıdan gelen otobüs oyuncuyla sıra konumunda buluşur; şeridi oradan itibaren kapatır.
      const start = e.typeId === 'busOncoming' ? row.dist : e.dist;
      list.push({ lane: e.lane, start, end: e.dist + e.length });
    }
  }
  return list;
}

const SEEDS = 300;
for (const speed of [TUNING.baseSpeed, TUNING.baseSpeed * TUNING.maxSpeedMultiplier]) {
  test(`her sırada en az bir geçilebilir şerit (hız ${speed})`, () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const rows = generate(seed, speed);
      const blocks = blockingIntervals(rows);
      for (const row of rows) {
        if (row.entries.some((e) => e.typeId === 'frost')) continue;
        let passable = 0;
        for (let lane = -1; lane <= 1; lane++) {
          const blocked = blocks.some((b) => b.lane === lane && b.start <= row.dist && row.dist < b.end);
          if (!blocked) passable++;
        }
        assert.ok(passable >= 1, `seed ${seed} row ${row.dist}`);
      }
    }
  });

  test(`sıralar arası tepki mesafesi korunur (hız ${speed})`, () => {
    const minGap = speed * (O.reactionTime + 2 * TUNING.laneChangeDuration);
    for (let seed = 1; seed <= SEEDS; seed++) {
      const rows = generate(seed, speed);
      for (let k = 1; k < rows.length; k++) {
        const gap = rows[k].dist - (rows[k - 1].dist + rows[k - 1].span);
        assert.ok(gap >= minGap - 1e-9, `seed ${seed} k ${k} gap ${gap}`);
      }
    }
  });

  test(`karşıdan gelen otobüsün şeridinde başka engel yok (hız ${speed})`, () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const rows = generate(seed, speed);
      const all = rows.flatMap((r) => r.entries.map((e) => ({ ...e, rowDist: r.dist })));
      for (const bus of all.filter((e) => e.typeId === 'busOncoming')) {
        const start = bus.rowDist;
        const end = bus.dist + bus.length;
        for (const e of all) {
          if (e === bus || e.lane !== bus.lane || e.typeId === 'frost') continue;
          assert.ok(e.dist + e.length <= start || e.dist >= end, `seed ${seed}`);
        }
      }
    }
  });

  test(`platform bitişinden sonra alçak/yüksek engel için iniş payı var (hız ${speed})`, () => {
    const clearance = speed * O.landingClearance;
    for (let seed = 1; seed <= SEEDS; seed++) {
      const all = generate(seed, speed).flatMap((r) => r.entries);
      const platforms = all.filter((e) => OBSTACLE_TYPES[e.typeId].kind === 'platform');
      for (const e of all) {
        const kind = OBSTACLE_TYPES[e.typeId].kind;
        if (kind !== 'low' && kind !== 'high') continue;
        for (const p of platforms) {
          if (p.lane !== e.lane) continue;
          const end = p.dist + p.length;
          if (e.dist >= p.dist) assert.ok(e.dist >= end + clearance - 1e-9, `seed ${seed}`);
        }
      }
    }
  });
}

test('rampasız vagon engelleyicidir, rampalı vagonun hemen önünde rampa vardır', () => {
  let ramped = 0;
  let bare = 0;
  for (let seed = 1; seed <= SEEDS; seed++) {
    for (const row of generate(seed, TUNING.baseSpeed)) {
      for (const e of row.entries.filter((x) => x.typeId === 'ankaray' || x.typeId === 'metro')) {
        const ramp = row.entries.find((x) => x.typeId === 'ramp' && x.lane === e.lane);
        if (ramp) {
          ramped++;
          assert.equal(e.blocking, false);
          assert.equal(ramp.dist + ramp.length, e.dist);
          assert.equal(ramp.height, OBSTACLE_TYPES[e.typeId].height);
        } else {
          bare++;
          assert.equal(e.blocking, true);
        }
      }
    }
  }
  assert.ok(ramped > 0 && bare > 0);
});

test('her engel tipi üretilebiliyor', () => {
  const seen = new Set();
  for (let seed = 1; seed <= 50; seed++) for (const r of generate(seed, 14, 6400)) for (const e of r.entries) seen.add(e.typeId);
  for (const id of Object.keys(OBSTACLE_TYPES)) assert.ok(seen.has(id), id);
});

test('aynı tohum aynı sıra dizisini üretir', () => {
  assert.deepEqual(generate(42, 14), generate(42, 14));
});

test('ayaz yavaşlatması süresince her sıra aralığı yavaş şerit geçişine göre hesaplanır', () => {
  const speed = TUNING.baseSpeed * TUNING.maxSpeedMultiplier;
  const slowGap = speed * (O.reactionTime + 2 * TUNING.laneChangeDuration * O.frostSlowFactor);
  let checked = 0;
  for (let seed = 1; seed <= SEEDS; seed++) {
    const rows = generate(seed, speed);
    let slowEnd = -Infinity;
    for (let k = 0; k < rows.length - 1; k++) {
      const row = rows[k];
      if (row.entries.some((e) => e.typeId === 'frost')) slowEnd = Math.max(slowEnd, row.dist + speed * O.frostSlowDuration);
      if (row.dist < slowEnd) {
        const gap = rows[k + 1].dist - (row.dist + row.span);
        assert.ok(gap >= slowGap - 1e-9, `seed ${seed} k ${k} gap ${gap}`);
        checked++;
      }
    }
  }
  assert.ok(checked > 0);
});
