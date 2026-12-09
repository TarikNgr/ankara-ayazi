// Ekran uzayında hafif kar. Tanecikler bir kez üretilir, alttan çıkınca yukarıdan geri gelir.
export function createSnow(count, width, height, rng) {
  const flakes = [];
  for (let i = 0; i < count; i++) {
    flakes.push({ x: rng.next() * width, y: rng.next() * height, size: 1 + rng.next() * 2, speed: 0, phase: rng.next() * 6.28 });
  }
  // active: çizilen/güncellenen tanecik sayısı (Düşük kalitede azalır).
  return { flakes, width, height, rng, active: count };
}

export function resizeSnow(snow, width, height) {
  snow.width = width;
  snow.height = height;
}

export function updateSnow(snow, dt, time, tuning) {
  const cfg = tuning.snow;
  const flakes = snow.flakes;
  for (let i = 0; i < snow.active; i++) {
    const f = flakes[i];
    if (f.speed === 0) f.speed = cfg.minSpeed + snow.rng.next() * (cfg.maxSpeed - cfg.minSpeed);
    f.y += f.speed * dt;
    f.x += Math.sin(time + f.phase) * cfg.drift * dt;
    if (f.y > snow.height) {
      f.y = -4;
      f.x = snow.rng.next() * snow.width;
    }
  }
}

export function drawSnow(ctx, snow) {
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  const flakes = snow.flakes;
  for (let i = 0; i < snow.active; i++) {
    const f = flakes[i];
    ctx.fillRect(f.x, f.y, f.size, f.size);
  }
}
