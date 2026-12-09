import { ZONES } from '../config/zones.js';

// Bölge ve tur yalnızca mesafeden hesaplanır: spawner, oyun ve çizim aynı sonucu görür.
export function zoneIndexAt(dist, tuning) {
  if (dist <= 0) return 0;
  return Math.floor(dist / tuning.zoneLength) % ZONES.length;
}

export function roundAt(dist, tuning) {
  if (dist <= 0) return 0;
  return Math.floor(dist / (tuning.zoneLength * ZONES.length));
}

export function zoneAt(dist, tuning) {
  return ZONES[zoneIndexAt(dist, tuning)];
}
