// Tabela ve ekran zamanlaması: saf yardımcılar (çizim ve gösterim sayacı aynı sonucu görsün).

// LED ekran döngüsü: her döngünün başı soyut görüntü, son adShare kesri reklam.
// index: kaçıncı döngü; reklam bu numarayla seçilir, her döngüde sıradaki kayıt gelir.
export function ledState(time, cfg, out) {
  const index = Math.floor(time / cfg.cycle);
  out.index = index;
  out.showAd = time - index * cfg.cycle >= cfg.cycle * (1 - cfg.adShare);
  return out;
}

export function busRoute(serial, routes) {
  return routes[serial % routes.length];
}
