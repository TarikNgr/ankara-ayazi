import { project } from '../engine/projection.js';
import { drawBackground } from './background.js';
import { drawRoad, drawLamps } from './road.js';
import { drawItems } from './items.js';
import { drawCharacter } from './characters.js';
import { drawSnow } from './snow.js';
import { drawHitboxes } from './debug-draw.js';

const feet = { x: 0, y: 0, scale: 0 };
const body = { x: 0, y: 0, scale: 0 };

// Çizim sırası arkadan öne: gökyüzü → yol → lambalar → uzak susamlar → oyuncu → yakın susamlar → kar.
export function drawScene(view, game, tuning, debug) {
  const { ctx, width, height } = view.canvas;
  const cam = view.cam;
  drawBackground(ctx, view.background, width, height);
  drawRoad(ctx, cam, game.distance, tuning);
  drawLamps(ctx, cam, game.distance, tuning);
  drawItems(ctx, cam, game.collectibles, game.distance, game.time, tuning, false);
  project(cam, game.player.x, 0, cam.playerZ, feet);
  project(cam, game.player.x, game.player.y, cam.playerZ, body);
  drawCharacter(ctx, game.characterId, body.x, feet.y, body.y, body.scale, game.player, game.time, tuning);
  drawItems(ctx, cam, game.collectibles, game.distance, game.time, tuning, true);
  drawSnow(ctx, view.snow);
  if (debug) drawHitboxes(ctx, cam, game.player, game.collectibles, game.distance, tuning);
}
