// Gökyüzü + uzak siluet katmanı. Hiç değişmediği için ekran dışı bir canvas'a
// yalnızca boyut değişince çizilir; her karede tek drawImage ile basılır.

function drawSky(ctx, width, horizonY, colors) {
  const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
  sky.addColorStop(0, colors.skyTop);
  sky.addColorStop(0.6, colors.skyMid);
  sky.addColorStop(1, colors.skyHorizon);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, horizonY + 1);
}

function drawStars(ctx, width, horizonY, rng) {
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  for (let i = 0; i < 40; i++) {
    const size = rng.next() < 0.2 ? 1.5 : 1;
    ctx.fillRect(rng.next() * width, rng.next() * horizonY * 0.5, size, size);
  }
}

// Uzak şehir: rastgele yükseklikte bloklar ve birkaç sıcak pencere.
function drawSkyline(ctx, width, horizonY, colors, rng) {
  let x = -10;
  while (x < width) {
    const w = 18 + rng.next() * 40;
    const h = 15 + rng.next() * horizonY * 0.22;
    ctx.fillStyle = colors.silhouette;
    ctx.fillRect(x, horizonY - h, w + 1, h);
    ctx.fillStyle = colors.window;
    for (let wy = horizonY - h + 5; wy < horizonY - 4; wy += 7) {
      for (let wx = x + 4; wx < x + w - 4; wx += 7) {
        if (rng.next() < 0.18) ctx.fillRect(wx, wy, 2, 3);
      }
    }
    x += w;
  }
}

function drawGroundAndFog(ctx, width, height, horizonY, colors) {
  const ground = ctx.createLinearGradient(0, horizonY, 0, height);
  ground.addColorStop(0, colors.ground);
  ground.addColorStop(1, colors.groundNear);
  ctx.fillStyle = ground;
  ctx.fillRect(0, horizonY, width, height - horizonY);

  // Ufuktaki soğuk mavi sis: uzak siluetin dibini yumuşatır.
  const fogH = horizonY * 0.25;
  const fog = ctx.createLinearGradient(0, horizonY - fogH, 0, horizonY + fogH * 0.6);
  fog.addColorStop(0, 'rgba(143,166,200,0)');
  fog.addColorStop(0.6, colors.fog);
  fog.addColorStop(1, 'rgba(143,166,200,0)');
  ctx.fillStyle = fog;
  ctx.fillRect(0, horizonY - fogH, width, fogH * 1.6);
}

export function buildBackground(width, height, horizonY, dpr, colors, rng) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  drawSky(ctx, width, horizonY, colors);
  drawStars(ctx, width, horizonY, rng);
  drawSkyline(ctx, width, horizonY, colors, rng);
  drawGroundAndFog(ctx, width, height, horizonY, colors);
  return canvas;
}

export function drawBackground(ctx, bg, width, height) {
  ctx.drawImage(bg, 0, 0, width, height);
}
