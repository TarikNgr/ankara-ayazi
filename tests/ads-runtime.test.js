import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TUNING } from '../src/config/tuning.js';
import { ZONES } from '../src/config/zones.js';
import { createAdsRuntime } from '../src/ads-runtime.js';
import { createObstaclePool } from '../src/game/obstacles.js';

function fakeSponsorEl() {
  const node = { textContent: '', hidden: true, src: '' };
  return { querySelector: () => node, setAttribute() {}, removeAttribute() {}, classList: { toggle() {} } };
}

test('koşu ortasında yüklenen reklamlar geride kalan slotları saymaz', async () => {
  const ads = { ads: [{ id: 't', zone: '*', type: 'tabela', text: 'T' }] };
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => ({ ok: true, json: async () => ads });
  let save = { adImpressions: {} };
  try {
    const rt = createAdsRuntime({
      view: {}, tuning: TUNING, zones: ZONES, text: { sponsorDefault: 'V' },
      storage: { save() {} }, getSave: () => save, sponsorEls: [fakeSponsorEl(), fakeSponsorEl()],
    });
    const game = { distance: 0, obstacles: createObstaclePool(2) };
    rt.onRunStart(game);
    game.distance = 3000;
    rt.onFrame(game);
    await rt.load();
    rt.onFrame(game);
    rt.flush();
    // Görüş mesafesi 150 m, tabela aralığı 150 m: en fazla 2 tabela görünür olabilir.
    assert.ok((save.adImpressions.t ?? 0) <= 2, JSON.stringify(save.adImpressions));
  } finally {
    globalThis.fetch = realFetch;
  }
});
