import { createFpsSampler, shouldDowngrade } from '../quality.js';
import { setViewQuality } from '../render/view.js';

// Kalite butonu + otomatik kontrol. Otomatik düşüş yalnızca bu oturum içindir (kaydedilmez);
// oyuncu elle seçerse o kaydedilir ve otomatik kontrol bir daha çalışmaz.
export function createQualityControl(button, view, text, tuning) {
  let sampler = null;
  let checked = false;

  function render() {
    const label = view.quality === 'low' ? text.qualityLow : text.qualityHigh;
    button.textContent = `${text.qualityLabel}: ${label}`;
  }
  render();

  return {
    onRunStart() {
      if (checked) return;
      checked = true;
      if (view.quality === 'high') sampler = createFpsSampler(tuning.quality.autoSeconds, tuning.quality.maxSampleDt);
    },
    sample(dt) {
      if (!sampler) return;
      sampler.add(dt);
      if (!sampler.done) return;
      if (shouldDowngrade(sampler, view.quality, tuning)) {
        setViewQuality(view, 'low', tuning);
        render();
      }
      sampler = null;
    },
    // Elle seçim; kaydedilecek yeni değeri döner.
    toggle() {
      checked = true;
      sampler = null;
      setViewQuality(view, view.quality === 'low' ? 'high' : 'low', tuning);
      render();
      return view.quality;
    },
  };
}
