import { createRng } from '../engine/rng.js';
import { createPlayer, updatePlayer } from './player.js';
import { createSpawner, updateSpawner } from './spawner.js';
import { createCollectiblePool, collectAndCull } from './collectibles.js';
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
    distance: 0,
    speed: tuning.baseSpeed,
    collected: 0,
    time: 0,
  };
  updateSpawner(game.spawner, 0, game.speed, game.collectibles, game.rng, tuning);
  return game;
}

export function updateGame(game, dt, tuning) {
  game.time += dt;
  game.speed = speedAt(game.distance, tuning);
  game.distance += game.speed * dt;
  updatePlayer(game.player, dt, tuning);
  updateSpawner(game.spawner, game.distance, game.speed, game.collectibles, game.rng, tuning);
  game.collected += collectAndCull(game.collectibles, game.player, game.distance, tuning);
}
