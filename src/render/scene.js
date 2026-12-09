import { project } from '../engine/projection.js';
import { drawBackground } from './background.js';
import { drawRoad, drawLamps } from './road.js';
import { drawItem } from './items.js';
import { drawObstacle } from './obstacles.js';
import { drawCharacter } from './characters.js';
import { drawSnow } from './snow.js';
import { drawHitboxes } from './debug-draw.js';

const feet = { x: 0, y: 0, scale: 0 };
const body = { x: 0, y: 0, scale: 0 };

const OBSTACLE = 0;
const ITEM = 1;
const PLAYER = 2;

// Engel, susam ve oyuncu tek listede uzaktan yakına sıralanır. Liste ve sarmalayıcılar bir kez
// ayrılır; sıralama yerinde eklemeli sıralama (kareden kareye neredeyse sıralı, allocation yok).
let drawList = [];
let count = 0;

function ensureList(game) {
  const size = game.obstacles.items.length + game.collectibles.items.length + 1;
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
  drawCharacter(ctx, game.characterId, body.x, feet.y, body.y, body.scale, game.player, game.time, tuning);
}

export function drawScene(view, game, tuning, debug) {
  const { ctx, width, height } = view.canvas;
  const cam = view.cam;
  drawBackground(ctx, view.background, width, height);
  drawRoad(ctx, cam, game.distance, tuning);
  drawLamps(ctx, cam, game.distance, tuning);
  ensureList(game);
  collect(game, cam, tuning);
  sortFarToNear();
  for (let i = 0; i < count; i++) {
    const e = drawList[i];
    if (e.type === OBSTACLE) drawObstacle(ctx, cam, e.ref, game.distance, game.time, tuning);
    else if (e.type === ITEM) drawItem(ctx, cam, e.ref, game.distance, game.time, tuning);
    else drawPlayer(ctx, cam, game, tuning);
  }
  drawSnow(ctx, view.snow);
  if (debug) drawHitboxes(ctx, cam, game, tuning);
}
