import { hill, pine } from './skyline-kit.js';

// Anıtkabir yolu: uzakta, tepe üzerinde sıcak ışıkla aydınlatılmış sütunlu anıt; önünde geniş
// merdivenli platform, çevresinde ağaçlar. Saygılı ve sade: süs, yazı, mizah yok.
export function anitkabir(ctx, W, H, p, rng, detail) {
  hill(ctx, -W * 0.15, W * 1.15, H, H * 0.86, p.hillFar);
  const cx = W * 0.5;
  const base = H * 0.86;
  const w = W * 0.5;
  const h = H * 0.13;
  const x0 = cx - w / 2;
  // Platform ve merdiven: kademeli, alttan üste daralan basamak bantları.
  ctx.fillStyle = p.stoneDark;
  ctx.fillRect(x0 - W * 0.08, base, w + W * 0.16, H * 0.04);
  ctx.fillStyle = p.stone;
  for (let k = 0; k < 4; k++) {
    const inset = k * W * 0.012;
    ctx.fillRect(x0 - W * 0.06 + inset, base - (k + 1) * H * 0.008, w + W * 0.12 - 2 * inset, H * 0.006);
  }
  const hallBase = base - H * 0.035;
  // Gövde: ışıklı taş cephe, aralarda koyu boşluklar olan sütun sırası, üstte silme.
  ctx.fillStyle = p.stoneShade;
  ctx.fillRect(x0, hallBase - h, w, h);
  const cols = detail ? 10 : 6;
  const colW = (w / cols) * 0.55;
  ctx.fillStyle = p.stoneLit;
  for (let k = 0; k < cols; k++) {
    ctx.fillRect(x0 + (k + 0.5) * (w / cols) - colW / 2, hallBase - h * 0.9, colW, h * 0.9);
  }
  ctx.fillStyle = p.stone;
  ctx.fillRect(x0 - W * 0.008, hallBase - h - H * 0.022, w + W * 0.016, H * 0.022);
  ctx.fillRect(x0 - W * 0.004, hallBase - h * 0.08, w + W * 0.008, h * 0.08);
  // İki yanda alçak kanatlar.
  ctx.fillStyle = p.stoneDark;
  ctx.fillRect(x0 - W * 0.14, hallBase - h * 0.35, W * 0.12, h * 0.35);
  ctx.fillRect(x0 + w + W * 0.02, hallBase - h * 0.35, W * 0.12, h * 0.35);
  // Çevredeki ağaçlar.
  const step = detail ? 11 : 20;
  for (let x = 2; x < W; x += step + rng.next() * 6) {
    if (Math.abs(x - cx) < w * 0.75) continue;
    pine(ctx, x, H + 1, H * (0.07 + rng.next() * 0.05), p.silhouette);
  }
}
