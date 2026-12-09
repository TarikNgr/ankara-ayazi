// Metinler HTML'e yazılmaz, config'deki UI_TEXT'ten doldurulur (tek kaynak, Türkçe düzeltmesi tek yerde).
export function fillTexts(root, text) {
  root.querySelectorAll('[data-text]').forEach((el) => {
    el.textContent = text[el.dataset.text] ?? '';
  });
}

export function createScreens(root) {
  const start = root.querySelector('#start');
  const pause = root.querySelector('#pause');
  const countdown = root.querySelector('#countdown');
  const countdownNum = root.querySelector('#countdown-num');
  const rotate = root.querySelector('#rotate');
  let lastCount = -1;

  return {
    showStart(visible) {
      start.classList.toggle('hidden', !visible);
    },
    showPause(visible) {
      pause.classList.toggle('hidden', !visible);
    },
    showCountdown(visible) {
      countdown.classList.toggle('hidden', !visible);
      lastCount = -1;
    },
    setCountdown(n) {
      if (n === lastCount) return;
      countdownNum.textContent = String(n);
      lastCount = n;
    },
    showRotate(visible) {
      rotate.classList.toggle('hidden', !visible);
    },
  };
}
