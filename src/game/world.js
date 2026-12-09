// Hız basamaklı artar (sürekli değil): oyuncu her 500 m'de hissedilir bir sıçrama yaşar.
export function speedAt(distance, tuning) {
  const steps = Math.floor(Math.max(0, distance) / tuning.speedStepDistance);
  const speed = tuning.baseSpeed * Math.pow(tuning.speedStepFactor, steps);
  return Math.min(speed, tuning.baseSpeed * tuning.maxSpeedMultiplier);
}
