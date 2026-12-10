// Kaydırma girişi. Eylem parmak kalkmadan, eşik geçildiği an üretilir:
// koşu oyunlarında tepki gecikmesi "kontrol kötü" hissi verir.

export function detectSwipe(dx, dy, threshold) {
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  if (Math.max(ax, ay) < threshold) return null;
  if (ax > ay) return dx > 0 ? 'right' : 'left';
  return dy > 0 ? 'down' : 'up';
}

// Tek bir parmak (touch identifier) takip edilir: iki başparmakla oynarken ikinci parmak
// başlangıç noktasını kaydırıp istenmeyen eylem üretmesin, kalkınca süren hareketi bitirmesin.
export function createSwipeTracker(threshold) {
  let activeId = null;
  let fired = false;
  let startX = 0;
  let startY = 0;
  return {
    start(id, x, y) {
      if (activeId !== null) return;
      activeId = id;
      fired = false;
      startX = x;
      startY = y;
    },
    move(id, x, y) {
      if (id !== activeId || fired) return null;
      const action = detectSwipe(x - startX, y - startY, threshold);
      if (action) fired = true;
      return action;
    },
    end(id) {
      if (id === activeId) activeId = null;
    },
  };
}

// Butonda başlayan dokunuş kaydırma sayılmaz: duraklata basarken parmak kayarsa şerit değişmesin.
export function isControlTarget(target) {
  return Boolean(target?.closest?.('button'));
}

const KEY_ACTIONS = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
  a: 'left', d: 'right', w: 'up', s: 'down',
};

// element üzerindeki dokunuşları ve yön tuşlarını dinler. Klavye her zaman açık: bilgisayarda
// test etmeyi kolaylaştırır, telefonda klavye olmadığı için etkisizdir.
export function attachInput(element, onAction, { threshold }) {
  const tracker = createSwipeTracker(threshold);

  function onStart(e) {
    if (isControlTarget(e.target)) return;
    const touches = e.changedTouches;
    for (let i = 0; i < touches.length; i++) tracker.start(touches[i].identifier, touches[i].clientX, touches[i].clientY);
  }
  function onMove(e) {
    // Sayfa kaydırması/zoom oyunu bölmesin.
    e.preventDefault();
    const touches = e.changedTouches;
    for (let i = 0; i < touches.length; i++) {
      const action = tracker.move(touches[i].identifier, touches[i].clientX, touches[i].clientY);
      if (action) onAction(action);
    }
  }
  function onEnd(e) {
    const touches = e.changedTouches;
    for (let i = 0; i < touches.length; i++) tracker.end(touches[i].identifier);
  }
  function onKey(e) {
    // Basılı tutmak tekrar üretmesin; Ctrl/Alt/Cmd kısayolları tarayıcıya kalsın.
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const action = KEY_ACTIONS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (action) {
      e.preventDefault();
      onAction(action);
    }
  }

  element.addEventListener('touchstart', onStart, { passive: true });
  element.addEventListener('touchmove', onMove, { passive: false });
  element.addEventListener('touchend', onEnd);
  element.addEventListener('touchcancel', onEnd);
  window.addEventListener('keydown', onKey);

  return function detach() {
    element.removeEventListener('touchstart', onStart);
    element.removeEventListener('touchmove', onMove);
    element.removeEventListener('touchend', onEnd);
    element.removeEventListener('touchcancel', onEnd);
    window.removeEventListener('keydown', onKey);
  };
}
