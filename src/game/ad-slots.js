import { zoneIndexAt } from './zones.js';
import { ledState } from './signage.js';

// Yol kenarı reklam slotları lambalar gibi mesafeden türetilir: havuz ya da spawner gerekmez,
// aynı mesafe her zaman aynı slotu (ve aynı reklamı) verir.
export const ROADSIDE_KINDS = ['tabela', 'pano', 'bina'];

// Tabela iki lambanın ortasına denk gelir ki direkler üst üste binmesin.
export function signDist(i, tuning) {
  const lamp = tuning.world.lampSpacing;
  return Math.floor((i * tuning.ads.signSpacing) / lamp) * lamp + lamp / 2;
}

// Sağ/sol sırayla: yolun iki yanı da dolu görünsün.
export function signSide(i) {
  return i % 2 ? -1 : 1;
}

export function billboardDist(i, tuning) {
  return i * tuning.ads.billboardSpacing + tuning.ads.billboardOffset;
}

export function buildingDist(i, tuning) {
  return i * tuning.ads.buildingSpacing + tuning.ads.buildingOffset;
}

export function slotDist(kind, i, tuning) {
  if (kind === 'tabela') return signDist(i, tuning);
  if (kind === 'pano') return billboardDist(i, tuning);
  return buildingDist(i, tuning);
}

function spacingOf(kind, tuning) {
  if (kind === 'tabela') return tuning.ads.signSpacing;
  if (kind === 'pano') return tuning.ads.billboardSpacing;
  return tuning.ads.buildingSpacing;
}

// d'ye eşit ya da ondan sonraki ilk slotun indeksi. Tahminden bir geri başlanır; tabela lamba
// ızgarasına yuvarlandığı için tahmin en fazla bir adım şaşar.
function firstIndexFrom(kind, d, tuning) {
  let i = Math.max(0, Math.floor(d / spacingOf(kind, tuning)) - 1);
  while (slotDist(kind, i, tuning) < d) i++;
  return i;
}

// [fromDist, toDist] aralığındaki slot indeksleri out.first..out.last (boşsa last < first).
export function slotRange(kind, fromDist, toDist, tuning, out) {
  out.first = firstIndexFrom(kind, fromDist, tuning);
  out.last = firstIndexFrom(kind, toDist, tuning);
  if (slotDist(kind, out.last, tuning) > toDist) out.last--;
  return out;
}

function isBus(o) {
  return o.typeId === 'busParked' || o.typeId === 'busOncoming';
}

// Gösterim: slot görüş mesafesine (drawDistance) ilk girdiğinde, gösterdiği reklam için bir kez.
// Varsayılan metin ve Anıtkabir (book null döndürür) sayılmaz.
// zones verilirse LED ekranlı bölgede ekran reklamı da sayılır: reklam evresine her girişte bir kez.
export function createAdTracker(book, tuning, zones = null) {
  const last = { tabela: -1, pano: -1, bina: -1 };
  const led = { showAd: false, index: 0 };
  let lastLed = -1;
  // Prototipsiz nesne: "constructor" gibi id'ler Object'in özelliklerine çarpmasın.
  let counts = Object.create(null);

  function count(ad) {
    if (!ad) return false;
    counts[ad.id] = (counts[ad.id] ?? 0) + 1;
    return true;
  }

  return {
    // fromDist'ten önceki slotlar sayılmış kabul edilir (koşu başı ya da debug bölge atlaması).
    reset(fromDist = 0) {
      for (const kind of ROADSIDE_KINDS) last[kind] = firstIndexFrom(kind, fromDist, tuning) - 1;
    },
    update(game) {
      const horizon = game.distance + tuning.camera.drawDistance;
      for (let k = 0; k < ROADSIDE_KINDS.length; k++) {
        const kind = ROADSIDE_KINDS[k];
        for (let i = last[kind] + 1; ; i++) {
          const d = slotDist(kind, i, tuning);
          if (d > horizon) break;
          count(book.pick(zoneIndexAt(d, tuning), kind, i));
          last[kind] = i;
        }
      }
      this.updateLed(game);
      const items = game.obstacles.items;
      for (let i = 0; i < items.length; i++) {
        const o = items[i];
        if (!o.active || o.adSeen || !isBus(o) || o.dist > horizon) continue;
        // Reklam yokken görülen otobüs işaretlenmez: ads.json sonradan gelirse yine sayılsın.
        o.adSeen = count(book.pick(zoneIndexAt(o.dist, tuning), 'otobus', o.serial));
      }
    },
    updateLed(game) {
      if (!zones || !zones[game.zoneIndex]?.led) return;
      ledState(game.time, tuning.led, led);
      if (!led.showAd || led.index === lastLed) return;
      lastLed = led.index;
      count(book.pick(game.zoneIndex, 'ekran', led.index));
    },
    countSponsor(ad) {
      count(ad);
    },
    // Birikenleri verir ve sıfırlar: kayda eklenen sayı bir daha eklenmesin.
    take() {
      const out = { ...counts };
      counts = Object.create(null);
      return out;
    },
  };
}

export function mergeImpressions(save, counts) {
  const map = save.adImpressions;
  for (const id of Object.keys(counts)) map[id] = (Object.hasOwn(map, id) ? map[id] : 0) + counts[id];
  return save;
}
