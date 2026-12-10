import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { encodePng } from '../tools/png.mjs';

const root = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root));

function pngSize(buf) {
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
}

test('encodePng geçerli PNG imzası ve boyutu yazar', () => {
  const png = encodePng(2, 3, new Uint8Array(2 * 3 * 4).fill(255));
  assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  assert.deepEqual(pngSize(png), { w: 2, h: 3 });
});

test('manifest: ad, yön, göreli yollar', () => {
  const m = JSON.parse(read('manifest.json'));
  assert.equal(m.name, 'Ankara Ayazı');
  assert.equal(m.short_name, 'Ankara Ayazı');
  assert.equal(m.lang, 'tr');
  assert.equal(m.start_url, './');
  assert.equal(m.scope, './');
  assert.equal(m.display, 'standalone');
  assert.equal(m.orientation, 'portrait');
  assert.ok(m.icons.some((i) => i.purpose === 'maskable'));
});

test('manifest ikonları var ve boyutları doğru', () => {
  const m = JSON.parse(read('manifest.json'));
  for (const icon of m.icons) {
    assert.ok(existsSync(new URL(icon.src, root)), icon.src);
    const [w, h] = icon.sizes.split('x').map(Number);
    assert.deepEqual(pngSize(read(icon.src)), { w, h }, icon.src);
  }
  assert.deepEqual(pngSize(read('assets/icons/apple-touch-icon.png')), { w: 180, h: 180 });
});

test('index.html manifest ve ikonlara bağlı', () => {
  const html = read('index.html').toString();
  assert.match(html, /<link rel="manifest" href="\.\/manifest\.json">/);
  assert.match(html, /rel="apple-touch-icon" href="\.\/assets\/icons\/apple-touch-icon\.png"/);
  assert.match(html, /rel="icon"/);
});
