import { test } from 'node:test';
import assert from 'node:assert/strict';
import { truncateAdText, normalizeAds, isAdActive, localDateString, createAdBook } from '../src/game/ads.js';
import { ZONES } from '../src/config/zones.js';

const ok = (extra) => ({ id: 'a', zone: 'kizilay', type: 'tabela', text: 'Simitçi', ...extra });

test('kısaltma: 40 kod noktasını geçen metin 39 + … olur', () => {
  const t = truncateAdText('a'.repeat(41), 40);
  assert.equal(Array.from(t).length, 40);
  assert.ok(t.endsWith('…'));
  assert.equal(truncateAdText('b'.repeat(40), 40), 'b'.repeat(40));
  assert.equal(Array.from(truncateAdText('ğ'.repeat(45), 40)).length, 40);
  assert.equal(Array.from(truncateAdText('😀'.repeat(45), 40)).length, 40);
});

test('normalize: dizi olmayan girdi boş liste verir', () => {
  for (const raw of [null, undefined, 'x', 5, [], {}, { ads: 'x' }, { ads: null }]) {
    assert.deepEqual(normalizeAds(raw, ZONES), []);
  }
});

test('normalize: geçersiz kayıtlar atlanır ve bildirilir', () => {
  const bad = [
    ok({ id: '' }),
    ok({ id: 'b', type: 'uçan' }),
    ok({ id: 'c', zone: 'paris' }),
    ok({ id: 'd', text: undefined }),
    ok({ id: 'e', start: '2026-13-40' }),
    ok({ id: 'f', start: '2026-05-02', end: '2026-05-01' }),
    'string',
  ];
  const warned = [];
  const out = normalizeAds({ ads: [ok(), ok(), ...bad] }, ZONES, (m) => warned.push(m));
  assert.deepEqual(out.map((a) => a.id), ['a']);
  assert.equal(warned.length, bad.length + 1); // tekrarlanan id dahil
});

test('normalize: güvensiz link ve görsel yolu yok sayılır', () => {
  const out = normalizeAds({ ads: [
    ok({ link: 'javascript:alert(1)' }),
    ok({ id: 'g', link: 'https://ornek.com' }),
    ok({ id: 'h', image: '../x.png' }),
    ok({ id: 'i', image: 'afis.webp', text: undefined }),
    ok({ id: 'j', image: 'a/b.png', text: undefined }),
  ] }, ZONES);
  const byId = Object.fromEntries(out.map((a) => [a.id, a]));
  assert.equal(byId.a.link, null);
  assert.equal(byId.g.link, 'https://ornek.com');
  assert.equal(byId.h.image, null);
  assert.equal(byId.i.image, 'afis.webp');
  assert.equal(byId.j, undefined);
});

test('normalize: zone "*" kabul edilir, eksik alanlar null', () => {
  const [a] = normalizeAds({ ads: [ok({ zone: '*' })] }, ZONES);
  assert.equal(a.zone, '*');
  assert.equal(a.image, null);
  assert.equal(a.start, null);
});

test('aktiflik: start ve end günleri dahil', () => {
  const ad = { start: '2026-12-01', end: '2026-12-10' };
  assert.equal(isAdActive(ad, '2026-11-30'), false);
  assert.equal(isAdActive(ad, '2026-12-01'), true);
  assert.equal(isAdActive(ad, '2026-12-10'), true);
  assert.equal(isAdActive(ad, '2026-12-11'), false);
  assert.equal(isAdActive({ start: null, end: null }, '2026-01-01'), true);
});

test('yerel tarih YYYY-MM-DD', () => {
  assert.equal(localDateString(new Date(2026, 0, 5)), '2026-01-05');
});

test('book: bölge + "*" kayıtları sırayla döner, pasif kayıt yok', () => {
  const ads = normalizeAds({ ads: [
    ok({ id: 'k1' }),
    ok({ id: 'all', zone: '*' }),
    ok({ id: 'old', end: '2020-01-01' }),
    ok({ id: 'ulus', zone: 'ulus' }),
    ok({ id: 'uzun', text: 'x'.repeat(60) }),
  ] }, ZONES);
  const book = createAdBook(ads, ZONES, '2026-12-10', 40);
  const ids = [0, 1, 2, 3].map((i) => book.pick(0, 'tabela', i).id);
  assert.deepEqual(ids, ['k1', 'all', 'uzun', 'k1']);
  assert.equal(Array.from(book.pick(0, 'tabela', 2).text).length, 40);
  assert.equal(book.pick(0, 'pano', 0), null);
  assert.equal(book.pick(1, 'tabela', 1).id, 'ulus');
});

test('book: Anıtkabir bölgesinde hiçbir reklam yok', () => {
  const calm = ZONES.findIndex((z) => z.calm);
  const ads = normalizeAds({ ads: [ok({ zone: '*' }), ok({ id: 'x', zone: 'anitkabir', type: 'sponsor' })] }, ZONES);
  const book = createAdBook(ads, ZONES, '2026-12-10', 40);
  assert.equal(book.isCalm(calm), true);
  for (const type of ['tabela', 'bina', 'otobus', 'pano', 'sponsor']) assert.equal(book.pick(calm, type, 0), null);
  assert.equal(book.isCalm(0), false);
});

test('normalize: __proto__ id reddedilir', () => {
  assert.deepEqual(normalizeAds(JSON.parse('{"ads":[{"id":"__proto__","zone":"*","type":"tabela","text":"x"}]}'), ZONES), []);
});
