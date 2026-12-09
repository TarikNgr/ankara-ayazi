import { createRng } from '../engine/rng.js';
import { createPlayer, updatePlayer, revertLane } from './player.js';
import { createSpawner, updateSpawner } from './spawner.js';
import { createCollectiblePool, collectAndCull } from './collectibles.js';
import { createObstaclePool, updateObstacles, surfaceAt, checkCollisions, frostAt } from './obstacles.js';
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
  game.pools = { collectibles: game.collectibles, obstacles: game.obstacles };
  updateSpawner(game.spawner, 0, game.speed, game.pools, game.rng, tuning);
  return game;
}

export function updateGame(game, dt, tuning) {
  if (game.crashed) return;
  const O = tuning.obstacles;
  game.time += dt;
  game.speed = speedAt(game.distance, tuning);
  game.prevDistance = game.distance;
  game.distance += game.speed * dt;
  updateObstacles(game.obstacles, game.distance, dt, tuning);

  const surfaceY = surfaceAt(game.obstacles, game.player, game.distance, tuning);
  game.surfaceY = surfaceY;
  const laneScale = game.time < game.slowUntil ? O.frostSlowFactor : 1;
  updatePlayer(game.player, dt, tuning, surfaceY, laneScale);

  const hit = checkCollisions(game.obstacles, game.player, game.distance, game.prevDistance, tuning);
  if (hit === 'crash') {
    game.crashed = true;
    game.player.state = 'crash';
    return;
  }
  if (hit === 'scrape') revertLane(game.player);
  // Yavaşlatma alana girişte bir kez başlar; spawner aralıkları bu varsayımla hesaplar
  // (çay kalkanı muafiyeti Aşama 3'te).
  const inFrost = frostAt(game.obstacles, game.distance);
  if (inFrost && !game.inFrost) game.slowUntil = game.time + O.frostSlowDuration;
  game.inFrost = inFrost;

  updateSpawner(game.spawner, game.distance, game.speed, game.pools, game.rng, tuning);
  game.collected += collectAndCull(game.collectibles, game.player, game.distance, tuning);
}
