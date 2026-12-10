// Sponsor alanı (bitiş ve duraklat ekranı). Oyundaki tek tıklanabilir reklam: link yalnızca
// burada açılır, yeni sekmede ve noopener ile. Link yoksa href kaldırılır, alan tıklanamaz.
export function createSponsor(el, defaultText, imagePath = '') {
  const text = el.querySelector('.sponsor-text');
  const img = el.querySelector('.sponsor-img');
  // Görsel yüklenemezse alan boş kalmasın.
  img.onerror = () => {
    img.hidden = true;
    if (!text.textContent) text.textContent = defaultText;
  };
  return {
    show(ad, hidden) {
      el.classList.toggle('hidden', hidden);
      if (hidden) return;
      if (ad && ad.image) {
        img.src = imagePath + ad.image;
        img.hidden = false;
      } else {
        img.hidden = true;
      }
      text.textContent = ad ? ad.text ?? '' : defaultText;
      if (ad && ad.link) {
        el.setAttribute('href', ad.link);
        el.setAttribute('target', '_blank');
        el.setAttribute('rel', 'noopener');
      } else {
        el.removeAttribute('href');
        el.removeAttribute('target');
        el.removeAttribute('rel');
      }
    },
  };
}
