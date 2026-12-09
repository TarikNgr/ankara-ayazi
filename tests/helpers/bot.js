// Testler için basit otomatik pilot: adil üretilmiş yolda engelsiz ya da aşılabilir şeridi seçer,
// alçak engelde zıplar, yüksek tabelada kayar, park otobüsüne zıplayıp çıkar.
import { queueAction } from '../../src/game/player.js';

const COST = { none: 0, ramp: 0, low: 1, high: 1, busParked: 2, blocked: 99 };

// Karşıdan gelen otobüs için "oyuncunun onunla buluşacağı yer" kullanılır.
function effectiveDist(o, game) {
  if (o.speed <= 0) return o.dist;
  const gap = o.dist - game.distance;
  return gap <= 0 ? o.dist : game.distance + (gap * game.speed) / (game.speed + o.speed);
}

// Yalnızca en yakın (henüz başlamamış) sıraya bakılır: sonraki sıranın engeli bugünkü
// şerit seçimini bozmasın, yanından geçilen uzun engel de sırayı geciktirmesin.
function frontRowDist(game) {
  const pd = game.distance;
  let front = Infinity;
  for (const o of game.obstacles.items) {
    if (!o.active || o.kind === 'wind') continue;
    const d = effectiveDist(o, game);
    if (d > pd - 0.3 && d < front) front = d;
  }
  return front;
}

function nearestInLane(game, lane, tuning) {
  const pd = game.distance;
  const limit = frontRowDist(game) + 1;
  let best = null;
  let bestD = Infinity;
  for (const o of game.obstacles.items) {
    if (!o.active || o.kind === 'wind' || o.lane !== lane) continue;
    const d = effectiveDist(o, game);
    if (o.dist + o.length < pd - 0.5 || d > limit) continue;
    if (d < bestD) { best = o; bestD = d; }
  }
  return best;
}

function costOf(o, game, tuning) {
  if (!o) return COST.none;
  if (o.kind === 'ramp') return COST.ramp;
  // Zaten üstünde koştuğumuz platform engel değil.
  if (o.kind === 'platform' && game.player.y >= o.height - 0.01 && o.dist <= game.distance) return COST.none;
  if (o.kind === 'low' || o.kind === 'high') return COST[o.kind];
  if (o.typeId === 'busParked') return COST.busParked;
  if (o.typeId === 'ankaray' && game.obstacles.items.some((r) => r.active && r.kind === 'ramp' && r.lane === o.lane
    && Math.abs(r.dist + r.length - o.dist) < 0.01)) return COST.ramp;
  return COST.blocked;
}

export function botStep(game, tuning) {
  const p = game.player;
  let target = p.lane;
  let bestCost = Infinity;
  for (const lane of [p.lane, -1, 0, 1]) {
    const c = costOf(nearestInLane(game, lane, tuning), game, tuning) + Math.abs(lane - p.lane) * 0.1;
    if (c < bestCost) { bestCost = c; target = lane; }
  }
  if (p.laneT >= 1 && target !== p.lane) queueAction(p, target < p.lane ? 'left' : 'right', tuning);
  const o = nearestInLane(game, p.lane, tuning);
  if (!o || p.laneT < 1) return;
  const t = (effectiveDist(o, game) - game.distance) / game.speed; // engele kalan süre (sn)
  if (o.kind === 'low' && t > 0 && t < 0.2 && p.grounded) queueAction(p, 'up', tuning);
  if (o.kind === 'high' && t > 0 && t < 0.15 && p.state !== 'slide') {
    if (!p.grounded) queueAction(p, 'down', tuning);
    else queueAction(p, 'down', tuning);
  }
  if (o.typeId === 'busParked' && costOf(o, game, tuning) > 0 && t > 0.2 && t < 0.35 && p.grounded) queueAction(p, 'up', tuning);
}
