// Oyuncu durum makinesi: şerit geçişi ile dikey durum (koş/zıpla/in/kay) bağımsızdır,
// böylece zıplarken veya kayarken de şerit değiştirilebilir.

const DONE = 0;
const IGNORE = 1;
const BUSY = 2;

export function createPlayer() {
  return { lane: 0, fromLane: 0, laneT: 1, x: 0, y: 0, state: 'run', stateT: 0, buffered: null };
}

function easeOut(t) {
  return 1 - (1 - t) * (1 - t);
}

function tryLane(p, dir, tuning) {
  if (p.laneT < 1) return BUSY;
  const maxLane = (tuning.laneCount - 1) / 2;
  const target = p.lane + dir;
  if (target < -maxLane || target > maxLane) return IGNORE;
  p.fromLane = p.lane;
  p.lane = target;
  p.laneT = 0;
  return DONE;
}

function tryApply(p, action, tuning) {
  switch (action) {
    case 'left':
      return tryLane(p, -1, tuning);
    case 'right':
      return tryLane(p, 1, tuning);
    case 'up':
      if (p.state === 'run' || p.state === 'slide') {
        p.state = 'jump';
        p.stateT = 0;
        return DONE;
      }
      return BUSY;
    case 'down':
      if (p.state === 'jump') {
        p.state = 'fall';
        return DONE;
      }
      if (p.state === 'run') {
        p.state = 'slide';
        p.stateT = 0;
        return DONE;
      }
      return BUSY;
    default:
      return IGNORE;
  }
}

// Uygulanamayan hareket kaybolmasın diye tek yuvalı tampona alınır; yenisi eskisinin üstüne yazar.
export function queueAction(p, action, tuning) {
  if (tryApply(p, action, tuning) === BUSY) p.buffered = action;
}

function land(p) {
  p.y = 0;
  p.state = 'run';
  p.stateT = 0;
}

export function updatePlayer(p, dt, tuning) {
  if (p.laneT < 1) p.laneT = Math.min(1, p.laneT + dt / tuning.laneChangeDuration);
  const lanePos = p.fromLane + (p.lane - p.fromLane) * easeOut(p.laneT);
  p.x = lanePos * tuning.laneWidth;

  if (p.state === 'jump') {
    p.stateT += dt;
    const t = p.stateT / tuning.jumpDuration;
    if (t >= 1) land(p);
    else p.y = tuning.jumpHeight * 4 * t * (1 - t);
  } else if (p.state === 'fall') {
    p.y -= tuning.fastFallSpeed * dt;
    if (p.y <= 0) land(p);
  } else if (p.state === 'slide') {
    p.stateT += dt;
    if (p.stateT >= tuning.slideDuration) land(p);
  }

  if (p.buffered !== null && tryApply(p, p.buffered, tuning) !== BUSY) p.buffered = null;
}
