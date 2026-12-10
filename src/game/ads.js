// Reklam kayıtlarının doğrulanması ve seçimi. Saf modül: DOM/fetch bilmez, Node'da test edilir.
// Kayıt biçimi ve kuralları README'de ve config'deki ads.json açıklamasında.
export const AD_TYPES = ['tabela', 'bina', 'otobus', 'pano', 'sponsor', 'ekran'];
const ALL_ZONES = '*';
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const ELLIPSIS = '…';

// Kod noktasıyla sayılır: "ğ" ya da emoji yarıdan bölünüp bozuk karakter üretmesin.
export function truncateAdText(text, max) {
  const chars = Array.from(text);
  if (chars.length <= max) return text;
  return chars.slice(0, max - 1).join('') + ELLIPSIS;
}

function isValidDate(value) {
  const m = DATE_RE.exec(value);
  if (!m) return false;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
}

function optionalDate(value) {
  if (value === undefined || value === null) return { ok: true, value: null };
  return isValidDate(value) ? { ok: true, value } : { ok: false };
}

// Yalnızca web linkleri: "javascript:" gibi şemalar sponsor alanından kod çalıştırmasın.
function safeLink(value) {
  if (typeof value !== 'string') return null;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:' ? value : null;
  } catch {
    return null;
  }
}

// Görsel yalnızca assets/ads/ içindeki bir dosya adı olabilir; klasör dışına çıkılamaz.
function safeImage(value) {
  if (typeof value !== 'string' || value === '' || /[\\/]/.test(value) || value.includes('..')) return null;
  return value;
}

function normalizeOne(raw, zoneIds) {
  if (raw === null || typeof raw !== 'object') return { error: 'kayıt nesne değil' };
  if (typeof raw.id !== 'string' || raw.id === '') return { error: 'id eksik' };
  // Gösterim sayaçları id'yi nesne anahtarı yapar; __proto__ orada saklanamaz.
  if (raw.id === '__proto__') return { error: 'geçersiz id' };
  if (!AD_TYPES.includes(raw.type)) return { error: `bilinmeyen type: ${raw.type}` };
  if (raw.zone !== ALL_ZONES && !zoneIds.includes(raw.zone)) return { error: `bilinmeyen zone: ${raw.zone}` };
  const text = typeof raw.text === 'string' && raw.text.trim() !== '' ? raw.text.trim() : null;
  const image = safeImage(raw.image);
  if (!text && !image) return { error: 'text ya da image gerekli' };
  const start = optionalDate(raw.start);
  const end = optionalDate(raw.end);
  if (!start.ok || !end.ok) return { error: 'tarih YYYY-MM-DD olmalı' };
  if (start.value && end.value && end.value < start.value) return { error: 'end, start\'tan önce' };
  return { ad: { id: raw.id, zone: raw.zone, type: raw.type, text, image, link: safeLink(raw.link), start: start.value, end: end.value } };
}

// Bozuk dosya oyunu durdurmaz: geçersiz kayıt atlanır ve warn ile bildirilir.
export function normalizeAds(raw, zones, warn = () => {}) {
  const list = raw && typeof raw === 'object' && Array.isArray(raw.ads) ? raw.ads : [];
  const zoneIds = zones.map((z) => z.id);
  const seen = new Set();
  const out = [];
  list.forEach((item, i) => {
    const { ad, error } = normalizeOne(item, zoneIds);
    if (error) return warn(`ads.json #${i}: ${error}`);
    if (seen.has(ad.id)) return warn(`ads.json #${i}: tekrarlanan id ${ad.id}`);
    seen.add(ad.id);
    out.push(ad);
  });
  return out;
}

// Tarihler aynı biçimde olduğundan metin karşılaştırması gün sırasını verir.
export function isAdActive(ad, today) {
  if (ad.start && today < ad.start) return false;
  if (ad.end && today > ad.end) return false;
  return true;
}

export function localDateString(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// Listeler oturum açılışında bir kez kurulur; pick karede yalnızca dizi indeksler.
export function createAdBook(ads, zones, today, maxLen) {
  const lists = zones.map((zone) => {
    const byType = {};
    for (const type of AD_TYPES) byType[type] = [];
    if (zone.calm) return byType;
    for (const ad of ads) {
      if ((ad.zone === zone.id || ad.zone === ALL_ZONES) && isAdActive(ad, today)) {
        byType[ad.type].push(ad.text ? { ...ad, text: truncateAdText(ad.text, maxLen) } : ad);
      }
    }
    return byType;
  });
  return {
    pick(zoneIndex, type, slotIndex) {
      const list = lists[zoneIndex]?.[type];
      if (!list || list.length === 0) return null;
      return list[((slotIndex % list.length) + list.length) % list.length];
    },
    isCalm(zoneIndex) {
      return Boolean(zones[zoneIndex]?.calm);
    },
  };
}
