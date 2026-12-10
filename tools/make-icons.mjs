// PWA ikonlarını kodla çizer: gece göğünde sıcak bir simit ve kar taneleri.
// Kullanım: node tools/make-icons.mjs  → assets/icons/*.png (repoya eklenir).
import { writeFileSync } from 'node:fs';
import { encodePng } from './png.mjs';

const OUT = new URL('../assets/icons/', import.meta.url);
const SS = 3; // 3×3 süper örnekleme: kenarlar yumuşak olsun

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const SKY_TOP = hex('#151a3a');
const SKY_MID = hex('#3b2f63');
const SKY_LOW = hex('#c9877e');
const DOUGH = hex('#c47a35');
const SESAME = hex('#f6e6bd');
const GLOW = hex('#ffb066');

const mix = (a, b, t) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t);

// Sabit tohumlu basit RNG: ikon her üretimde aynı çıksın.
function rng(seed) {
  let s = seed;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}

function sky(v) {
  return v < 0.6 ? mix(SKY_TOP, SKY_MID, v / 0.6) : mix(SKY_MID, SKY_LOW, (v - 0.6) / 0.4);
}

// scale: simidin ikon içindeki büyüklüğü (maskable'da güvenli bölgeye sığsın diye küçük).
function makeScene(scale) {
  const r = rng(1923);
  const snow = Array.from({ length: 26 }, () => ({ x: r(), y: r() * 0.95, s: 0.006 + r() * 0.008 }));
  const seeds = Array.from({ length: 16 }, (_, i) => ({ a: (i / 16) * Math.PI * 2 + r() * 0.2, o: (r() - 0.5) * 0.9 }));
  const ro = 0.36 * scale;
  const ri = 0.15 * scale;
  const mid = (ro + ri) / 2;
  const half = (ro - ri) / 2;
  const cy = 0.5;

  return (x, y) => {
    let c = sky(y);
    const dg = Math.hypot(x - 0.5, y - cy);
    const glow = Math.max(0, 1 - dg / (0.5 * scale + 0.1)) * 0.45;
    c = mix(c, GLOW, glow * glow);
    for (const f of snow) if (Math.hypot(x - f.x, y - f.y) < f.s) c = mix(c, [255, 255, 255], 0.85);
    const dx = x - 0.5;
    const dy = y - cy;
    const d = Math.hypot(dx, dy);
    if (d > ri && d < ro) {
      const u = (d - mid) / half;
      const h = Math.sqrt(Math.max(0, 1 - u * u));
      // Torus normali, ışık sol üstten: simit hacimli ve sıcak görünsün.
      const nx = (dx / d) * u;
      const ny = (dy / d) * u;
      const lambert = Math.max(0, -0.45 * nx - 0.6 * ny + 0.66 * h);
      c = DOUGH.map((v) => Math.min(255, v * (0.45 + 0.85 * lambert)));
      const ang = Math.atan2(dy, dx);
      for (const s of seeds) {
        let da = Math.abs(ang - s.a);
        da = Math.min(da, Math.PI * 2 - da) * d;
        const dr = d - (mid + s.o * half);
        if ((da / (0.035 * scale)) ** 2 + (dr / (0.016 * scale)) ** 2 < 1) c = SESAME;
      }
    }
    return c;
  };
}

function render(size, scale) {
  const scene = makeScene(scale);
  const out = new Uint8Array(size * size * 4);
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const acc = [0, 0, 0];
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const c = scene((px + (sx + 0.5) / SS) / size, (py + (sy + 0.5) / SS) / size);
          acc[0] += c[0]; acc[1] += c[1]; acc[2] += c[2];
        }
      }
      const i = (py * size + px) * 4;
      out[i] = acc[0] / (SS * SS);
      out[i + 1] = acc[1] / (SS * SS);
      out[i + 2] = acc[2] / (SS * SS);
      out[i + 3] = 255;
    }
  }
  return encodePng(size, size, out);
}

const ICONS = [
  ['icon-192.png', 192, 1],
  ['icon-512.png', 512, 1],
  ['apple-touch-icon.png', 180, 1],
  // Maskable: içerik merkezdeki %80'lik güvenli dairede kalmalı.
  ['icon-maskable-512.png', 512, 0.78],
];
for (const [name, size, scale] of ICONS) {
  writeFileSync(new URL(name, OUT), render(size, scale));
  console.log('yazıldı', name);
}
