import { createRng } from '../engine/rng.js';
import { createPlayer, updatePlayer, revertLane } from './player.js';
import { createSpawner, updateSpawner } from './spawner.js';
import { createCollectiblePool, collectAndCull } from './collectibles.js';
import { createObstaclePool, updateObstacles, surfaceAt, checkCollisions, frostAt } from './obstacles.js';
import {
  createPowerupPool, createPowerState, pickupPowerups, activatePower, updatePower,
  isRocket, rocketAltitude, applyMagnet, effectOf,
} from './powerups.js';
import { speedAt } from './world.js';

// Tek bir koşunun durumu. DOM'a dokunmaz: Node'da test edilebilir ve debug'da tohumla tekrarlanabilir.
export function createGame(seed, characterId, tuning) {
  const game = {
    seed,
    characterId,
    rng: createRng(seed),
    player: createPlayer(),
    spawner: createSpawner(tuning),
    collectibles: createCollectiblePool(tuning.collect.poolSize),
    obstacles: createObstaclePool(tuning.obstacles.poolSize),
    powerups: createPowerupPool(tuning.powerups.poolSize),
    power: createPowerState(),
    pools: null,
    distance: 0,
    prevDistance: 0,
    speed: tuning.baseSpeed,
    collected: 0,
    time: 0,
    crashed: false,
    slowUntil: 0,
    surfaceY: 0,
    inFrost: false,
  };
  game.pools = { collectibles: game.collectibles, obstacles: game.obstacles, powerups: game.powerups };
  spawnAhead(game, tuning);
  return game;
}

export function spawnAhead(game, tuning) {
  updateSpawner(game.spawner, game.distance, game.speed, game.pools, game.rng, tuning);
}

export function isInvulnerable(game) {
  return game.time < game.power.invulnUntil || isRocket(game.power);
}

function movePlayer(game, dt, tuning) {
  const p = game.player;
  const shielded = effectOf(game.power) === 'shield';
  const laneScale = game.time < game.slowUntil && !shielded ? tuning.obstacles.frostSlowFactor : 1;
  game.surfaceY = surfaceAt(game.obstacles, p, game.distance, tuning);
  updatePlayer(p, dt, tuning, game.surfaceY, laneScale);
  if (isRocket(game.power)) {
    // İniş hedefi: altındaki en yüksek yüzey (yol ya da otobüs/vagon üstü), basamak sınırı olmadan.
    const under = surfaceAt(game.obstacles, p, game.distance, tuning, Infinity);
    p.y = rocketAltitude(game.power, tuning, under);
  }
}

// Çarpma sonucu güce göre süzülür: dokunulmazken yok sayılır, çay kalkanı bir çarpmayı yutar.
function resolveHit(game, hit, tuning) {
  if (hit === 'scrape') {
    revertLane(game.player);
    return;
  }
  if (hit !== 'crash') return;
  if (effectOf(game.power) === 'shield') {
    game.obstacles.release(game.obstacles.lastCrash);
    game.power.type = null;
    game.power.timeLeft = 0;
    game.power.invulnUntil = game.time + tuning.powerups.shieldInvuln;
    return;
  }
  game.crashed = true;
  game.player.state = 'crash';
}

// Yavaşlatma alana girişte bir kez başlar; spawner aralıkları bu varsayımla hesaplar.
// Çay ayaza karşı ısıtır: kalkan varken yavaşlatma başlamaz.
function updateFrost(game, tuning) {
  const inFrost = frostAt(game.obstacles, game.distance);
  if (inFrost && !game.inFrost && effectOf(game.power) !== 'shield') {
    game.slowUntil = game.time + tuning.obstacles.frostSlowDuration;
  }
  game.inFrost = inFrost;
}

export function updateGame(game, dt, tuning) {
  if (game.crashed) return;
  game.time += dt;
  game.speed = speedAt(game.distance, tuning);
  game.prevDistance = game.distance;
  game.distance += game.speed * dt;
  updateObstacles(game.obstacles, game.distance, dt, tuning);
  updatePower(game, dt, tuning);
  movePlayer(game, dt, tuning);

  const hit = checkCollisions(game.obstacles, game.player, game.distance, game.prevDistance, tuning, isInvulnerable(game));
  resolveHit(game, hit, tuning);
  if (game.crashed) return;
  updateFrost(game, tuning);

  const picked = pickupPowerups(game.powerups, game.player, game.distance, tuning);
  if (picked) activatePower(game, picked, tuning);
  if (effectOf(game.power) === 'magnet') applyMagnet(game.collectibles, game.player, game.distance, dt, tuning);

  spawnAhead(game, tuning);
  game.collected += collectAndCull(game.collectibles, game.player, game.distance, tuning);
}
