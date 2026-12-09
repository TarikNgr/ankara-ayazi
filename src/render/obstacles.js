import { OBSTACLE_TYPES } from '../config/obstacles.js';
import { drawBus, drawAnkaray } from './vehicles.js';
import { drawRamp, drawSwan, drawBarrierLow, drawBarrierHigh, drawCrowd, drawFrost } from './props.js';
import { drawFenceLow, drawStoneBarrier } from './calm-props.js';

// Yeni engel tipi = config/obstacles.js'e kayıt + buraya bir çizici.
const DRAWERS = {
  busParked: drawBus,
  busOncoming: drawBus,
  ankaray: drawAnkaray,
  ramp: drawRamp,
  swan: drawSwan,
  barrierLow: drawBarrierLow,
  barrierHigh: drawBarrierHigh,
  crowd: drawCrowd,
  fenceLow: drawFenceLow,
  stoneBarrier: drawStoneBarrier,
  frost: drawFrost,
};

export function drawObstacle(ctx, cam, o, playerDist, time, tuning) {
  const draw = DRAWERS[o.typeId];
  if (draw) draw(ctx, cam, o, playerDist, time, tuning, OBSTACLE_TYPES[o.typeId].colors);
}
