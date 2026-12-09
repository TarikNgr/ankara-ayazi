// Karakterlerin ortak parçaları. r: gövde yarıçapı (px), s: metre başına piksel.
// Hepsi aynı ölçülerle çizilir; karakterler yalnızca görünüşte ayrışır.

export const TAU = Math.PI * 2;
const SHADOW = 'rgba(10,12,30,0.35)';
const EYE_WHITE = '#ffffff';

export function drawShadow(ctx, px, groundY, s, player) {
  // Havalandıkça gölge küçülür: zıplama yüksekliği okunur olsun.
  const k = 1 / (1 + player.y * 0.6);
  ctx.fillStyle = SHADOW;
  ctx.beginPath();
  ctx.ellipse(px, groundY, 0.55 * s * k, 0.14 * s * k, 0, 0, TAU);
  ctx.fill();
}

export function drawLegs(ctx, px, footY, s, legLen, player, time, color) {
  const swing = player.state === 'run' ? Math.sin(time * 16) * 0.18 * s : 0;
  const airborne = player.state === 'jump' || player.state === 'fall' || player.state === 'fly';
  const tuck = airborne ? 0.4 : 1;
  ctx.strokeStyle = color;
  ctx.lineWidth = 0.09 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(px - 0.18 * s, footY - legLen * s * tuck);
  ctx.lineTo(px - 0.18 * s + swing, footY);
  ctx.moveTo(px + 0.18 * s, footY - legLen * s * tuck);
  ctx.lineTo(px + 0.18 * s - swing, footY);
  ctx.stroke();
}

// İki göz; renkler ayrı verilebilir (Ankara kedisinin iki farklı renkli gözü).
export function drawEyes(ctx, cx, eyeY, r, gap, leftColor, rightColor) {
  ctx.fillStyle = EYE_WHITE;
  ctx.beginPath();
  ctx.arc(cx - r * gap, eyeY, r * 0.11, 0, TAU);
  ctx.arc(cx + r * gap, eyeY, r * 0.11, 0, TAU);
  ctx.fill();
  ctx.fillStyle = leftColor;
  ctx.beginPath();
  ctx.arc(cx - r * (gap - 0.02), eyeY + r * 0.02, r * 0.06, 0, TAU);
  ctx.fill();
  ctx.fillStyle = rightColor;
  ctx.beginPath();
  ctx.arc(cx + r * (gap + 0.02), eyeY + r * 0.02, r * 0.06, 0, TAU);
  ctx.fill();
}

// Bere: tepe noktası topY, genişlik r × width.
export function drawBeanie(ctx, cx, topY, r, width, hat, pompom) {
  const w = r * width;
  ctx.fillStyle = hat;
  ctx.beginPath();
  ctx.arc(cx, topY + w * 0.9, w, Math.PI, TAU);
  ctx.fill();
  ctx.fillRect(cx - w * 1.1, topY + w * 0.8, w * 2.2, w * 0.33);
  ctx.fillStyle = pompom;
  ctx.beginPath();
  ctx.arc(cx, topY - w * 0.05, w * 0.3, 0, TAU);
  ctx.fill();
}

// Atkı: boyun bandı + rüzgârda dalgalanan ucu (ayaz kimliği).
export function drawScarf(ctx, cx, y, halfW, r, color, time) {
  const flap = Math.sin(time * 9) * r * 0.15;
  ctx.fillStyle = color;
  ctx.fillRect(cx - halfW, y, halfW * 2, r * 0.22);
  ctx.beginPath();
  ctx.moveTo(cx + halfW * 0.6, y + r * 0.1);
  ctx.lineTo(cx + halfW + r * 0.4, y + r * 0.2 + flap);
  ctx.lineTo(cx + halfW + r * 0.35, y + r * 0.45 + flap);
  ctx.lineTo(cx + halfW * 0.55, y + r * 0.25);
  ctx.closePath();
  ctx.fill();
}

// Ağızdan ara sıra çıkan buhar bulutu. (mx, my): ağız.
export function drawBreath(ctx, mx, my, r, color, time, cfg) {
  const phase = time % cfg.breathInterval;
  if (phase > cfg.breathDuration) return;
  const k = phase / cfg.breathDuration;
  const alpha = ctx.globalAlpha;
  ctx.globalAlpha = alpha * (1 - k);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(mx - r * k * 0.6, my - r * k * 0.5, r * (0.12 + k * 0.2), 0, TAU);
  ctx.fill();
  ctx.globalAlpha = alpha;
}
