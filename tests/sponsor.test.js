import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSponsor } from '../src/ui/sponsor.js';

function fakeEl() {
  const attrs = {};
  const classes = new Set();
  const text = { textContent: '' };
  const img = { src: '', hidden: true };
  return {
    attrs, classes, text, img,
    querySelector: (sel) => (sel === '.sponsor-img' ? img : text),
    setAttribute: (k, v) => { attrs[k] = v; },
    removeAttribute: (k) => { delete attrs[k]; },
    classList: { toggle: (c, on) => (on ? classes.add(c) : classes.delete(c)) },
  };
}

test('linkli reklam yeni sekmede, noopener ile açılır', () => {
  const el = fakeEl();
  createSponsor(el, 'Varsayılan').show({ text: 'Çaycı', link: 'https://ornek.com' }, false);
  assert.equal(el.text.textContent, 'Çaycı');
  assert.equal(el.attrs.href, 'https://ornek.com');
  assert.equal(el.attrs.target, '_blank');
  assert.equal(el.attrs.rel, 'noopener');
  assert.equal(el.classes.has('hidden'), false);
});

test('linksiz ya da reklamsız alan tıklanamaz, varsayılan metin', () => {
  const el = fakeEl();
  const sponsor = createSponsor(el, 'Varsayılan');
  sponsor.show({ text: 'A', link: 'https://x.com' }, false);
  sponsor.show(null, false);
  assert.equal(el.text.textContent, 'Varsayılan');
  assert.equal('href' in el.attrs, false);
  assert.equal('target' in el.attrs, false);
});

test('Anıtkabir: alan gizlenir', () => {
  const el = fakeEl();
  createSponsor(el, 'V').show(null, true);
  assert.equal(el.classes.has('hidden'), true);
});

test('görselli sponsor görseli gösterir', () => {
  const el = fakeEl();
  const sponsor = createSponsor(el, 'V', './assets/ads/');
  sponsor.show({ text: null, image: 'afis.webp', link: null }, false);
  assert.equal(el.img.src, './assets/ads/afis.webp');
  assert.equal(el.img.hidden, false);
  assert.equal(el.text.textContent, '');
  sponsor.show(null, false);
  assert.equal(el.img.hidden, true);
  assert.equal(el.text.textContent, 'V');
});
