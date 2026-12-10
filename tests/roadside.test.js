import { test } from 'node:test';
import assert from 'node:assert/strict';
import { facadeAt, propAt } from '../src/game/roadside.js';
import { billboardDist, buildingDist, signDist, signSide } from '../src/game/ad-slots.js';
import { ROADSIDE } from '../src/config/roadside.js';
import { ZONES } from '../src/config/zones.js';
import { TUNING } from '../src/config/tuning.js';

const SEGMENTS = Math.ceil((TUNING.zoneLength * ZONES.length * 2) / ROADSIDE.segmentLength);
const out = { dist0: 0, dist1: 0, zoneIndex: 0, skip: false, ad: false, height: 0, variant: 0, seed: 0 };
const prop = { type: null, dist: 0, side: 0, zoneIndex: 0 };

test('her bölgenin yol kenarı stili ve süsleri config\'de tanımlı', () => {
  for (const z of ZONES) {
    assert.ok(ROADSIDE.styles[z.roadside.style], z.id);
    for (const k of Object.keys(z.roadside.props)) assert.ok(ROADSIDE.props[k], `${z.id}: ${k}`);
  }
});

test('cephe bölütü belirleyicidir ve yüksekliği stil aralığındadır', () => {
  for (let i = 0; i < SEGMENTS; i++) {
    for (const side of [-1, 1]) {
      facadeAt(i, side, TUNING, out);
      const a = { ...out };
      facadeAt(i, side, TUNING, out);
      assert.deepEqual(out, a);
      const style = ROADSIDE.styles[ZONES[out.zoneIndex].roadside.style];
      if (!out.skip) assert.ok(out.height >= style.minHeight && out.height <= style.maxHeight, `${i} ${out.height}`);
    }
  }
});

test('cephe ve ağaçlar dev pano ile reklam binasının yerini boş bırakır', () => {
  const ads = [];
  for (let i = 0; billboardDist(i, TUNING) < SEGMENTS * ROADSIDE.segmentLength; i++) {
    const d = billboardDist(i, TUNING);
    ads.push([signSide(i), d - ROADSIDE.adMargin, d + ROADSIDE.adMargin]);
  }
  for (let i = 0; buildingDist(i, TUNING) < SEGMENTS * ROADSIDE.segmentLength; i++) {
    const d = buildingDist(i, TUNING);
    ads.push([-signSide(i), d, d + TUNING.ads.building.depth]);
  }
  let overlaps = 0;
  for (let i = 0; i < SEGMENTS; i++) {
    for (const side of [-1, 1]) {
      facadeAt(i, side, TUNING, out);
      if (out.skip || ZONES[out.zoneIndex].calm) continue;
      for (const [s, a, b] of ads) if (s === side && out.dist0 < b && out.dist1 > a) overlaps++;
    }
  }
  assert.equal(overlaps, 0);
});

test('süsler lamba ve tabelalardan en az 2 m uzakta, Anıtkabir\'de yalnızca sade öğeler', () => {
  const signs = [];
  for (let i = 0; signDist(i, TUNING) < SEGMENTS * ROADSIDE.segmentLength; i++) signs.push(signDist(i, TUNING));
  const seen = new Set();
  const n = Math.floor((SEGMENTS * ROADSIDE.segmentLength) / ROADSIDE.propSpacing);
  for (let j = 0; j < n; j++) {
    propAt(j, TUNING, prop);
    if (!prop.type) continue;
    seen.add(prop.type);
    const lamp = TUNING.world.lampSpacing;
    const toLamp = Math.abs(prop.dist - Math.round(prop.dist / lamp) * lamp);
    assert.ok(toLamp >= 2, `lamba ${prop.dist}`);
    for (const s of signs) assert.ok(Math.abs(s - prop.dist) >= 2, `tabela ${prop.dist}`);
    if (ZONES[prop.zoneIndex].calm) assert.ok(['karYigini', 'bank'].includes(prop.type), prop.type);
  }
  assert.ok(seen.size >= 6, [...seen].join(','));
});

test('yol kenarı her bölgede eksik renk olmadan çizilir', async () => {
  const { drawRoadsideBack, drawRoadsideProps } = await import('../src/render/roadside.js');
  const { createCamera, resizeCamera } = await import('../src/engine/projection.js');
  const cam = createCamera();
  resizeCamera(cam, 390, 844, TUNING.camera);
  const errors = [];
  const ctx = new Proxy({}, {
    get(t, k) { return k in t ? t[k] : () => {}; },
    set(t, k, v) { if ((k === 'fillStyle' || k === 'strokeStyle') && v == null) errors.push(k); t[k] = v; return true; },
  });
  for (let z = 0; z < ZONES.length; z++) {
    for (const detail of [true, false]) {
      for (let d = 0; d < TUNING.zoneLength; d += 97) {
        drawRoadsideBack(ctx, cam, z * TUNING.zoneLength + d, TUNING, detail, () => {});
        drawRoadsideProps(ctx, cam, z * TUNING.zoneLength + d, TUNING, detail);
      }
    }
  }
  assert.deepEqual(errors, []);
});

function spyCtx() {
  const log = { fills: 0, fadedFills: 0 };
  const t = { globalAlpha: 1 };
  const ctx = new Proxy(t, {
    get(o, k) {
      if (k in o) return o[k];
      if (k === 'fill' || k === 'fillRect') return () => { log.fills++; if (o.globalAlpha < 1) log.fadedFills++; };
      return () => {};
    },
    set(o, k, v) { o[k] = v; return true; },
  });
  return { ctx, log, state: t };
}

async function camera() {
  const { createCamera, resizeCamera } = await import('../src/engine/projection.js');
  const cam = createCamera();
  resizeCamera(cam, 390, 844, TUNING.camera);
  return cam;
}

test('reklam dekoru bina bölütleriyle aynı uzaktan-yakına sırada araya çizilir', async () => {
  const { drawRoadsideBack } = await import('../src/render/roadside.js');
  const cam = await camera();
  const ranges = [];
  drawRoadsideBack(spyCtx().ctx, cam, 1000, TUNING, true, (ctx, d0, d1) => ranges.push([d0, d1]));
  assert.ok(ranges.length > 5);
  for (let k = 1; k < ranges.length; k++) assert.equal(ranges[k][1], ranges[k - 1][0], 'bitişik ve uzaktan yakına');
  assert.ok(ranges.at(-1)[0] <= 1000 - TUNING.camera.playerZ);
  assert.ok(ranges[0][1] >= 1000 + TUNING.camera.drawDistance - TUNING.camera.playerZ);
});

test('ufka yakın bölütler saydamlıkla belirir, bağlam saydamlığı geri döner', async () => {
  const { drawRoadsideBack } = await import('../src/render/roadside.js');
  const cam = await camera();
  const { ctx, log, state } = spyCtx();
  drawRoadsideBack(ctx, cam, 100, TUNING, true, () => {});
  assert.ok(log.fadedFills > 0);
  assert.equal(state.globalAlpha, 1);
});

test('Düşük kalite orman ve şehir çizimini belirgin azaltır', async () => {
  const { drawRoadsideBack } = await import('../src/render/roadside.js');
  const cam = await camera();
  for (const id of ['odtu', 'kizilay']) {
    const d = ZONES.findIndex((z) => z.id === id) * TUNING.zoneLength + 200;
    const hi = spyCtx();
    const lo = spyCtx();
    drawRoadsideBack(hi.ctx, cam, d, TUNING, true, () => {});
    drawRoadsideBack(lo.ctx, cam, d, TUNING, false, () => {});
    assert.ok(lo.log.fills < hi.log.fills * 0.7, `${id}: ${lo.log.fills} / ${hi.log.fills}`);
  }
});

test('Kızılay\'da yol kenarı binaları kamera boyunu aşmaz (LED ekran ve neon görünür kalır)', () => {
  const style = ROADSIDE.styles[ZONES.find((z) => z.id === 'kizilay').roadside.style];
  assert.ok(style.maxHeight < TUNING.camera.height, `${style.maxHeight}`);
});

test('Tunalı kafe sırası: tente, teras ve config\'deki adlarla tabela çizilir', async () => {
  const { CAFE_NAMES } = await import('../src/config/lines.js');
  assert.ok(CAFE_NAMES.length >= 6);
  for (const n of CAFE_NAMES) assert.ok([...n].length <= 10, n);
  assert.ok(ROADSIDE.styles[ZONES.find((z) => z.id === 'tunali').roadside.style].cafe);
  const { drawRoadsideBack } = await import('../src/render/roadside.js');
  const cam = await camera();
  const texts = [];
  const ctx = new Proxy({ globalAlpha: 1 }, {
    get(o, k) { if (k in o) return o[k]; if (k === 'fillText') return (t) => texts.push(t); return () => {}; },
    set(o, k, v) { o[k] = v; return true; },
  });
  const d = ZONES.findIndex((z) => z.id === 'tunali') * TUNING.zoneLength;
  for (let k = 0; k < 20; k++) drawRoadsideBack(ctx, cam, d + k * 30, TUNING, true, () => {});
  assert.ok(texts.length > 0);
  for (const t of texts) assert.ok(CAFE_NAMES.includes(t), t);
});

test('kafe katı Tunalı çizim maliyetini en fazla iki katına çıkarır', async () => {
  const { drawRoadsideBack } = await import('../src/render/roadside.js');
  const cam = await camera();
  const d = ZONES.findIndex((z) => z.id === 'tunali') * TUNING.zoneLength;
  const count = (detail) => {
    const s = spyCtx();
    for (let k = 0; k < 20; k++) drawRoadsideBack(s.ctx, cam, d + 40 + k * 31, TUNING, detail, () => {});
    return s.log.fills;
  };
  const style = ROADSIDE.styles.cafe;
  const withCafe = [count(true), count(false)];
  style.cafe = false;
  const without = [count(true), count(false)];
  style.cafe = true;
  assert.ok(withCafe[0] <= without[0] * 2, `Yüksek ${withCafe[0]} / ${without[0]}`);
  assert.ok(withCafe[1] <= without[1] * 1.5, `Düşük ${withCafe[1]} / ${without[1]}`);
});

test('Kızılay\'da binalar arası ağaçlar da kamera boyunu aşmaz', () => {
  const style = ROADSIDE.styles[ZONES.find((z) => z.id === 'kizilay').roadside.style];
  assert.ok((style.gapTreeHeight ?? ROADSIDE.gapTree.height) < TUNING.camera.height);
});
