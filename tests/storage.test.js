import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStorage, defaultSave, STORAGE_KEY, SCHEMA_VERSION } from '../src/engine/storage.js';

function memoryBackend(initial) {
  const data = new Map(initial ? [[STORAGE_KEY, initial]] : []);
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
  };
}

test('backend yoksa varsayılanlar döner', () => {
  assert.deepEqual(createStorage(null).load(), defaultSave());
});

test('getItem hata fırlatırsa (Safari gizli mod) varsayılanlar döner', () => {
  const backend = { getItem() { throw new Error('SecurityError'); }, setItem() {} };
  assert.deepEqual(createStorage(backend).load(), defaultSave());
});

test('bozuk JSON varsayılanlara düşer', () => {
  assert.deepEqual(createStorage(memoryBackend('{bozuk')).load(), defaultSave());
});

test('obje olmayan JSON varsayılanlara düşer', () => {
  assert.deepEqual(createStorage(memoryBackend('[1,2]')).load(), defaultSave());
});

test('kısmi kayıt varsayılanlarla birleşir ve şema güncellenir', () => {
  const save = createStorage(memoryBackend('{"bestScore":50,"schemaVersion":0}')).load();
  assert.equal(save.bestScore, 50);
  assert.equal(save.selectedCharacter, 'simit');
  assert.equal(save.schemaVersion, SCHEMA_VERSION);
});

test('kaydet-yükle gidiş dönüş aynı', () => {
  const storage = createStorage(memoryBackend());
  const data = { ...defaultSave(), totalPoints: 120, soundOn: false };
  assert.equal(storage.save(data), true);
  assert.deepEqual(storage.load(), data);
});

test('setItem hata fırlatırsa save false döner', () => {
  const backend = { getItem: () => null, setItem() { throw new Error('QuotaExceeded'); } };
  assert.equal(createStorage(backend).save(defaultSave()), false);
});

test('defaultSave her çağrıda yeni kopya verir', () => {
  const a = defaultSave();
  a.unlocked.push('kedi');
  assert.deepEqual(defaultSave().unlocked, ['simit', 'armut']);
});

test('yanlış tipteki alanlar varsayılana düşer', () => {
  const raw = '{"soundOn":"false","unlocked":"simit","bestScore":"x","totalPoints":1e999,"selectedCharacter":5}';
  const save = createStorage(memoryBackend(raw)).load();
  assert.equal(save.soundOn, true);
  assert.deepEqual(save.unlocked, ['simit', 'armut']);
  assert.equal(save.bestScore, 0);
  assert.equal(save.totalPoints, 0);
  assert.equal(save.selectedCharacter, 'simit');
});

test('doğru tipteki alanlar korunur', () => {
  const save = createStorage(memoryBackend('{"unlocked":["simit","kedi"],"soundOn":false}')).load();
  assert.deepEqual(save.unlocked, ['simit', 'kedi']);
  assert.equal(save.soundOn, false);
});

test('içinde metin olmayan dizi varsayılana düşer', () => {
  const save = createStorage(memoryBackend('{"unlocked":["simit",3]}')).load();
  assert.deepEqual(save.unlocked, ['simit', 'armut']);
});
