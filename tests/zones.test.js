import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zoneIndexAt, roundAt, zoneAt } from '../src/game/zones.js';
import { ZONES } from '../src/config/zones.js';
import { OBSTACLE_TYPES } from '../src/config/obstacles.js';
import { createRowState, createRowOut, planNextRow } from '../src/game/rows.js';
import { createGame, spawnAhead, updateGame } from '../src/game/game.js';
import { createRng } from '../src/engine/rng.js';
import { TUNING } from '../src/config/tuning.js';
import { speedAt } from '../src/game/world.js';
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
      // Anıtkabir yoluna 100 m kala sıralar oranın sade tablosundan gelebilir (taşma olmasın diye).
      const ahead = zoneAt(out.dist + 100, TUNING);
      for (let i = 0; i < out.count; i++) {
        const id = out.entries[i].typeId;
        if (OBSTACLE_TYPES[id].kind === 'ramp') continue;
        const ok = (zone.obstacleWeights[id] ?? 0) > 0 || (ahead.calm && (ahead.obstacleWeights[id] ?? 0) > 0);
        assert.ok(ok, `seed ${seed} @${Math.round(out.dist)} ${zone.id}: ${id}`);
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

test('mizahi engeller Anıtkabir yoluna taşmaz (uzunluk, rampa, karşıdan gelen dahil)', () => {
  const calmStart = (loop) => loop * LOOP + ANIT * TUNING.zoneLength;
  const allowed = new Set(Object.keys(ZONES[ANIT].obstacleWeights));
  for (let seed = 1; seed <= 300; seed++) {
    const rng = createRng(seed);
    const state = createRowState(TUNING);
    const out = createRowOut();
    while (state.nextDist < LOOP * 2) {
      planNextRow(state, 18, rng, TUNING, out);
      for (let i = 0; i < out.count; i++) {
        const e = out.entries[i];
        if (allowed.has(e.typeId)) continue;
        for (const loop of [0, 1]) {
          const end = e.dist + e.length + (OBSTACLE_TYPES[e.typeId].speed ? TUNING.obstacles.activationDistance : 0);
          assert.ok(end <= calmStart(loop) || e.dist >= calmStart(loop) + TUNING.zoneLength,
            `seed ${seed}: ${e.typeId} ${Math.round(e.dist)}..${Math.round(end)}`);
        }
      }
    }
  }
});

test('sıra aralıkları sıranın kendi mesafesindeki hıza göre (tur bonusu dahil)', () => {
  const game = createGame(4, 'simit', TUNING, LOOP - 300);
  const rows = [];
  let last = -1;
  const reach = TUNING.obstacles.reactionTime + 2 * TUNING.laneChangeDuration;
  for (let pd = LOOP - 300; pd < LOOP + 600; pd += 1) {
    game.distance = pd;
    spawnAhead(game, TUNING);
    const o = game.spawner.rowOut;
    if (o.dist !== last) {
      rows.push({ dist: o.dist, span: o.span, special: o.hasOncoming || o.count === 0 || o.entries[0].typeId === 'frost' });
      last = o.dist;
    }
  }
  let checked = 0;
  for (let i = 0; i + 1 < rows.length; i++) {
    const r = rows[i];
    if (r.special || r.dist < LOOP - 50) continue;
    const gap = rows[i + 1].dist - (r.dist + r.span);
    assert.ok(gap >= speedAt(r.dist, TUNING) * reach - 1e-6, `@${Math.round(r.dist)} gap ${gap.toFixed(2)}`);
    checked++;
  }
  assert.ok(checked > 5);
});
