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

import { readdirSync, statSync } from 'node:fs';
import { shouldRegisterSw } from '../src/engine/sw-register.js';

test('service worker yalnızca yayında kaydedilir', () => {
  const ok = (url, native = false) => shouldRegisterSw(new URL(url), native);
  assert.equal(ok('https://tarikngr.github.io/ankara-ayazi/'), true);
  assert.equal(ok('http://localhost:8000/'), false);
  assert.equal(ok('http://127.0.0.1:8000/'), false);
  assert.equal(ok('http://localhost:8000/?sw=1'), true);
  assert.equal(ok('http://192.168.1.5:8000/'), false);
  assert.equal(ok('https://10.0.0.2/'), false);
  assert.equal(ok('https://192.168.1.5/?sw=1'), true);
  assert.equal(ok('http://ornek.com/'), false);
  assert.equal(ok('https://ornek.com/?nosw=1'), false);
  assert.equal(ok('https://ornek.com/', true), false);
});

function walk(dir, ext) {
  const out = [];
  for (const name of readdirSync(new URL(dir, root))) {
    const rel = `${dir}${name}`;
    if (statSync(new URL(rel, root)).isDirectory()) out.push(...walk(`${rel}/`, ext));
    else if (name.endsWith(ext)) out.push(`./${rel}`);
  }
  return out;
}

test('önbellek listesi repodaki dosyalarla aynı', () => {
  const sw = read('sw.js').toString();
  const list = JSON.parse(/const PRECACHE = (\[[\s\S]*?\]);/.exec(sw)[1].replace(/'/g, '"').replace(/,\s*\]/, ']'));
  const expected = [
    './', './index.html', './styles.css', './manifest.json', './assets/ads/ads.json',
    ...walk('src/', '.js'), ...walk('assets/fonts/', '.woff2'), ...walk('assets/icons/', '.png'),
  ];
  assert.deepEqual([...list].sort(), [...expected].sort());
});

test('styles.css her fontu yerelden yükler, Google Fonts yok', () => {
  const css = read('styles.css').toString();
  const fonts = walk('assets/fonts/', '.woff2');
  assert.equal(fonts.length, 12);
  for (const f of fonts) assert.ok(css.includes(f.replace('./', '')), f);
  assert.ok(existsSync(new URL('assets/fonts/OFL.txt', root)));
  assert.doesNotMatch(css + read('index.html').toString(), /fonts\.googleapis|fonts\.gstatic/);
});

test('sw.js sürümü version.js ile aynı (sürüm artınca SW baytları değişsin, telefonlar güncellensin)', async () => {
  const { VERSION } = await import('../src/version.js');
  assert.match(read('sw.js').toString(), new RegExp(`const VERSION = '${VERSION.replace(/\./g, '\\.')}';`));
});
