import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveCharacter } from '../src/render/characters.js';

test('bilinmeyen karakter Simit çizimine düşer', () => {
  assert.equal(resolveCharacter('yok').def.id, 'simit');
});

test('çizicisi henüz olmayan karakter Simit çizimine düşer', () => {
  assert.equal(resolveCharacter('armut').def.id, 'simit');
});

test('aynı id için her karede aynı sonuç nesnesi döner (yeni nesne üretilmez)', () => {
  assert.equal(resolveCharacter('simit'), resolveCharacter('simit'));
});
