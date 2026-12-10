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
        drawRoadsideBack(ctx, cam, z * TUNING.zoneLength + d, TUNING, detail);
        drawRoadsideProps(ctx, cam, z * TUNING.zoneLength + d, TUNING, detail);
      }
    }
  }
  assert.deepEqual(errors, []);
});
