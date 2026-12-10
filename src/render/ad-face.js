// Reklam yüzeyi: kameraya bakan bir dikdörtgene görsel ya da metin. Metin fillText'in maxWidth'iyle
// sıkıştırılır, yüzeyden asla taşmaz; okunamayacak kadar küçükse hiç yazılmaz.
const FONTS = [];
for (let px = 0; px <= 64; px++) FONTS.push(`800 ${px}px Nunito, system-ui, sans-serif`);

// Görseller ilk ihtiyaçta bir kez yüklenir; başarısız olan oturumda tekrar denenmez.
// Node'da (test) ya da Image yoksa her zaman null: metin gösterilir.
export function createAdImages(path) {
  const cache = new Map();
  return {
    get(name) {
      let entry = cache.get(name);
      if (!entry) {
        if (typeof Image === 'undefined') return null;
        const img = new Image();
        entry = { img, ready: false };
        img.onload = () => { entry.ready = true; };
        img.onerror = () => { entry.img = null; };
        img.src = path + name;
        cache.set(name, entry);
      }
      return entry.ready ? entry.img : null;
    },
  };
}

function drawImageContain(ctx, img, x, y, w, h) {
  const s = Math.min(w / img.naturalWidth, h / img.naturalHeight);
  const iw = img.naturalWidth * s;
  const ih = img.naturalHeight * s;
  ctx.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih);
}

export function drawAdFace(ctx, x, y, w, h, ad, ads, tuning) {
  const colors = tuning.colors;
  ctx.fillStyle = colors.adBoard;
  ctx.fillRect(x, y, w, h);
  const img = ad && ad.image ? ads.images.get(ad.image) : null;
  if (img) {
    drawImageContain(ctx, img, x, y, w, h);
    return;
  }
  const px = Math.min(64, Math.floor(h * 0.42));
  if (px < tuning.ads.minTextPx) return;
  ctx.fillStyle = colors.adText;
  ctx.font = FONTS[px];
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(ad && ad.text ? ad.text : ads.defaultText, x + w / 2, y + h / 2, w * 0.9);
}
