// Oyuncu durum makinesi: şerit geçişi ile dikey durum (koş/zıpla/in/kay) bağımsızdır,
// böylece zıplarken veya kayarken de şerit değiştirilebilir.
// Dikey hareket yer çekimli: otobüs üstüne konma, rampada tırmanma ve uçtan düşme tek modelle çözülür.
// v0 ve g, düz zeminde zıplamanın süresi jumpDuration, tepesi jumpHeight olacak şekilde seçilir.

const DONE = 0;
const IGNORE = 1;
const BUSY = 2;

export function createPlayer() {
  return { lane: 0, fromLane: 0, laneT: 1, x: 0, prevX: 0, y: 0, vy: 0, grounded: true, state: 'run', stateT: 0, buffered: null };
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
  // Roket uçuşunda dikey hareket oyunun elindedir; zıplama/kayma tampona da alınmaz.
  if (p.state === 'fly' && (action === 'up' || action === 'down')) return IGNORE;
  switch (action) {
    case 'left':
      return tryLane(p, -1, tuning);
    case 'right':
      return tryLane(p, 1, tuning);
    case 'up':
      if (p.grounded) {
        p.state = 'jump';
        p.vy = (4 * tuning.jumpHeight) / tuning.jumpDuration;
        p.grounded = false;
        return DONE;
      }
      return BUSY;
    case 'down':
      if (!p.grounded && p.state === 'jump') {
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

function land(p, surfaceY) {
  p.y = surfaceY;
  p.vy = 0;
  p.grounded = true;
  p.state = 'run';
  p.stateT = 0;
}

// Yandan sürtünmede oyuncu eski şeridine geri döner. Yumuşatma eğrisi simetrik olmadığından
// yeni laneT, ekrandaki konum aynı kalacak şekilde hesaplanır (easeOut(t') = 1 − easeOut(t)).
export function revertLane(p) {
  const current = p.lane;
  p.lane = p.fromLane;
  p.fromLane = current;
  p.laneT = 1 - Math.sqrt(easeOut(p.laneT));
}

function updateAir(p, dt, tuning, surfaceY) {
  if (p.state === 'fall') {
    p.vy = -tuning.fastFallSpeed;
    p.y += p.vy * dt;
  } else {
    // Sabit ivmede kesin adım: kare süresi değişse de zıplama tepesi ve süresi kaymaz.
    const g = (8 * tuning.jumpHeight) / (tuning.jumpDuration * tuning.jumpDuration);
    p.y += p.vy * dt - 0.5 * g * dt * dt;
    p.vy -= g * dt;
  }
  if (p.vy <= 0 && p.y <= surfaceY) land(p, surfaceY);
}

function updateGround(p, dt, tuning, surfaceY) {
  if (surfaceY < p.y - 1e-6) {
    // Yüzey bitti (otobüsün ucu): düşmeye başla.
    p.grounded = false;
    p.state = 'jump';
    p.vy = 0;
    return;
  }
  p.y = surfaceY;
  if (p.state === 'slide') {
    p.stateT += dt;
    if (p.stateT >= tuning.slideDuration) land(p, surfaceY);
  }
}

// surfaceY: oyuncunun altındaki zemin yüksekliği (yol 0). laneScale: ayazda şerit geçişi yavaşlar.
export function updatePlayer(p, dt, tuning, surfaceY = 0, laneScale = 1) {
  p.prevX = p.x;
  if (p.laneT < 1) p.laneT = Math.min(1, p.laneT + dt / (tuning.laneChangeDuration * laneScale));
  const lanePos = p.fromLane + (p.lane - p.fromLane) * easeOut(p.laneT);
  p.x = lanePos * tuning.laneWidth;

  if (p.state === 'fly') {
    // y'yi oyun (roket irtifası) belirler.
  } else if (p.grounded) updateGround(p, dt, tuning, surfaceY);
  else updateAir(p, dt, tuning, surfaceY);

  if (p.buffered !== null && tryApply(p, p.buffered, tuning) !== BUSY) p.buffered = null;
}
