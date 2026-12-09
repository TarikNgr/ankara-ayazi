// Koşu sonu hesapları. Saf fonksiyonlar: kayıt nesnesi kopyalanır, çağıranın verisi değişmez.

export function computeScore(distance, collected, tuning) {
  return Math.floor(distance) * tuning.score.perMeter + collected * tuning.score.perCollectible;
}

export function applyRunResult(save, score, collected, characters) {
  const next = { ...save, unlocked: [...save.unlocked] };
  const isNewRecord = score > save.bestScore;
  if (isNewRecord) next.bestScore = score;
  next.totalPoints = save.totalPoints + collected;
  const newlyUnlocked = [];
  for (const c of characters) {
    if (c.unlockAt <= next.totalPoints && !next.unlocked.includes(c.id)) {
      next.unlocked.push(c.id);
      newlyUnlocked.push(c.id);
    }
  }
  return { save: next, isNewRecord, newlyUnlocked };
}

// Aynı mesaj ard arda gelmesin: son indeks hariç tutulur.
export function pickEndMessage(messages, lastIndex, random) {
  if (messages.length <= 1) return 0;
  if (lastIndex < 0) return Math.floor(random() * messages.length);
  const idx = Math.floor(random() * (messages.length - 1));
  return idx >= lastIndex ? idx + 1 : idx;
}
