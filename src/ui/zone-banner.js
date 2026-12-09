// Üstte kısa bölge adı / "Tur tamamlandı" şeridi.
export function createZoneBanner(el) {
  let hideAt = -Infinity;
  return {
    show(text, now, duration) {
      el.textContent = text.toLocaleUpperCase('tr-TR');
      el.classList.remove('hidden');
      hideAt = now + duration;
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
