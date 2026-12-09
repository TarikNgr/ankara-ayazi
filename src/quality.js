// Otomatik kalite: koşunun ilk birkaç saniyesinde ortalama FPS ölçülür; düşükse Düşük'e geçilir.
// Gerçek (sınırlanmamış) kare süreleri verilir: sınırlı dt yavaş cihazda ölçümü uzatırdı.
// maxDt'den uzun boşluklar (sekme dönüşü, duraklatma) örneğe katılmaz. Saf modül.
export function createFpsSampler(seconds, maxDt = Infinity) {
  const s = {
    frames: 0,
    time: 0,
    done: false,
    average: 0,
    add(dt) {
      if (s.done || dt > maxDt) return;
      s.frames++;
      s.time += dt;
      if (s.time >= seconds) {
        s.done = true;
        s.average = s.frames / s.time;
      }
    },
  };
  return s;
}

export function shouldDowngrade(sampler, quality, tuning) {
  return quality === 'high' && sampler.done && sampler.average < tuning.quality.autoMinFps;
}
