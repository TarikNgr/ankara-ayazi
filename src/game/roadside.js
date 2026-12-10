import { ROADSIDE } from '../config/roadside.js';
import { ZONES } from '../config/zones.js';
import { zoneIndexAt } from './zones.js';
import { billboardDist, buildingDist, signSide } from './ad-slots.js';

// Yol kenarı dokusu mesafeden türetilir: koşunun tohumundan bağımsızdır, aynı mesafe hep aynı
// binayı/süsü verir. Havuz ya da spawner gerekmez; çizici görüş aralığındaki indeksleri dolaşır.

// Tamsayı karması → [0, 1). Math.random kullanılmaz: kareden kareye aynı sonuç gerekir.
export function hash01(a, b) {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

// Bölge başına ağırlıklı süs tablosu bir kez kurulur.
const PROP_TABLES = ZONES.map((z) => {
  const keys = Object.keys(z.roadside.props);
  const total = keys.reduce((sum, k) => sum + z.roadside.props[k], 0);
  return { keys, weights: keys.map((k) => z.roadside.props[k] / total) };
});

function pickProp(zoneIndex, r) {
  const t = PROP_TABLES[zoneIndex];
  for (let k = 0; k < t.keys.length; k++) {
    r -= t.weights[k];
    if (r < 0) return t.keys[k];
  }
  return t.keys[t.keys.length - 1];
}

// [d0, d1) aralığı bu yandaki dev pano (± adMargin) ya da reklam binasıyla çakışıyor mu?
function overlapsAd(d0, d1, side, tuning) {
  const a = tuning.ads;
  const b0 = Math.max(0, Math.floor((d0 - ROADSIDE.adMargin - a.billboardOffset) / a.billboardSpacing));
  for (let i = b0; billboardDist(i, tuning) - ROADSIDE.adMargin < d1; i++) {
    const d = billboardDist(i, tuning);
    if (signSide(i) === side && d0 < d + ROADSIDE.adMargin && d1 > d - ROADSIDE.adMargin) return true;
  }
  const depth = a.building.depth;
  const k0 = Math.max(0, Math.floor((d0 - depth - a.buildingOffset) / a.buildingSpacing));
  for (let i = k0; buildingDist(i, tuning) < d1; i++) {
    const d = buildingDist(i, tuning);
    if (-signSide(i) === side && d0 < d + depth && d1 > d) return true;
  }
  return false;
}

// i. bölüt, side yanında (−1 sol, 1 sağ). skip: boş (ad: reklam yeri, değilse binalar arası boşluk).
// variant: renk seçimi, seed: pencere ışıkları gibi bölüt içi çeşitlilik için.
export function facadeAt(i, side, tuning, out) {
  const len = ROADSIDE.segmentLength;
  out.dist0 = i * len;
  out.dist1 = out.dist0 + len;
  out.zoneIndex = zoneIndexAt(out.dist0 + len / 2, tuning);
  const zone = ZONES[out.zoneIndex];
  const style = ROADSIDE.styles[zone.roadside.style];
  const salt = side > 0 ? 11 : 29;
  out.seed = Math.floor(hash01(i, salt + 3) * 1e6);
  out.variant = Math.floor(hash01(i, salt + 5) * 8);
  out.height = style.minHeight + hash01(i, salt + 7) * (style.maxHeight - style.minHeight);
  const gap = style.kind === 'facade' && hash01(i, salt + 9) < style.gapChance;
  out.ad = !zone.calm && overlapsAd(out.dist0, out.dist1, side, tuning);
  out.skip = gap || out.ad;
  return out;
}

// j. süs yuvası: lamba ızgarasında, lambalarla tabelaların arasında. Boşsa type null.
export function propAt(j, tuning, out) {
  out.dist = j * ROADSIDE.propSpacing + ROADSIDE.propOffset;
  out.side = hash01(j, 41) < 0.5 ? -1 : 1;
  out.zoneIndex = zoneIndexAt(out.dist, tuning);
  out.type = hash01(j, 43) < ROADSIDE.propChance ? pickProp(out.zoneIndex, hash01(j, 47)) : null;
  return out;
}
