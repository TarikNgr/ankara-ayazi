import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zoneIndexAt, roundAt, zoneAt } from '../src/game/zones.js';
import { ZONES } from '../src/config/zones.js';
import { OBSTACLE_TYPES } from '../src/config/obstacles.js';
import { createRowState, createRowOut, planNextRow } from '../src/game/rows.js';
import { createGame, spawnAhead, updateGame } from '../src/game/game.js';
import { createRng } from '../src/engine/rng.js';
import { TUNING } from '../src/config/tuning.js';
import { botStep } from './helpers/bot.js';

const ANIT = ZONES.findIndex((z) => z.id === 'anitkabir');
const LOOP = TUNING.zoneLength * ZONES.length;

test('sekiz bölge, Anıtkabir sonda ve sakin', () => {
  assert.equal(ZONES.length, 8);
  assert.equal(ZONES[0].id, 'kizilay');
  assert.equal(ANIT, 7);
  const a = ZONES[ANIT];
  assert.equal(a.powerups, false);
  assert.equal(a.lines, false);
  assert.equal(a.calm, true);
  assert.deepEqual(Object.keys(a.obstacleWeights).sort(), ['fenceLow', 'frost', 'stoneBarrier']);
  for (const z of ZONES) for (const id of Object.keys(z.obstacleWeights)) assert.ok(OBSTACLE_TYPES[id], `${z.id}: ${id}`);
});

test('mesafeden bölge ve tur', () => {
  assert.equal(zoneIndexAt(-5, TUNING), 0);
  assert.equal(zoneIndexAt(0, TUNING), 0);
  assert.equal(zoneIndexAt(799.9, TUNING), 0);
  assert.equal(zoneIndexAt(800, TUNING), 1);
  assert.equal(zoneIndexAt(6399, TUNING), 7);
  assert.equal(zoneIndexAt(6400, TUNING), 0);
  assert.equal(roundAt(6399, TUNING), 0);
  assert.equal(roundAt(6400, TUNING), 1);
  assert.equal(zoneAt(900, TUNING).id, ZONES[1].id);
});

test('her sıranın tipleri o sıranın bölgesinden gelir', () => {
  for (let seed = 1; seed <= 50; seed++) {
    const rng = createRng(seed);
    const state = createRowState(TUNING);
    const out = createRowOut();
    while (state.nextDist < LOOP * 2) {
      planNextRow(state, 18, rng, TUNING, out);
      const zone = zoneAt(out.dist, TUNING);
      for (let i = 0; i < out.count; i++) {
        const id = out.entries[i].typeId;
        if (OBSTACLE_TYPES[id].kind === 'ramp') continue;
        assert.ok((zone.obstacleWeights[id] ?? 0) > 0, `seed ${seed} @${Math.round(out.dist)} ${zone.id}: ${id}`);
      }
    }
  }
});

test('Anıtkabir yolunda power-up yok', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const game = createGame(seed, 'simit', TUNING);
    while (game.distance < LOOP + 100) {
      game.distance += 2;
      spawnAhead(game, TUNING);
      for (const p of game.powerups.items) {
        if (!p.active) continue;
        assert.notEqual(zoneIndexAt(p.dist, TUNING), ANIT, `seed ${seed}: ${p.dist}`);
        if (p.dist < game.distance - 10) game.powerups.release(p);
      }
      for (const o of game.obstacles.items) if (o.active && o.dist + o.length < game.distance - 10) game.obstacles.release(o);
      for (const c of game.collectibles.items) if (c.active && c.dist < game.distance - 10) game.collectibles.release(c);
    }
  }
});

test('otomatik pilot bir turu (bölge sınırları dahil) çarpmadan koşar', () => {
  for (let seed = 1; seed <= 5; seed++) {
    const game = createGame(seed, 'simit', TUNING);
    while (!game.crashed && game.distance < LOOP + 600) {
      botStep(game, TUNING);
      updateGame(game, 1 / 60, TUNING);
    }
    assert.equal(game.crashed, false, `seed ${seed} crashed at ${Math.round(game.distance)} m`);
  }
});
