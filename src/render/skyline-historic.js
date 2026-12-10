import { blockRow, hill, litWindows, flag, roundTree } from './skyline-kit.js';

// Ulus ve Kale yamacı siluetleri (referans: Ulus meydanındaki atlı heykel ve çarşı binası,
// kayalık tepe üstündeki surlar ve kırmızı çatılı eski evler). Saygılı, mizahsız, uzaktan.

// Kaide üstünde atlı heykel (referans: Ulus'taki anıt): sola bakan, bir ön ayağı kalkık yürüyen at;
// üstünde kalpaklı, paltolu, dik oturan binici. Uzaktan görülen sade bronz siluet; ayrıntı ve süs yok.
function pedestal(ctx, cx, base, u, p) {
  ctx.fillStyle = p.stone;
  ctx.fillRect(cx - 2.6 * u, base - 0.45 * u, 5.2 * u, 0.45 * u);
  ctx.fillRect(cx - 2.2 * u, base - 0.85 * u, 4.4 * u, 0.42 * u);
  ctx.beginPath();
  ctx.moveTo(cx - 1.75 * u, base - 0.85 * u);
  ctx.lineTo(cx - 1.55 * u, base - 4.3 * u);
  ctx.lineTo(cx + 1.55 * u, base - 4.3 * u);
  ctx.lineTo(cx + 1.75 * u, base - 0.85 * u);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(cx - 1.8 * u, base - 4.7 * u, 3.6 * u, 0.42 * u);
  ctx.fillStyle = p.stoneShade;
  ctx.fillRect(cx + 0.7 * u, base - 4.28 * u, 0.85 * u, 3.4 * u);
}

// Bacak: üst kısım kalın, diz/topuktan sonra ince; yuvarlak uçlu çizgilerle.
function limb(ctx, x0, y0, x1, y1, x2, y2, w0, w1) {
  ctx.lineWidth = w0;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
  ctx.lineWidth = w1;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function horse(ctx) {
  ctx.beginPath();
  ctx.moveTo(-1.15, -1.55);
  ctx.bezierCurveTo(-1.45, -1.75, -1.5, -2.2, -1.35, -2.5); // göğüs
  ctx.bezierCurveTo(-1.45, -2.75, -1.65, -2.9, -1.85, -2.92); // boynun önü
  ctx.lineTo(-2.28, -2.58); // çene
  ctx.quadraticCurveTo(-2.58, -2.6, -2.58, -2.78); // burun
  ctx.lineTo(-2.5, -2.92);
  ctx.bezierCurveTo(-2.35, -3.15, -2.15, -3.35, -2.0, -3.45); // alın
  ctx.lineTo(-1.98, -3.72); // kulak
  ctx.lineTo(-1.84, -3.47);
  ctx.bezierCurveTo(-1.5, -3.3, -1.0, -2.8, -0.6, -2.45); // yele, omuz
  ctx.bezierCurveTo(-0.2, -2.3, 0.4, -2.3, 0.9, -2.4); // sırt
  ctx.bezierCurveTo(1.25, -2.45, 1.52, -2.25, 1.5, -1.95); // sağrı
  ctx.bezierCurveTo(1.5, -1.7, 1.35, -1.55, 1.15, -1.5);
  ctx.bezierCurveTo(0.5, -1.35, -0.5, -1.35, -1.15, -1.55); // karın
  ctx.fill();
  // Ön bacaklardan biri dizden bükülü ve havada (yürüyüş), diğerleri yerde.
  limb(ctx, -0.95, -1.55, -1.0, -0.75, -0.98, 0, 0.3, 0.15);
  limb(ctx, -1.2, -1.6, -1.5, -1.0, -1.3, -0.62, 0.3, 0.15);
  limb(ctx, 1.05, -1.65, 1.32, -0.8, 1.2, 0, 0.38, 0.15);
  limb(ctx, 0.75, -1.6, 0.95, -0.8, 0.85, 0, 0.34, 0.15);
  // Kuyruk.
  ctx.lineWidth = 0.18;
  ctx.beginPath();
  ctx.moveTo(1.45, -2.15);
  ctx.bezierCurveTo(1.85, -1.95, 1.78, -1.25, 1.66, -0.9);
  ctx.stroke();
}

function rider(ctx) {
  // Binici eyerin üstünden biraz büyütülür: uzaktan da at kadar okunabilsin.
  ctx.save();
  ctx.translate(0.1, -2.3);
  ctx.scale(1.18, 1.18);
  ctx.translate(-0.1, 2.3);
  // Bacak: kalçadan dize, dizden üzengiye.
  limb(ctx, 0.12, -2.45, -0.3, -2.0, -0.18, -1.55, 0.26, 0.18);
  // Palto: omuzdan atın sırtına doğru genişleyen gövde.
  ctx.beginPath();
  ctx.moveTo(-0.28, -2.32);
  ctx.lineTo(-0.14, -3.25);
  ctx.lineTo(0.3, -3.25);
  ctx.lineTo(0.55, -2.18);
  ctx.closePath();
  ctx.fill();
  // Dizginleri tutan kol.
  limb(ctx, -0.02, -3.12, -0.3, -2.72, -0.62, -2.66, 0.18, 0.14);
  // Boyun, baş ve yukarı doğru hafif genişleyen kalpak.
  ctx.fillRect(0.0, -3.38, 0.16, 0.16);
  ctx.beginPath();
  ctx.arc(0.08, -3.5, 0.17, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-0.1, -3.58);
  ctx.lineTo(-0.13, -3.86);
  ctx.lineTo(0.29, -3.86);
  ctx.lineTo(0.26, -3.58);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function equestrian(ctx, cx, base, u, p) {
  pedestal(ctx, cx, base, u, p);
  // Figür heykel birimiyle çizilir (1 birim = u piksel); çizgi kalınlıkları da bu birimdedir.
  ctx.save();
  ctx.translate(cx, base - 4.7 * u);
  ctx.scale(u, u);
  ctx.fillStyle = p.bronze;
  ctx.strokeStyle = p.bronze;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  horse(ctx);
  rider(ctx);
  ctx.restore();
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
  // Meydanın kenarındaki ağaçlar.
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
