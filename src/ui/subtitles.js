import { parseHighlight } from '../game/line-director.js';

// Alt ortada altyazı: beyaz metin, '*vurgu*' sarı. innerHTML kullanılmaz (metin config'den bile olsa).
export function createSubtitles(el, showFor) {
  let hideAt = -Infinity;
  return {
    show(text, now) {
      el.textContent = '';
      for (const part of parseHighlight(text)) {
        const span = document.createElement('span');
        span.textContent = part.text;
        if (part.hot) span.className = 'hot';
        el.appendChild(span);
      }
      el.classList.remove('hidden');
      hideAt = now + showFor;
    },
    update(now) {
      if (now >= hideAt && hideAt !== -Infinity) {
        el.classList.add('hidden');
        hideAt = -Infinity;
      }
    },
    hide() {
      el.classList.add('hidden');
      hideAt = -Infinity;
    },
  };
}
