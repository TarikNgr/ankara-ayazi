// URL bayrakları: ?debug=1 (FPS, hitbox, klavye; &hitbox=0 kutuları gizler), ?seed=N (tekrarlanabilir dizilim),
// ?zone=N (yalnızca debug: koşu N. bölgenin başından başlar).
function intParam(params, name) {
  const text = params.get(name);
  return text !== null && /^\d+$/.test(text) ? Number(text) : null;
}

export function getFlags(search) {
  const params = new URLSearchParams(search);
  const debug = params.get('debug') === '1';
  // hitbox=0: debug açıkken çarpışma kutularını gizler (temiz ekran görüntüsü için).
  const hitbox = debug && params.get('hitbox') !== '0';
  return { debug, hitbox, seed: intParam(params, 'seed'), zone: debug ? intParam(params, 'zone') : null };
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
