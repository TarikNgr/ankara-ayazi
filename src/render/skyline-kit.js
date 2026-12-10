// Siluetlerin ortak parçaları. Hepsi bölge önbelleğine bir kez çizilir (karede çalışmaz);
// ölçüler ekran oranıdır: W genişlik, H ufuk yüksekliği (horizonY).

export function litWindows(ctx, x0, x1, top, bottom, color, rng, density, detail) {
  if (!detail) return;
  ctx.fillStyle = color;
  for (let wy = top + 4; wy < bottom - 3; wy += 6) {
    for (let wx = x0 + 3; wx < x1 - 3; wx += 5) {
      if (rng.next() < density) ctx.fillRect(wx, wy, 2, 3);
    }
  }
}

// Ufuk boyunca alçak bina sırası; scale yüksekliği ölçekler, [from, to) genişlik aralığı.
export function blockRow(ctx, W, H, p, rng, detail, scale, from = 0, to = 1) {
  let x = W * from - 4;
  const end = W * to;
  while (x < end) {
    const w = 14 + rng.next() * 26;
    const h = H * (0.05 + rng.next() * 0.1) * scale;
    ctx.fillStyle = p.silhouette;
    ctx.fillRect(x, H - h, Math.min(w, end - x) + 1, h);
    litWindows(ctx, x, Math.min(x + w, end), H - h, H, p.window, rng, 0.16, detail);
    x += w;
  }
}

// Tepe: ikinci dereceden eğri; tepe noktası peak yüksekliğinde (kontrol noktası 2·tepe − taban).
export function hill(ctx, x0, x1, base, peakY, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x0, base);
  ctx.quadraticCurveTo((x0 + x1) / 2, 2 * peakY - base, x1, base);
  ctx.closePath();
  ctx.fill();
}

// Ağaç sırası: iğne yapraklı (üçgen katlar) ya da yaprağını dökmüş yuvarlak tepeler.
export function pine(ctx, x, base, h, color) {
  ctx.fillStyle = color;
  for (let k = 0; k < 3; k++) {
    const top = base - h * (0.45 + k * 0.27);
    const half = h * (0.32 - k * 0.07);
    ctx.beginPath();
    ctx.moveTo(x, top - h * 0.25);
    ctx.lineTo(x + half, top + h * 0.22);
    ctx.lineTo(x - half, top + h * 0.22);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillRect(x - h * 0.03, base - h * 0.2, h * 0.06, h * 0.2);
}

export function roundTree(ctx, x, base, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, base - r * 0.7, r, 0, Math.PI * 2);
  ctx.fill();
}

// Beş köşeli yıldız (bayrak ve süsler için). rot: ilk köşenin açısı.
export function star(ctx, cx, cy, r, rot) {
  ctx.beginPath();
  for (let k = 0; k < 10; k++) {
    const a = rot + (k * Math.PI) / 5;
    const rr = k % 2 === 0 ? r : r * 0.42;
    const x = cx + Math.cos(a) * rr;
    const y = cy + Math.sin(a) * rr;
    if (k === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

// Türk bayrağı (direkle). G bayrak yüksekliği; oranlar resmî ölçülere yakın: ay merkezi
// gönderden G/2, iç daire 1/16 G kaydırılmış, yıldız ayın açık tarafında, bir köşesi ayı gösterir.
export function flag(ctx, poleX, poleBase, poleH, G, red, white, pole) {
  ctx.fillStyle = pole;
  ctx.fillRect(poleX - 0.6, poleBase - poleH, 1.2, poleH);
  const x = poleX + 0.6;
  const y = poleBase - poleH;
  ctx.fillStyle = red;
  ctx.fillRect(x, y, G * 1.5, G);
  ctx.fillStyle = white;
  ctx.beginPath();
  ctx.arc(x + G * 0.5, y + G * 0.5, G * 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = red;
  ctx.beginPath();
  ctx.arc(x + G * 0.5625, y + G * 0.5, G * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = white;
  star(ctx, x + G * 0.875, y + G * 0.5, G * 0.125, Math.PI);
}
