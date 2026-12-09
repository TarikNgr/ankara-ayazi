import { CHARACTERS, DEFAULT_CHARACTER } from '../config/characters.js';
import { POWERUP_TYPES } from '../config/powerups.js';
import { TAU, drawShadow, drawLegs } from './character-parts.js';
import { drawSimitBody } from './char-simit.js';
import { drawArmutBody } from './char-armut.js';
import { drawKediBody } from './char-kedi.js';
import { drawKeciBody } from './char-keci.js';
import { drawSunDisc, drawCardIcon } from './powerup-art.js';

// Yeni karakter = config'e kayıt + buraya bir gövde çizicisi. Bacak, gölge, devrilme ve
// kayma dönüşümleri hepsinde ortaktır.
const CHARACTER_DRAWERS = { simit: drawSimitBody, armut: drawArmutBody, kedi: drawKediBody, keci: drawKeciBody };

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

const NO_FX = { shield: false, invulnBlink: false, rocket: false, magnet: false };
const TEA = POWERUP_TYPES.tea.colors;
const SUN = POWERUP_TYPES.sun.colors;
const BLINK_PERIOD = 0.1;
const BLINK_ALPHA = 0.45;

// Çay kalkanı: ayaza karşı sıcak turuncu hale (gradient yok, iki sabit daire).
function drawShield(ctx, cx, cy, r, time) {
  const pulse = 1 + Math.sin(time * 6) * 0.05;
  ctx.fillStyle = TEA.halo;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.7 * pulse, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = TEA.haloEdge;
  ctx.lineWidth = r * 0.12;
  ctx.stroke();
}

// Roket: ayakların altında güneş kursu ve titreyen alev.
function drawRocket(ctx, px, footY, s, time) {
  const flick = 1 + Math.sin(time * 40) * 0.15;
  ctx.fillStyle = SUN.flame;
  ctx.beginPath();
  ctx.moveTo(px - 0.18 * s, footY + 0.1 * s);
  ctx.lineTo(px + 0.18 * s, footY + 0.1 * s);
  ctx.lineTo(px, footY + 0.7 * s * flick);
  ctx.fill();
  ctx.fillStyle = SUN.flameCore;
  ctx.beginPath();
  ctx.moveTo(px - 0.08 * s, footY + 0.1 * s);
  ctx.lineTo(px + 0.08 * s, footY + 0.1 * s);
  ctx.lineTo(px, footY + 0.4 * s * flick);
  ctx.fill();
  drawSunDisc(ctx, px, footY + 0.05 * s, 0.3 * s, time);
}

function applyPose(ctx, px, bodyY, player) {
  if (player.state === 'crash') {
    // Çarpınca karakter geriye devrilir.
    ctx.translate(px, bodyY);
    ctx.rotate(-0.5);
    ctx.translate(-px, -bodyY);
  } else if (player.state === 'slide') {
    // Kayarken basık görünür: alçak engelin altından geçtiği anlaşılsın.
    ctx.translate(px, bodyY);
    ctx.scale(1.2, 0.55);
    ctx.translate(-px, -bodyY);
  }
}

// Seçici kartı: karakter ortada, ayakları alt kenara yakın, buhar görünmesin diye sabit zaman.
export function drawCharacterPreview(ctx, id, size, player, tuning) {
  const ground = size * 0.92;
  drawCharacter(ctx, id, size / 2, ground, ground, size / 2.3, player, 1, tuning);
}

// fx: güç efektleri (scene her karede aynı nesneyi doldurur).
export function drawCharacter(ctx, id, px, groundY, bodyY, s, player, time, tuning, fx = NO_FX) {
  const { def, draw } = resolveCharacter(id);
  const r = def.size.radius * s;
  const legLen = def.size.legLength;
  const cy = bodyY - legLen * s - r;
  drawShadow(ctx, px, groundY, s, player);
  ctx.save();
  if (fx.invulnBlink && Math.floor(time / BLINK_PERIOD) % 2 === 0) ctx.globalAlpha = BLINK_ALPHA;
  if (fx.shield) drawShield(ctx, px, cy, r, time);
  if (fx.rocket) drawRocket(ctx, px, bodyY, s, time);
  applyPose(ctx, px, bodyY, player);
  if (player.state !== 'slide') drawLegs(ctx, px, bodyY, s, legLen, player, time, def.colors.legs);
  draw(ctx, px, cy, r, def.colors, time, tuning);
  if (fx.magnet) drawCardIcon(ctx, px, cy - r * 2.1 + Math.sin(time * 5) * r * 0.1, r * 0.9);
  ctx.restore();
}
