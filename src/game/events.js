// Oyun olayları: her karede sıfırlanan tek nesne. Ses, replik ve şerit yazısı buna bakar;
// oyun mantığı sunumu bilmez (Node'da test edilir).
export function createEvents() {
  return {
    jump: false, slide: false, lane: false, land: false, collect: 0, powerup: null,
    shieldBreak: false, crash: false, zone: -1, round: false, frost: false, busTop: false, nearMiss: false,
  };
}

export function resetEvents(e) {
  e.jump = false;
  e.slide = false;
  e.lane = false;
  e.land = false;
  e.collect = 0;
  e.powerup = null;
  e.shieldBreak = false;
  e.crash = false;
  e.zone = -1;
  e.round = false;
  e.frost = false;
  e.busTop = false;
  e.nearMiss = false;
}

// Önceki karenin sonundaki durumla karşılaştırma. Zıplama, dikey hızın yukarı dönmesidir:
// inişte tampondan uygulanan zıplama da yakalanır; platform ucundan düşmek (vy 0) sayılmaz.
export function recordPlayerEvents(e, p, prevState, prevLane, prevGrounded, prevVy) {
  if (p.state === 'jump' && p.vy > 0 && prevVy <= 0) e.jump = true;
  if (p.state === 'slide' && prevState !== 'slide') e.slide = true;
  if (p.lane !== prevLane) e.lane = true;
  if (p.grounded && !prevGrounded) e.land = true;
}

function isLethal(kind) {
  return kind !== 'wind' && kind !== 'ramp';
}

// Kıl payı: oyuncu bir engelin şeridinden ayrıldıktan kısa süre sonra engel hizasından geçti.
export function detectNearMiss(game, tuning) {
  const p = game.player;
  if (p.lane === p.fromLane || game.time - game.laneChangedAt > tuning.nearMissWindow) return false;
  const items = game.obstacles.items;
  for (let i = 0; i < items.length; i++) {
    const o = items[i];
    if (!o.active || !isLethal(o.kind) || o.lane !== p.fromLane) continue;
    if (game.prevDistance < o.dist && o.dist <= game.distance) return true;
  }
  return false;
}
