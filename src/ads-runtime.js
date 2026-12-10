import { normalizeAds, createAdBook, localDateString } from './game/ads.js';
import { createAdTracker, mergeImpressions } from './game/ad-slots.js';
import { createAdImages } from './render/ad-face.js';
import { createSponsor } from './ui/sponsor.js';

// Reklam sisteminin tarayıcı tarafı: ads.json'u okur, çizime kitabı verir, sponsor alanlarını
// doldurur ve gösterimleri biriktirip kayda yazar. Dosya yoksa/bozuksa her yerde varsayılan metin.
export function createAdsRuntime({ view, tuning, zones, text, storage, getSave, sponsorEls }) {
  const today = localDateString(new Date());
  const images = createAdImages(tuning.ads.path);
  let book = createAdBook([], zones, today, tuning.ads.maxTextLength);
  let tracker = createAdTracker(book, tuning, zones);
  let lastDistance = 0;
  const sponsors = sponsorEls.map((el) => createSponsor(el, text.sponsorDefault, tuning.ads.path));
  view.ads = { book, images, defaultText: text.sponsorDefault };

  function use(ads) {
    book = createAdBook(ads, zones, today, tuning.ads.maxTextLength);
    // Koşu ortasında gelirse geride kalan slotlar sayılmasın: yalnızca şu andan ileride görünenler.
    tracker = createAdTracker(book, tuning, zones);
    tracker.reset(lastDistance);
    view.ads.book = book;
  }

  return {
    async load() {
      try {
        const res = await fetch(`${tuning.ads.path}ads.json`, { cache: 'no-cache' });
        if (!res.ok) return;
        use(normalizeAds(await res.json(), zones, (msg) => console.warn(msg)));
      } catch {
        // Ağ yok ya da JSON bozuk: varsayılan metinle devam.
      }
    },
    onRunStart(game) {
      lastDistance = game.distance;
      tracker.reset(lastDistance);
    },
    onFrame(game) {
      lastDistance = game.distance;
      tracker.update(game);
    },
    // index: 0 bitiş, 1 duraklat ekranı. Anıtkabir'de sponsor gizlenir, gösterim sayılmaz.
    showSponsor(index, zoneIndex) {
      const calm = book.isCalm(zoneIndex);
      const ad = calm ? null : book.pick(zoneIndex, 'sponsor', Math.floor(Math.random() * 1e6));
      sponsors[index].show(ad, calm);
      tracker.countSponsor(ad);
    },
    flush() {
      const counts = tracker.take();
      const ids = Object.keys(counts);
      if (ids.length === 0) return;
      console.debug('[reklam] gösterim', counts);
      mergeImpressions(getSave(), counts);
      storage.save(getSave());
    },
  };
}
