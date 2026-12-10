// Service worker yalnızca yayında (HTTPS, yerel ağ dışı) kaydedilir: geliştirirken eski dosyaları
// önbellekte tutup değişiklikleri gizlemesin. ?nosw=1 her zaman kapatır, ?sw=1 yerelde denemek için
// açar. Capacitor (Aşama 6) dosyaları zaten paketin içinden verir; orada gerekmez.
function isLocalHost(host) {
  if (host === 'localhost' || host === '[::1]' || host.endsWith('.local')) return true;
  const m = /^(\d+)\.(\d+)\.\d+\.\d+$/.exec(host);
  if (!m) return false;
  const a = +m[1];
  const b = +m[2];
  return a === 127 || a === 10 || (a === 192 && b === 168) || (a === 172 && b >= 16 && b <= 31);
}

export function shouldRegisterSw(url, native) {
  if (native || url.searchParams.get('nosw') === '1') return false;
  if (url.searchParams.get('sw') === '1') return true;
  return url.protocol === 'https:' && !isLocalHost(url.hostname);
}

// Sürüm adresle gider: SW cache adını buradan kurar, sürüm tek yerde (version.js) kalır.
export function registerSw(version, native) {
  if (!('serviceWorker' in navigator) || !shouldRegisterSw(new URL(location.href), native)) return;
  navigator.serviceWorker.register(`./sw.js?v=${encodeURIComponent(version)}`).catch((err) => {
    console.warn('Service worker kaydedilemedi', err);
  });
}
