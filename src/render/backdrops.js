import { ZONES } from '../config/zones.js';
import { buildBackground } from './background.js';
import { createRng } from '../engine/rng.js';

// Bölge arka planı önbelleği: yalnızca o anki ve sıradaki bölgenin ekran dışı canvas'ı tutulur
// (geçiş sırasında bir önceki de). Bölge görseli varsa bir kez yüklenmeye çalışılır;
// başarısız yükleme hatırlanır, kodla çizilen arka plan kullanılır.

const SEED_STEP = 101;

export function createBackdrops(basePath, fadeDuration) {
  const canvases = new Map();
  const images = new Map();
  const failed = new Set();
  const loading = new Set();
  let current = -1;
  let previous = -1;
  let fadeStart = -Infinity;

  function load(i) {
    if (images.has(i) || failed.has(i) || loading.has(i) || typeof Image === 'undefined') return;
    const file = ZONES[i].background;
    if (!file) return;
    loading.add(i);
    const img = new Image();
    img.onload = () => {
      loading.delete(i);
      images.set(i, img);
      canvases.delete(i); // bir sonraki ensure'da görselle yeniden kurulur
    };
    img.onerror = () => {
      loading.delete(i);
      failed.add(i);
    };
    img.src = basePath + file;
  }

  function build(i, view, detail, colors, seed) {
    const { width, height, dpr } = view.canvas;
    const rng = createRng(seed + i * SEED_STEP);
    canvases.set(i, buildBackground(width, height, view.cam.horizonY, dpr, ZONES[i], detail, colors, rng, images.get(i)));
  }

  return {
    // Boyut/kalite değişince hepsi yeniden çizilir.
    invalidate() {
      canvases.clear();
    },
    // Her karede çizimden önce: bölge değiştiyse geçiş başlar, gereken canvas'lar kurulur.
    ensure(zoneIndex, time, view, detail, colors, seed) {
      if (zoneIndex !== current) {
        previous = current;
        current = zoneIndex;
        fadeStart = previous >= 0 ? time : -Infinity;
      }
      if (previous >= 0 && time - fadeStart >= fadeDuration) previous = -1;
      const next = (zoneIndex + 1) % ZONES.length;
      for (const i of canvases.keys()) {
        if (i !== zoneIndex && i !== next && i !== previous) canvases.delete(i);
      }
      load(zoneIndex);
      load(next);
      if (!canvases.has(zoneIndex)) build(zoneIndex, view, detail, colors, seed);
      if (!canvases.has(next)) build(next, view, detail, colors, seed);
    },
    // Geçiş sürerken eski arka plan altta, yenisi artan saydamlıkla üstte.
    // live(ctx, zoneIndex, alpha): önbelleğin üstüne her karede çizilen canlı katman (LED, neon).
    draw(ctx, width, height, time, live) {
      const t = (time - fadeStart) / fadeDuration;
      const old = previous >= 0 ? canvases.get(previous) : null;
      if (old && t >= 0 && t < 1) {
        ctx.drawImage(old, 0, 0, width, height);
        live(ctx, previous, 1);
        ctx.globalAlpha = t;
        ctx.drawImage(canvases.get(current), 0, 0, width, height);
        live(ctx, current, t);
        ctx.globalAlpha = 1;
        return;
      }
      ctx.drawImage(canvases.get(current), 0, 0, width, height);
      live(ctx, current, 1);
    },
  };
}
