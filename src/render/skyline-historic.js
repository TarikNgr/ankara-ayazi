import { blockRow, hill, litWindows, flag, roundTree } from './skyline-kit.js';

// Ulus ve Kale yamacı siluetleri (referans: Ulus meydanındaki atlı heykel ve çarşı binası,
// kayalık tepe üstündeki surlar ve kırmızı çatılı eski evler). Saygılı, mizahsız, uzaktan.

// Kaide üstünde atlı heykel: açık taş kaide, koyu bronz figür. Yalnızca siluet, ayrıntı yok.
function equestrian(ctx, cx, base, u, p) {
  // Kaide: geniş taban, yukarı daralan gövde, üstte silme.
  ctx.fillStyle = p.stone;
  ctx.fillRect(cx - 2.4 * u, base - 0.5 * u, 4.8 * u, 0.5 * u);
  ctx.beginPath();
  ctx.moveTo(cx - 1.8 * u, base - 0.5 * u);
  ctx.lineTo(cx - 1.5 * u, base - 4.4 * u);
  ctx.lineTo(cx + 1.5 * u, base - 4.4 * u);
  ctx.lineTo(cx + 1.8 * u, base - 0.5 * u);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(cx - 1.75 * u, base - 4.75 * u, 3.5 * u, 0.4 * u);
  ctx.fillStyle = p.stoneShade;
  ctx.fillRect(cx + 0.6 * u, base - 4.3 * u, 0.9 * u, 3.8 * u);
  const top = base - 4.75 * u;
  ctx.fillStyle = p.bronze;
  // At gövdesi, boyun ve baş.
  ctx.beginPath();
  ctx.ellipse(cx, top - 1.55 * u, 1.25 * u, 0.55 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 0.9 * u, top - 1.8 * u);
  ctx.lineTo(cx - 1.45 * u, top - 2.9 * u);
  ctx.lineTo(cx - 1.95 * u, top - 2.75 * u);
  ctx.lineTo(cx - 1.75 * u, top - 2.45 * u);
  ctx.lineTo(cx - 1.25 * u, top - 1.4 * u);
  ctx.closePath();
  ctx.fill();
  // Bacaklar (biri hafif önde), kuyruk.
  const legW = 0.2 * u;
  ctx.fillRect(cx - 0.95 * u, top - 1.2 * u, legW, 1.2 * u);
  ctx.fillRect(cx - 0.55 * u, top - 1.2 * u, legW, 1.2 * u);
  ctx.fillRect(cx + 0.55 * u, top - 1.2 * u, legW, 1.2 * u);
  ctx.fillRect(cx + 0.9 * u, top - 1.2 * u, legW, 1.2 * u);
  ctx.beginPath();
  ctx.moveTo(cx + 1.2 * u, top - 1.75 * u);
  ctx.quadraticCurveTo(cx + 1.75 * u, top - 1.3 * u, cx + 1.55 * u, top - 0.7 * u);
  ctx.lineTo(cx + 1.35 * u, top - 0.75 * u);
  ctx.quadraticCurveTo(cx + 1.45 * u, top - 1.3 * u, cx + 1.1 * u, top - 1.55 * u);
  ctx.fill();
  // Binici: gövde, baş, kalpak.
  ctx.fillRect(cx - 0.3 * u, top - 3.0 * u, 0.6 * u, 1.2 * u);
  ctx.beginPath();
  ctx.arc(cx, top - 3.25 * u, 0.26 * u, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(cx - 0.3 * u, top - 3.6 * u, 0.6 * u, 0.25 * u);
}

// Çarşı binası: kolonlu alt kat, düz cephe, çatı kenarında kubbemsi kemer.
function market(ctx, x0, x1, base, top, p, rng, detail) {
  ctx.fillStyle = p.marketFacade;
  ctx.fillRect(x0, top, x1 - x0, base - top);
  ctx.beginPath();
  ctx.ellipse((x0 + x1) / 2, top, (x1 - x0) * 0.42, (base - top) * 0.12, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = p.window;
  ctx.fillRect(x0 + 2, base - (base - top) * 0.22, x1 - x0 - 4, (base - top) * 0.1);
  litWindows(ctx, x0, x1, top + 4, base - (base - top) * 0.28, p.window, rng, 0.3, detail);
}

export function ulus(ctx, W, H, p, rng, detail) {
  // Arkada kale tepesi (Ulus'tan görünür), önünde eski şehir.
  hill(ctx, W * 0.45, W * 1.05, H, H * 0.8, p.hillFar);
  ctx.fillStyle = p.hillFar;
  for (let k = 0; k < 4; k++) ctx.fillRect(W * (0.62 + k * 0.07), H * 0.75, W * 0.035, H * 0.06);
  blockRow(ctx, W, H, p, rng, detail, 1.1);
  market(ctx, W * 0.62, W * 0.95, H, H * 0.72, p, rng, detail);
  flag(ctx, W * 0.66, H * 0.72, H * 0.13, H * 0.05, p.flagRed, p.flagWhite, p.pole);
  // Sonbahar ağaçları meydanın iki yanında.
  for (let x = W * 0.03; x < W * 0.22; x += 9) roundTree(ctx, x, H, 6 + rng.next() * 3, p.trees);
  equestrian(ctx, W * 0.36, H, H * 0.052, p);
}

// Surlar: mazgallı duvar ve burçlar, kayalık yamaç üstünde; tepede bayrak.
function walls(ctx, x0, x1, base, h, p) {
  ctx.fillStyle = p.wall;
  ctx.fillRect(x0, base - h, x1 - x0, h);
  const merlon = h * 0.22;
  for (let x = x0; x < x1 - merlon; x += merlon * 1.8) ctx.fillRect(x, base - h - merlon, merlon, merlon);
  ctx.fillStyle = p.wallShade;
  ctx.fillRect(x0, base - h * 0.35, x1 - x0, h * 0.35);
}

function tower(ctx, cx, base, w, h, p) {
  ctx.fillStyle = p.wall;
  ctx.fillRect(cx - w / 2, base - h, w, h);
  const m = w / 5;
  for (let k = 0; k < 3; k++) ctx.fillRect(cx - w / 2 + k * 2 * m, base - h - m, m, m);
  ctx.fillStyle = p.wallShade;
  ctx.fillRect(cx + w * 0.15, base - h, w * 0.35, h);
}

// Kırmızı çatılı küçük evler: duvar + üçgen çatı, bazıları ışıklı.
function houses(ctx, x0, x1, base, p, rng, detail) {
  for (let x = x0; x < x1; ) {
    const w = 7 + rng.next() * 7;
    const h = 5 + rng.next() * 5;
    const y = base - rng.next() * 6;
    ctx.fillStyle = p.house;
    ctx.fillRect(x, y - h, w, h);
    ctx.fillStyle = p.roof;
    ctx.beginPath();
    ctx.moveTo(x - 1, y - h);
    ctx.lineTo(x + w / 2, y - h - w * 0.4);
    ctx.lineTo(x + w + 1, y - h);
    ctx.closePath();
    ctx.fill();
    if (detail && rng.next() < 0.5) {
      ctx.fillStyle = p.window;
      ctx.fillRect(x + w * 0.35, y - h * 0.65, 2, 2);
    }
    x += w + 1;
  }
}

export function kale(ctx, W, H, p, rng, detail) {
  blockRow(ctx, W, H, p, rng, detail, 0.6);
  // Kayalık tepe: iki katman, önde daha koyu kaya.
  hill(ctx, -W * 0.1, W * 1.1, H, H * 0.62, p.hillFar);
  hill(ctx, W * 0.15, W * 0.9, H, H * 0.55, p.rock);
  // Surların oturduğu kaya yüzü: alt kenarı girintili-çıkıntılı koyu bant.
  const base = H * 0.6;
  ctx.fillStyle = p.rockShade;
  ctx.beginPath();
  ctx.moveTo(W * 0.27, base);
  ctx.lineTo(W * 0.73, base);
  for (let x = W * 0.73; x > W * 0.27; x -= W * 0.035) ctx.lineTo(x, base + H * (0.05 + rng.next() * 0.09));
  ctx.lineTo(W * 0.27, base + H * 0.04);
  ctx.closePath();
  ctx.fill();
  walls(ctx, W * 0.3, W * 0.7, base, H * 0.06, p);
  tower(ctx, W * 0.33, base, W * 0.06, H * 0.12, p);
  tower(ctx, W * 0.5, base, W * 0.07, H * 0.15, p);
  tower(ctx, W * 0.67, base, W * 0.06, H * 0.11, p);
  flag(ctx, W * 0.5, base - H * 0.15 - W * 0.014, H * 0.12, H * 0.045, p.flagRed, p.flagWhite, p.pole);
  houses(ctx, W * 0.02, W * 0.3, H * 0.92, p, rng, detail);
  houses(ctx, W * 0.72, W * 1.0, H * 0.9, p, rng, detail);
}
