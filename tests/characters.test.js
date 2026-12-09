import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveCharacter } from '../src/render/characters.js';

test('bilinmeyen karakter Simit çizimine düşer', () => {
  assert.equal(resolveCharacter('yok').def.id, 'simit');
});

test('dört karakterin de kendi çizicisi var', () => {
  for (const id of ['simit', 'armut', 'kedi', 'keci']) assert.equal(resolveCharacter(id).def.id, id);
  assert.notEqual(resolveCharacter('armut').draw, resolveCharacter('simit').draw);
});

test('aynı id için her karede aynı sonuç nesnesi döner (yeni nesne üretilmez)', () => {
  assert.equal(resolveCharacter('simit'), resolveCharacter('simit'));
});
