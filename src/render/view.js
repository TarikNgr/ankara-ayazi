import { createRng } from '../engine/rng.js';
import { createCamera, resizeCamera } from '../engine/projection.js';
import { setupCanvas, resizeCanvas } from './canvas.js';
import { createBackdrops } from './backdrops.js';
import { createSnow, resizeSnow } from './snow.js';

// Çizim ortamı: canvas, kamera, bölge arka planları, kar. Kalite değişince (DPR, kar sayısı,
// sis/siluet ayrıntısı) aynı nesne yeniden kurulur.
export function createView(canvasEl, tuning, quality) {
  const view = {
    canvas: setupCanvas(canvasEl, tuning.maxDpr),
    cam: createCamera(),
    backdrops: createBackdrops(tuning.backgroundPath, tuning.zoneFadeDuration),
    quality,
    snow: null,
  };
  applyQuality(view, quality, tuning);
  return view;
}

function applyQuality(view, quality, tuning) {
  view.quality = quality;
  view.canvas.maxDpr = quality === 'low' ? tuning.quality.low.maxDpr : tuning.maxDpr;
}

export function layoutView(view, tuning) {
  resizeCanvas(view.canvas);
  const { width, height } = view.canvas;
  resizeCamera(view.cam, width, height, tuning.camera);
  view.backdrops.invalidate();
  // Kar sabit tohumla bir kez üretilir; Düşük kalitede yalnızca bir kısmı etkin.
  if (view.snow) resizeSnow(view.snow, width, height);
  else view.snow = createSnow(tuning.snow.count, width, height, createRng(tuning.defaultSeed + 1));
  const ratio = view.quality === 'low' ? tuning.quality.low.snowRatio : 1;
  view.snow.active = Math.round(tuning.snow.count * ratio);
}

export function setViewQuality(view, quality, tuning) {
  applyQuality(view, quality, tuning);
  layoutView(view, tuning);
}
