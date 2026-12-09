// Bitiş ekranı. Metin içerikleri config'den gelir; burada yalnızca değerler yazılır.
export function createEndScreen(root, text) {
  const el = (id) => root.querySelector(id);
  const screen = el('#end');
  return {
    show(view) {
      el('#end-message').textContent = view.message;
      el('#end-score').textContent = String(view.score);
      el('#end-record').classList.toggle('hidden', !view.isNewRecord);
      el('#end-best').textContent = String(view.best);
      el('#end-collected-label').textContent = `${text.endCollected} (${view.collectibleName})`;
      el('#end-collected').textContent = String(view.collected);
      el('#end-total').textContent = String(view.total);
      const unlocked = el('#end-unlocked');
      unlocked.classList.toggle('hidden', view.unlockedNames.length === 0);
      unlocked.textContent = text.unlockedPrefix + view.unlockedNames.join(', ');
      screen.classList.remove('hidden');
    },
    hide() {
      screen.classList.add('hidden');
    },
  };
}
