import { CHARACTERS, DEFAULT_CHARACTER } from '../config/characters.js';

const TAU = Math.PI * 2;
// Susam tanelerinin halka üzerindeki açıları: her karede rastgele üretilmesin diye sabit.
const SESAME_ANGLES = [0.2, 0.9, 1.5, 2.3, 2.9, 3.6, 4.2, 4.9, 5.5, 6.0];


function drawShadow(ctx, px, groundY, s, player) {
  // Havalandıkça gölge küçülür: zıplama yüksekliği okunur olsun.
  const k = 1 / (1 + player.y * 0.6);
  ctx.fillStyle = 'rgba(10,12,30,0.35)';
  ctx.beginPath();
  ctx.ellipse(px, groundY, 0.55 * s * k, 0.14 * s * k, 0, 0, TAU);
  ctx.fill();
}

function drawLegs(ctx, px, footY, s, legLen, player, time, colors) {
  const swing = player.state === 'run' ? Math.sin(time * 16) * 0.18 * s : 0;
  const tuck = player.state === 'jump' || player.state === 'fall' ? 0.4 : 1;
  ctx.strokeStyle = colors.legs;
  ctx.lineWidth = 0.09 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(px - 0.18 * s, footY - legLen * s * tuck);
  ctx.lineTo(px - 0.18 * s + swing, footY);
  ctx.moveTo(px + 0.18 * s, footY - legLen * s * tuck);
  ctx.lineTo(px + 0.18 * s - swing, footY);
  ctx.stroke();
}

function drawRing(ctx, cx, cy, r, colors) {
  ctx.lineWidth = r * 0.62;
  ctx.strokeStyle = colors.crust;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.69, 0, TAU);
  ctx.stroke();
  ctx.lineWidth = r * 0.2;
  ctx.strokeStyle = colors.crustLight;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.75, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  ctx.fillStyle = colors.sesame;
  for (let i = 0; i < SESAME_ANGLES.length; i++) {
    const ang = SESAME_ANGLES[i];
    const rr = r * (i % 2 === 0 ? 0.58 : 0.82);
    ctx.beginPath();
    ctx.ellipse(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr, r * 0.06, r * 0.035, ang, 0, TAU);
    ctx.fill();
  }
}

function drawFace(ctx, cx, cy, r, colors) {
  const eyeY = cy - r * 0.68;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx - r * 0.2, eyeY, r * 0.11, 0, TAU);
  ctx.arc(cx + r * 0.2, eyeY, r * 0.11, 0, TAU);
  ctx.fill();
  ctx.fillStyle = colors.eye;
  ctx.beginPath();
  ctx.arc(cx - r * 0.18, eyeY + r * 0.02, r * 0.055, 0, TAU);
  ctx.arc(cx + r * 0.22, eyeY + r * 0.02, r * 0.055, 0, TAU);
  ctx.fill();
}

function drawHat(ctx, cx, cy, r, colors) {
  ctx.fillStyle = colors.hat;
  ctx.beginPath();
  ctx.arc(cx, cy - r * 0.9, r * 0.45, Math.PI, TAU);
  ctx.fill();
  ctx.fillRect(cx - r * 0.5, cy - r * 0.95, r, r * 0.15);
  ctx.fillStyle = colors.pompom;
  ctx.beginPath();
  ctx.arc(cx, cy - r * 1.38, r * 0.14, 0, TAU);
  ctx.fill();
}

function drawScarf(ctx, cx, cy, r, colors, time) {
  const flap = Math.sin(time * 9) * r * 0.15;
  ctx.fillStyle = colors.scarf;
  ctx.fillRect(cx - r * 0.75, cy + r * 0.35, r * 1.5, r * 0.22);
  ctx.beginPath();
  ctx.moveTo(cx + r * 0.45, cy + r * 0.45);
  ctx.lineTo(cx + r * 1.15, cy + r * 0.55 + flap);
  ctx.lineTo(cx + r * 1.1, cy + r * 0.8 + flap);
  ctx.lineTo(cx + r * 0.4, cy + r * 0.6);
  ctx.closePath();
  ctx.fill();
}

// Ayaz kimliği: ağızdan ara sıra çıkan buhar bulutu.
function drawBreath(ctx, cx, cy, r, colors, time, cfg) {
  const phase = time % cfg.breathInterval;
  if (phase > cfg.breathDuration) return;
  const k = phase / cfg.breathDuration;
  ctx.globalAlpha = 1 - k;
  ctx.fillStyle = colors.breath;
  ctx.beginPath();
  ctx.arc(cx - r * (0.5 + k * 0.6), cy - r * (0.55 + k * 0.5), r * (0.12 + k * 0.2), 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawSimit(ctx, px, groundY, bodyY, s, player, time, tuning, def) {
  const r = def.size.radius * s;
  const legLen = def.size.legLength;
  drawShadow(ctx, px, groundY, s, player);
  ctx.save();
  if (player.state === 'crash') {
    // Çarpınca simit geriye devrilir.
    ctx.translate(px, bodyY);
    ctx.rotate(-0.5);
    ctx.translate(-px, -bodyY);
  }
  if (player.state === 'slide') {
    // Kayarken basık görünür: alçak engelin altından geçtiği anlaşılsın.
    ctx.translate(px, bodyY);
    ctx.scale(1.2, 0.55);
    ctx.translate(-px, -bodyY);
  } else {
    drawLegs(ctx, px, bodyY, s, legLen, player, time, def.colors);
  }
  const cy = bodyY - legLen * s - r;
  drawRing(ctx, px, cy, r, def.colors);
  drawFace(ctx, px, cy, r, def.colors);
  drawHat(ctx, px, cy, r, def.colors);
  drawScarf(ctx, px, cy, r, def.colors, time);
  drawBreath(ctx, px, cy, r, def.colors, time, tuning.character);
  ctx.restore();
}

// Henüz çizilmeyen karakterler Simit'e düşer; yeni karakter = buraya bir çizici eklemek.
const CHARACTER_DRAWERS = { simit: drawSimit };

// id → { def, draw } tablosu modül yüklenirken bir kez kurulur: karede arama/closure üretilmesin.
const RESOLVED = {};
const FALLBACK = {
  def: CHARACTERS.find((c) => c.id === DEFAULT_CHARACTER),
  draw: CHARACTER_DRAWERS[DEFAULT_CHARACTER],
};
for (const def of CHARACTERS) {
  RESOLVED[def.id] = CHARACTER_DRAWERS[def.id] ? { def, draw: CHARACTER_DRAWERS[def.id] } : FALLBACK;
}

export function resolveCharacter(id) {
  return RESOLVED[id] ?? FALLBACK;
}

export function drawCharacter(ctx, id, px, groundY, bodyY, s, player, time, tuning) {
  const entry = resolveCharacter(id);
  entry.draw(ctx, px, groundY, bodyY, s, player, time, tuning, entry.def);
}
