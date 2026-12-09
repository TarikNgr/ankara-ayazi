// Tüm kalıcı veri bu modülden geçer. Aşama 6'da Capacitor'un kalıcı depolamasına
// yalnızca burası bağlanacak; oyunun geri kalanı değişmeyecek.
export const SCHEMA_VERSION = 1;
export const STORAGE_KEY = 'ankara-ayazi:save';

export function defaultSave() {
  return {
    schemaVersion: SCHEMA_VERSION,
    bestScore: 0,
    totalPoints: 0,
    unlocked: ['simit', 'armut'],
    selectedCharacter: 'simit',
    soundOn: true,
    quality: 'high',
  };
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function sameType(value, fallback) {
  if (Array.isArray(fallback)) return Array.isArray(value) && value.every((v) => typeof v === 'string');
  if (typeof fallback === 'number') return Number.isFinite(value);
  return typeof value === typeof fallback;
}

// Eski, bozuk ya da elle değiştirilmiş kayıtta yanlış tipteki alan varsayılana düşer:
// ör. "soundOn":"false" sesi açık sanmasın, "unlocked":"simit" karakter sistemini bozmasın.
function sanitize(parsed) {
  const save = defaultSave();
  for (const key of Object.keys(save)) {
    if (key !== 'schemaVersion' && key in parsed && sameType(parsed[key], save[key])) save[key] = parsed[key];
  }
  return save;
}

// backend: localStorage benzeri { getItem, setItem }. Erişilemiyorsa null verilir;
// oyun yine varsayılanlarla çalışır.
export function createStorage(backend) {
  return {
    load() {
      try {
        const raw = backend ? backend.getItem(STORAGE_KEY) : null;
        if (!raw) return defaultSave();
        const parsed = JSON.parse(raw);
        if (!isPlainObject(parsed)) return defaultSave();
        return sanitize(parsed);
      } catch {
        return defaultSave();
      }
    },
    save(data) {
      try {
        if (!backend) return false;
        backend.setItem(STORAGE_KEY, JSON.stringify(data));
        return true;
      } catch {
        return false;
      }
    },
  };
}

// Tarayıcıda localStorage'a erişmek bile (ör. bazı gizli modlarda) hata fırlatabilir.
export function getBrowserBackend() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
