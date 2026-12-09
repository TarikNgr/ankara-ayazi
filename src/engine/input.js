// Kaydırma girişi. Eylem parmak kalkmadan, eşik geçildiği an üretilir:
// koşu oyunlarında tepki gecikmesi "kontrol kötü" hissi verir.

export function detectSwipe(dx, dy, threshold) {
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  if (Math.max(ax, ay) < threshold) return null;
  if (ax > ay) return dx > 0 ? 'right' : 'left';
  return dy > 0 ? 'down' : 'up';
}

export function createSwipeTracker(threshold) {
  let tracking = false;
  let fired = false;
  let startX = 0;
  let startY = 0;
  return {
    start(x, y) {
      tracking = true;
      fired = false;
      startX = x;
      startY = y;
    },
    move(x, y) {
      if (!tracking || fired) return null;
      const action = detectSwipe(x - startX, y - startY, threshold);
      if (action) fired = true;
      return action;
    },
    end() {
      tracking = false;
    },
  };
}

const KEY_ACTIONS = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
  a: 'left', d: 'right', w: 'up', s: 'down',
};

// element üzerindeki dokunuşları dinler. Klavye yalnızca debug modunda açılır.
export function attachInput(element, onAction, { threshold, keyboard }) {
  const tracker = createSwipeTracker(threshold);

  function onStart(e) {
    const t = e.changedTouches[0];
    tracker.start(t.clientX, t.clientY);
  }
  function onMove(e) {
    // Sayfa kaydırması/zoom oyunu bölmesin.
    e.preventDefault();
    const t = e.changedTouches[0];
    const action = tracker.move(t.clientX, t.clientY);
    if (action) onAction(action);
  }
  function onEnd() {
    tracker.end();
  }
  function onKey(e) {
    const action = KEY_ACTIONS[e.key];
    if (action) {
      e.preventDefault();
      onAction(action);
    }
  }

  element.addEventListener('touchstart', onStart, { passive: true });
  element.addEventListener('touchmove', onMove, { passive: false });
  element.addEventListener('touchend', onEnd);
  element.addEventListener('touchcancel', onEnd);
  if (keyboard) window.addEventListener('keydown', onKey);

  return function detach() {
    element.removeEventListener('touchstart', onStart);
    element.removeEventListener('touchmove', onMove);
    element.removeEventListener('touchend', onEnd);
    element.removeEventListener('touchcancel', onEnd);
    if (keyboard) window.removeEventListener('keydown', onKey);
  };
}
