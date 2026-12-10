import { ledState } from '../game/signage.js';
import { NEON_TEXT } from '../config/lines.js';

// Kızılay silueti (referans: meydandaki mavi camlı kule, köşesi kesik AVM, Güvenpark ağaçları,
// çatıdaki köşe LED ekran, kırmızı neon yazı). Statik kısım bölge önbelleğine bir kez çizilir;
// LED ekran ve neon canlı katmandır, her karede önbelleğin üstüne basılır.
// Ölçüler ekran oranıdır: x genişliğin, h ufuk yüksekliğinin (horizonY) kesri.

const L = {
  avm: { x0: 0.0, x1: 0.3, h: 0.3, cut: 0.09 },
  tower: { x0: 0.5, x1: 0.63, h: 0.6, strip: 0.025 },
  ledBuilding: { x0: 0.69, x1: 1.0, h: 0.25 },
  led: { x0: 0.72, x1: 0.9, side: 0.06, bottom: 0.27, top: 0.39, depth: 0.025 },
  neon: { x: 0.845, h: 0.13, size: 0.065 },
};

const led = { showAd: false, index: 0 };

// Fontlar önceden: karede string birleştirme olmasın.
const FONTS = [];
for (let px = 0; px <= 80; px++) FONTS.push(`800 ${px}px Nunito, system-ui, sans-serif`);

function litWindows(ctx, x0, x1, top, bottom, color, rng, density, detail) {
  if (!detail) return;
  ctx.fillStyle = color;
  for (let wy = top + 4; wy < bottom - 3; wy += 6) {
    for (let wx = x0 + 3; wx < x1 - 3; wx += 5) {
      if (rng.next() < density) ctx.fillRect(wx, wy, 2, 3);
    }
  }
}

function fillerBlocks(ctx, width, H, p, rng, detail) {
  let x = -6;
  while (x < width) {
    const w = 16 + rng.next() * 30;
    const h = H * (0.07 + rng.next() * 0.12);
    ctx.fillStyle = p.silhouette;
    ctx.fillRect(x, H - h, w + 1, h);
    litWindows(ctx, x, x + w, H - h, H, p.window, rng, 0.16, detail);
    x += w;
  }
}

// Köşesi çapraz kesik AVM kütlesi + önünde cam giriş.
function avm(ctx, width, H, p, rng, detail) {
  const a = L.avm;
  const x0 = width * a.x0;
  const x1 = width * a.x1;
  const top = H * (1 - a.h);
  const cut = width * a.cut;
  ctx.fillStyle = p.facade;
  ctx.beginPath();
  ctx.moveTo(x0, H);
  ctx.lineTo(x0, top);
  ctx.lineTo(x1 - cut, top);
  ctx.lineTo(x1, top + cut * 0.8);
  ctx.lineTo(x1, H);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = p.glass;
  ctx.fillRect(x0 + (x1 - x0) * 0.42, top + H * 0.05, (x1 - x0) * 0.22, H * a.h - H * 0.05);
  // Dar, düzenli pencere sıraları.
  if (detail) {
    ctx.fillStyle = p.facadeWindow;
    for (let wy = top + 6; wy < H - 6; wy += 9) {
      for (let wx = x0 + 5; wx < x0 + (x1 - x0) * 0.38; wx += 8) ctx.fillRect(wx, wy, 3, 4);
    }
  }
  litWindows(ctx, x0 + (x1 - x0) * 0.68, x1 - cut * 0.3, top + cut, H, p.window, rng, 0.2, detail);
}

// Mavi camlı uzun kule: cam cephe, sağda beyaz dikey şerit, soğuk ışıklı kat çizgileri.
function tower(ctx, width, H, p, rng, detail) {
  const t = L.tower;
  const x0 = width * t.x0;
  const x1 = width * t.x1;
  const top = H * (1 - t.h);
  ctx.fillStyle = p.glass;
  ctx.fillRect(x0, top, x1 - x0, H - top);
  ctx.fillStyle = p.towerStrip;
  ctx.fillRect(x1, top, width * t.strip, H - top);
  ctx.fillStyle = p.glassLit;
  for (let y = top + 4; y < H; y += 5) {
    ctx.fillRect(x0 + 1, y, x1 - x0 - 2, 1);
    if (detail && rng.next() < 0.35) ctx.fillRect(x0 + 2 + rng.next() * (x1 - x0 - 8), y - 2, 5, 2);
  }
  ctx.fillStyle = p.facade;
  ctx.fillRect(x0 - 2, top - 3, x1 - x0 + width * t.strip + 4, 3);
}

function ledBuilding(ctx, width, H, p, rng, detail) {
  const b = L.ledBuilding;
  const x0 = width * b.x0;
  const top = H * (1 - b.h);
  ctx.fillStyle = p.silhouette;
  ctx.fillRect(x0, top, width * b.x1 - x0, H - top);
  litWindows(ctx, x0, width * b.x1, top, H, p.window, rng, 0.22, detail);
  // LED'in taşıyıcı iskeleti.
  const l = L.led;
  ctx.fillStyle = p.ledFrame;
  ctx.fillRect(width * (l.x0 + 0.02), H * (1 - l.bottom), 2, H * (l.bottom - b.h));
  ctx.fillRect(width * (l.x1 - 0.02), H * (1 - l.bottom), 2, H * (l.bottom - b.h));
}

// Güvenpark: kışın yaprakları dökülmüş ağaçların koyu, yuvarlak tepeleri.
function park(ctx, width, H, p, rng) {
  ctx.fillStyle = p.trees;
  for (let x = width * 0.28; x < width * 0.52; x += 7 + rng.next() * 6) {
    const r = 5 + rng.next() * 5;
    ctx.beginPath();
    ctx.arc(x, H - r * 0.6, r, Math.PI, 0);
    ctx.fill();
  }
}

export function kizilay(ctx, width, horizonY, p, rng, detail) {
  fillerBlocks(ctx, width, horizonY, p, rng, detail);
  ledBuilding(ctx, width, horizonY, p, rng, detail);
  tower(ctx, width, horizonY, p, rng, detail);
  avm(ctx, width, horizonY, p, rng, detail);
  park(ctx, width, horizonY, p, rng);
}

// Köşeden dönen ekran: ön yüz dikdörtgen, sağda geriye kaçan yan yüz (yamuk).
function ledFaces(ctx, x0, x1, y0, y1, side, depth, frontColor, sideColor) {
  ctx.fillStyle = frontColor;
  ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  ctx.fillStyle = sideColor;
  ctx.beginPath();
  ctx.moveTo(x1, y0);
  ctx.lineTo(x1 + side, y0 - depth);
  ctx.lineTo(x1 + side, y1 - depth);
  ctx.lineTo(x1, y1);
  ctx.closePath();
  ctx.fill();
}

// Soyut, akan mavi-beyaz görüntü: gradient yok (karede nesne üretmesin), yarı saydam elipsler.
function ledVisual(ctx, x0, x1, y0, y1, time, p, alpha, detail) {
  if (!detail) return;
  const w = x1 - x0;
  const h = y1 - y0;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x0, y0, w, h);
  ctx.clip();
  for (let k = 0; k < 4; k++) {
    const cx = x0 + w * (0.5 + 0.38 * Math.sin(time * (0.5 + k * 0.17) + k * 1.7));
    const cy = y0 + h * (0.5 + 0.3 * Math.cos(time * (0.7 + k * 0.11) + k));
    ctx.globalAlpha = alpha * (k === 0 ? 0.9 : 0.45);
    ctx.fillStyle = k === 0 ? p.ledCore : p.ledBlob;
    ctx.beginPath();
    ctx.ellipse(cx, cy, w * (0.12 + 0.05 * k), h * (0.22 + 0.06 * k), time * 0.3 + k, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function ledText(ctx, x0, x1, y0, y1, text, p) {
  const px = Math.min(80, Math.floor((y1 - y0) * 0.42));
  ctx.fillStyle = p.ledText;
  ctx.font = FONTS[px];
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) * 0.9);
}

// Neon: geniş yarı saydam çizgiler parıltı yerine geçer (shadowBlur pahalı). Ara sıra kısa titreme.
function neon(ctx, width, H, time, p, alpha, detail) {
  const n = L.neon;
  const px = Math.min(80, Math.max(6, Math.floor(H * n.size)));
  const x = width * n.x;
  const y = H * (1 - n.h);
  const flicker = Math.sin(time * 13) > 0.97 || Math.sin(time * 0.9) > 0.995 ? 0.35 : 1;
  ctx.font = FONTS[px];
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (detail) {
    ctx.strokeStyle = p.neon;
    ctx.lineJoin = 'round';
    ctx.globalAlpha = alpha * 0.18 * flicker;
    ctx.lineWidth = px * 0.5;
    ctx.strokeText(NEON_TEXT, x, y);
    ctx.globalAlpha = alpha * 0.35 * flicker;
    ctx.lineWidth = px * 0.22;
    ctx.strokeText(NEON_TEXT, x, y);
  }
  ctx.globalAlpha = alpha * flicker;
  ctx.fillStyle = p.neonCore;
  ctx.fillText(NEON_TEXT, x, y);
  ctx.globalAlpha = alpha;
}

// ads: view.ads (kitap + varsayılan metin). LED reklamı 'ekran' tipinden, döngü numarasıyla seçilir.
export function drawKizilayLive(ctx, width, horizonY, p, alpha, time, ads, zoneIndex, tuning, detail) {
  const l = L.led;
  const x0 = width * l.x0;
  const x1 = width * l.x1;
  const y0 = horizonY * (1 - l.top);
  const y1 = horizonY * (1 - l.bottom);
  const side = width * l.side;
  const depth = horizonY * l.depth;
  ctx.globalAlpha = alpha;
  ledState(time, tuning.led, led);
  if (led.showAd) {
    ledFaces(ctx, x0, x1, y0, y1, side, depth, p.ledAdBase, p.ledAdSide);
    const ad = ads ? ads.book.pick(zoneIndex, 'ekran', led.index) : null;
    ledText(ctx, x0, x1, y0, y1, ad && ad.text ? ad.text : ads ? ads.defaultText : '', p);
  } else {
    ledFaces(ctx, x0, x1, y0, y1, side, depth, p.ledBase, p.ledSide);
    ledVisual(ctx, x0, x1, y0, y1, time, p, alpha, detail);
  }
  ctx.globalAlpha = alpha;
  neon(ctx, width, horizonY, time, p, alpha, detail);
  ctx.globalAlpha = 1;
}
