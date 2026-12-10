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
import { updateCameraLift } from './camera.js';
import { zoneIndexAt, roundAt } from './zones.js';
import { createEvents, resetEvents, recordPlayerEvents, detectNearMiss } from './events.js';

// Tek bir koşunun durumu. DOM'a dokunmaz: Node'da test edilebilir ve debug'da tohumla tekrarlanabilir.
// startDistance: debug'da (?zone=N) koşu bir bölgenin başından başlar.
export function createGame(seed, characterId, tuning, startDistance = 0) {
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
    distance: startDistance,
    prevDistance: startDistance,
    speed: tuning.baseSpeed,
    collected: 0,
    time: 0,
    crashed: false,
    slowUntil: 0,
    surfaceY: 0,
    cameraLift: 0, // kameranın taban yüksekliğe eklenen kısmı (m)
    cameraGround: 0,
    inFrost: false,
    events: createEvents(),
    zoneIndex: zoneIndexAt(startDistance, tuning),
    round: roundAt(startDistance, tuning),
    laneChangedAt: -Infinity,
    onPlatform: false,
    // Önceki karenin sonundaki oyuncu durumu: hareketler (queueAction) kareler arasında
    // uygulandığı için olaylar buna göre çıkarılır.
    lastState: 'run',
    lastLane: 0,
    lastGrounded: true,
    lastVy: 0,
  };
  game.spawner.rows.nextDist += startDistance;
  game.spawner.nextPowerupDist += startDistance;
  game.speed = speedAt(startDistance, tuning);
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
    game.events.shieldBreak = true;
    game.obstacles.release(game.obstacles.lastCrash);
    game.power.type = null;
    game.power.timeLeft = 0;
    game.power.invulnUntil = game.time + tuning.powerups.shieldInvuln;
    return;
  }
  game.crashed = true;
  game.events.crash = true;
  game.player.state = 'crash';
}

// Yavaşlatma alana girişte bir kez başlar; spawner aralıkları bu varsayımla hesaplar.
// Çay ayaza karşı ısıtır: kalkan varken yavaşlatma başlamaz.
function updateFrost(game, tuning) {
  const inFrost = frostAt(game.obstacles, game.distance);
  if (inFrost && !game.inFrost) {
    game.events.frost = true;
    if (effectOf(game.power) !== 'shield') game.slowUntil = game.time + tuning.obstacles.frostSlowDuration;
  }
  game.inFrost = inFrost;
}

// Bölge/tur değişimi ve otobüs/vagon üstüne konma; olaylar yalnızca geçiş karesinde.
function updatePlaceEvents(game, tuning) {
  const e = game.events;
  const zone = zoneIndexAt(game.distance, tuning);
  if (zone !== game.zoneIndex) {
    game.zoneIndex = zone;
    e.zone = zone;
  }
  const round = roundAt(game.distance, tuning);
  if (round !== game.round) {
    game.round = round;
    e.round = true;
  }
  const p = game.player;
  const onPlatform = p.grounded && game.surfaceY >= tuning.obstacles.busTopHeight;
  if (onPlatform && !game.onPlatform) e.busTop = true;
  game.onPlatform = onPlatform;
}

export function updateGame(game, dt, tuning) {
  resetEvents(game.events);
  if (game.crashed) return;
  const p = game.player;
  game.time += dt;
  game.speed = speedAt(game.distance, tuning);
  game.prevDistance = game.distance;
  game.distance += game.speed * dt;
  updateObstacles(game.obstacles, game.distance, dt, tuning);
  updatePower(game, dt, tuning);
  movePlayer(game, dt, tuning);
  updateCameraLift(game, dt, tuning);
  recordPlayerEvents(game.events, p, game.lastState, game.lastLane, game.lastGrounded, game.lastVy);
  game.lastVy = p.vy;
  game.lastState = p.state;
  game.lastLane = p.lane;
  game.lastGrounded = p.grounded;
  if (game.events.lane) game.laneChangedAt = game.time;

  const hit = checkCollisions(game.obstacles, game.player, game.distance, game.prevDistance, tuning, isInvulnerable(game));
  resolveHit(game, hit, tuning);
  if (game.crashed) return;
  if (detectNearMiss(game, tuning)) game.events.nearMiss = true;
  updateFrost(game, tuning);
  updatePlaceEvents(game, tuning);

  const picked = pickupPowerups(game.powerups, game.player, game.distance, tuning);
  if (picked) {
    activatePower(game, picked, tuning);
    game.events.powerup = picked;
  }
  if (effectOf(game.power) === 'magnet') applyMagnet(game.collectibles, game.player, game.distance, dt, tuning);

  spawnAhead(game, tuning);
  const got = collectAndCull(game.collectibles, game.player, game.distance, tuning);
  game.collected += got;
  game.events.collect = got;
}
