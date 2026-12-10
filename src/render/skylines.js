import { kizilay } from './skyline-kizilay.js';
import { ulus, kale } from './skyline-historic.js';
import { genclik, odtu } from './skyline-nature.js';
import { tunali, cankaya } from './skyline-modern.js';
import { anitkabir } from './skyline-anitkabir.js';

// Bölge silüetleri: ufkun üstünde sade, düz renkli şekiller. detail=false (Düşük kalite)
// pencere ve ağaç sayısını azaltır. Her bölgenin silueti kendi dosyasındadır; city yedektir.

function windows(ctx, x, top, w, bottom, p, rng, detail) {
  if (!detail) return;
  ctx.fillStyle = p.window;
  for (let wy = top + 5; wy < bottom - 4; wy += 7) {
    for (let wx = x + 4; wx < x + w - 4; wx += 7) {
      if (rng.next() < 0.18) ctx.fillRect(wx, wy, 2, 3);
    }
  }
}

// Uzak şehir: rastgele yükseklikte bloklar ve birkaç sıcak pencere.
export function city(ctx, width, horizonY, p, rng, detail, scale = 1) {
  let x = -10;
  while (x < width) {
    const w = 18 + rng.next() * 40;
    const h = (15 + rng.next() * horizonY * 0.22) * scale;
    ctx.fillStyle = p.silhouette;
    ctx.fillRect(x, horizonY - h, w + 1, h);
    windows(ctx, x, horizonY - h, w, horizonY, p, rng, detail);
    x += w;
  }
}

export const SKYLINES = { city, kizilay, ulus, kale, genclik, tunali, cankaya, odtu, anitkabir };
