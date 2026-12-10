// sw.js içindeki PRECACHE listesini repodaki dosyalardan yeniden yazar.
// Kullanım: node tools/precache.mjs  (yeni modül/font/ikon ekledikten sonra)
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';

const root = new URL('../', import.meta.url);

function walk(dir, ext) {
  const out = [];
  for (const name of readdirSync(new URL(dir, root)).sort()) {
    const rel = `${dir}${name}`;
    if (statSync(new URL(rel, root)).isDirectory()) out.push(...walk(`${rel}/`, ext));
    else if (name.endsWith(ext)) out.push(`./${rel}`);
  }
  return out;
}

const files = [
  './', './index.html', './styles.css', './manifest.json', './assets/ads/ads.json',
  ...walk('src/', '.js'), ...walk('assets/fonts/', '.woff2'), ...walk('assets/icons/', '.png'),
];
const swUrl = new URL('sw.js', root);
const sw = readFileSync(swUrl, 'utf8');
const list = `const PRECACHE = [\n${files.map((f) => `  '${f}',`).join('\n')}\n];`;
writeFileSync(swUrl, sw.replace(/const PRECACHE = \[[\s\S]*?\];/, list));
console.log(`PRECACHE: ${files.length} dosya`);
