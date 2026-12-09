// Karakter seçici: 2×2 kart. Önizlemeler açılışta bir kez çizilir (sürekli animasyon yok).
// Kilitli karta dokunmak seçimi değiştirmez; ilerleme çubuğu toplam puana göre dolar.
const PREVIEW_PLAYER = { state: 'run', y: 0 };
const PREVIEW_CSS = 96;

export function createCharacterSelect(root, { characters, text, drawPreview, onSelect, onClose }) {
  const grid = root.querySelector('#select-grid');
  const totalEl = root.querySelector('#select-total');
  const cards = [];

  for (const c of characters) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'char-card';
    const canvas = document.createElement('canvas');
    const name = document.createElement('span');
    name.textContent = c.name;
    const status = document.createElement('span');
    status.className = 'char-status';
    const progress = document.createElement('span');
    progress.className = 'char-progress';
    const fill = document.createElement('span');
    progress.appendChild(fill);
    card.append(canvas, name, status, progress);
    card.addEventListener('click', () => {
      if (!card.classList.contains('locked')) onSelect(c.id);
    });
    grid.appendChild(card);
    cards.push({ def: c, card, canvas, status, progress, fill });
  }
  root.querySelector('#btn-select-done').addEventListener('click', onClose);

  function render(save) {
    totalEl.textContent = String(save.totalPoints);
    for (const v of cards) {
      const unlocked = save.unlocked.includes(v.def.id);
      const selected = save.selectedCharacter === v.def.id;
      v.card.classList.toggle('locked', !unlocked);
      v.card.classList.toggle('selected', selected);
      v.card.setAttribute('aria-pressed', String(selected));
      if (unlocked) v.status.textContent = selected ? text.selectedLabel : '';
      else v.status.textContent = `${text.lockIcon} ${v.def.unlockAt}${text.lockedSuffix}`;
      v.progress.classList.toggle('hidden', unlocked);
      v.fill.style.width = `${Math.min(100, (save.totalPoints / v.def.unlockAt) * 100)}%`;
    }
  }

  function drawPreviews() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    for (const v of cards) {
      const size = Math.round(PREVIEW_CSS * dpr);
      v.canvas.width = size;
      v.canvas.height = size;
      const ctx = v.canvas.getContext('2d');
      ctx.clearRect(0, 0, size, size);
      drawPreview(ctx, v.def.id, size, PREVIEW_PLAYER);
    }
  }

  return {
    open(save) {
      drawPreviews();
      render(save);
      root.classList.remove('hidden');
    },
    update: render,
    close() {
      root.classList.add('hidden');
    },
  };
}
