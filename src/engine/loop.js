// Sekme dönüşünde büyük dt oyuncuyu "ışınlamasın" diye üst sınır uygulanır.
export function clampDt(dt, maxDt) {
  if (dt < 0) return 0;
  return dt > maxDt ? maxDt : dt;
}

// tick(dt, rawDt): dt sınırlıdır (oyun), rawDt gerçek kare süresidir (FPS ölçümü).
export function createLoop(tick, maxDt) {
  let rafId = 0;
  let last = 0;
  let running = false;

  function frame(now) {
    if (!running) return;
    const rawDt = last === 0 ? 0 : Math.max(0, (now - last) / 1000);
    last = now;
    tick(clampDt(rawDt, maxDt), rawDt);
    rafId = requestAnimationFrame(frame);
  }

  return {
    start() {
      if (running) return;
      running = true;
      last = 0;
      rafId = requestAnimationFrame(frame);
    },
    stop() {
      running = false;
      cancelAnimationFrame(rafId);
    },
  };
}
