// Canvas'ı CSS piksel cinsinden çizilecek şekilde kurar. DPR üst sınırı: yüksek DPR'li
// telefonlarda 3x çizim performansı öldürür, fark ise gözle zor seçilir.
export function setupCanvas(canvas, maxDpr) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const state = { canvas, ctx, width: 0, height: 0, dpr: 1, maxDpr };
  resizeCanvas(state);
  return state;
}

export function resizeCanvas(state) {
  const { canvas, ctx } = state;
  const width = canvas.clientWidth || window.innerWidth;
  const height = canvas.clientHeight || window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, state.maxDpr);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  state.width = width;
  state.height = height;
  state.dpr = dpr;
}
