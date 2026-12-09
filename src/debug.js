// URL bayrakları: ?debug=1 (FPS, hitbox, klavye), ?seed=N (tekrarlanabilir dizilim).
export function getFlags(search) {
  const params = new URLSearchParams(search);
  const seedText = params.get('seed');
  const seed = seedText !== null && /^\d+$/.test(seedText) ? Number(seedText) : null;
  return { debug: params.get('debug') === '1', seed };
}

export function createFpsMeter(el) {
  let frames = 0;
  let elapsed = 0;
  return {
    tick(dt) {
      frames++;
      elapsed += dt;
      if (elapsed >= 0.5) {
        el.textContent = `${Math.round(frames / elapsed)} FPS`;
        frames = 0;
        elapsed = 0;
      }
    },
  };
}
