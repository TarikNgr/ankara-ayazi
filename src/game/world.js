import { roundAt } from './zones.js';

// Hız basamaklı artar (sürekli değil): oyuncu her 500 m'de hissedilir bir sıçrama yaşar.
// Her tamamlanan turda ayrıca bir kademe bonus; tur geçişinde hız düşmez.
export function speedAt(distance, tuning) {
  const steps = Math.floor(Math.max(0, distance) / tuning.speedStepDistance);
  const bonus = 1 + tuning.roundSpeedBonus * roundAt(distance, tuning);
  const speed = tuning.baseSpeed * Math.pow(tuning.speedStepFactor, steps) * bonus;
  return Math.min(speed, tuning.baseSpeed * tuning.maxSpeedMultiplier);
}
