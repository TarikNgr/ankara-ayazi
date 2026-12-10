import { project } from '../engine/projection.js';
import { drawRoad, drawLamps } from './road.js';
import { drawItem, drawPowerupItem } from './items.js';
import { drawObstacle } from './obstacles.js';
import { drawCharacter } from './characters.js';
import { drawSnow } from './snow.js';
import { drawRoadsideAds, drawBackAdsBetween, drawBusAd } from './ad-props.js';
import { drawRoadsideBack, drawRoadsideProps } from './roadside.js';
import { drawKizilayLive } from './skyline-kizilay.js';
import { ZONES } from '../config/zones.js';
import { drawHitboxes } from './debug-draw.js';
import { CHARACTERS } from '../config/characters.js';
import { isInvulnerable } from '../game/game.js';
import { effectOf } from '../game/powerups.js';

const feet = { x: 0, y: 0, scale: 0 };
const body = { x: 0, y: 0, scale: 0 };

const OBSTACLE = 0;
const ITEM = 1;
const PLAYER = 2;
const POWERUP = 3;

// Karakter → toplanabilir türü; her karede arama yapılmasın diye bir kez kurulur.
const COLLECTIBLE_OF = {};
for (const c of CHARACTERS) COLLECTIBLE_OF[c.id] = c.collectibleId;

// Güç efektleri: tek nesne her karede yeniden doldurulur.
const fx = { shield: false, invulnBlink: false, rocket: false, magnet: false };

// Engel, susam ve oyuncu tek listede uzaktan yakına sıralanır. Liste ve sarmalayıcılar bir kez
// ayrılır; sıralama yerinde eklemeli sıralama (kareden kareye neredeyse sıralı, allocation yok).
let drawList = [];
let count = 0;

function ensureList(game) {
  const size = game.obstacles.items.length + game.collectibles.items.length + game.powerups.items.length + 1;
  if (drawList.length >= size) return;
  drawList = [];
  for (let i = 0; i < size; i++) drawList.push({ type: 0, ref: null, key: 0 });
}

function push(type, ref, key) {
  const e = drawList[count++];
  e.type = type;
  e.ref = ref;
  e.key = key;
}

// Engeller arka uçlarına göre sıralanır: kamera yolun ortasından baktığı için görünen yüzler
// (ön, iç yan, üst) hep kamera tarafında kalır; böylece üstündeki susamlar ve oyuncu,
// yanındaki şeritteki nesneler engelden sonra (önde) çizilir.
function obstacleKey(o, playerDist, cam) {
  return o.dist - playerDist + cam.playerZ + o.length;
}

function isBusType(typeId) {
  return typeId === 'busParked' || typeId === 'busOncoming';
}

function collect(game, cam, tuning) {
  count = 0;
  const far = tuning.camera.drawDistance;
  const obs = game.obstacles.items;
  for (let i = 0; i < obs.length; i++) {
    const o = obs[i];
    if (!o.active) continue;
    const key = obstacleKey(o, game.distance, cam);
    if (key - o.length <= far) push(OBSTACLE, o, key);
  }
  const items = game.collectibles.items;
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    if (!it.active) continue;
    const z = it.dist - game.distance + cam.playerZ;
    if (z <= far && z > cam.nearZ) push(ITEM, it, z);
  }
  const pus = game.powerups.items;
  for (let i = 0; i < pus.length; i++) {
    const it = pus[i];
    if (!it.active) continue;
    const z = it.dist - game.distance + cam.playerZ;
    if (z <= far && z > cam.nearZ) push(POWERUP, it, z);
  }
  push(PLAYER, game.player, cam.playerZ);
}

function sortFarToNear() {
  for (let i = 1; i < count; i++) {
    const e = drawList[i];
    let j = i - 1;
    while (j >= 0 && drawList[j].key < e.key) {
      drawList[j + 1] = drawList[j];
      j--;
    }
    drawList[j + 1] = e;
  }
}

function drawPlayer(ctx, cam, game, tuning) {
  project(cam, game.player.x, game.player.y, cam.playerZ, body);
  // Gölge oyuncunun altındaki yüzeye (yol ya da otobüs üstü) düşer.
  project(cam, game.player.x, game.player.grounded ? game.player.y : game.surfaceY ?? 0, cam.playerZ, feet);
  const effect = effectOf(game.power);
  fx.shield = effect === 'shield';
  fx.magnet = effect === 'magnet';
  fx.rocket = effect === 'rocket';
  fx.invulnBlink = !fx.rocket && isInvulnerable(game);
  drawCharacter(ctx, game.characterId, body.x, feet.y, body.y, body.scale, game.player, game.time, tuning, fx);
}

// Canlı siluet katmanları (siluet türüne göre). Kapanış her karede yeniden üretilmesin diye
// gereken referanslar modül düzeyinde tutulur.
const LIVE = { kizilay: drawKizilayLive };
const liveRef = { view: null, game: null, tuning: null };

function drawLive(ctx, zoneIndex, alpha) {
  const zone = ZONES[zoneIndex];
  const fn = LIVE[zone.skyline];
  if (!fn) return;
  const { view, game, tuning } = liveRef;
  fn(ctx, view.canvas.width, view.cam.horizonY, zone.palette, alpha, game.time, view.ads, zoneIndex, tuning, view.quality !== 'low');
}

// Yol kenarı bölütlerinin arasına reklam dekoru; kapanış her karede üretilmesin diye modül düzeyinde.
function drawBackAds(ctx, d0, d1) {
  const { view, game, tuning } = liveRef;
  drawBackAdsBetween(ctx, view.cam, game, view, tuning, d0, d1);
}

export function drawScene(view, game, tuning, debug) {
  const { ctx, width, height } = view.canvas;
  const cam = view.cam;
  // Kamera bastığı yüzeyi (otobüs/vagon üstü) ve roketi izler; hesap game/camera.js'te.
  cam.height = tuning.camera.height + game.cameraLift;
  view.backdrops.ensure(game.zoneIndex, game.time, view, view.quality !== 'low', tuning.colors, tuning.defaultSeed);
  liveRef.view = view;
  liveRef.game = game;
  liveRef.tuning = tuning;
  view.backdrops.draw(ctx, width, height, game.time, drawLive);
  const detail = view.quality !== 'low';
  drawRoad(ctx, cam, game.distance, tuning);
  drawRoadsideBack(ctx, cam, game.distance, tuning, detail, drawBackAds);
  drawRoadsideProps(ctx, cam, game.distance, tuning, detail);
  drawLamps(ctx, cam, game.distance, tuning);
  drawRoadsideAds(ctx, cam, game, view, tuning);
  ensureList(game);
  collect(game, cam, tuning);
  sortFarToNear();
  for (let i = 0; i < count; i++) {
    const e = drawList[i];
    if (e.type === OBSTACLE) {
      drawObstacle(ctx, cam, e.ref, game.distance, game.time, tuning);
      if (e.ref.serial && isBusType(e.ref.typeId)) drawBusAd(ctx, cam, e.ref, game, view, tuning);
    }
    else if (e.type === ITEM) drawItem(ctx, cam, e.ref, game.distance, game.time, tuning, COLLECTIBLE_OF[game.characterId]);
    else if (e.type === POWERUP) drawPowerupItem(ctx, cam, e.ref, game.distance, game.time, tuning);
    else drawPlayer(ctx, cam, game, tuning);
  }
  drawSnow(ctx, view.snow);
  if (debug) drawHitboxes(ctx, cam, game, tuning);
}
