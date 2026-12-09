import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createAudio } from '../src/engine/audio.js';
import { SOUNDS } from '../src/config/sounds.js';

// iOS: görüşme/Siri sonrası bağlam 'interrupted' kalabilir; ilk dokunuşta yeniden açılmalı.
test('askıda ya da kesintiye uğramış bağlam dokunuşta devam ettirilir', () => {
  let resumed = 0;
  class FakeContext {
    constructor() { this.state = 'interrupted'; this.sampleRate = 8; }
    createBuffer() { return { getChannelData: () => new Float32Array(8) }; }
    resume() { resumed++; }
    suspend() {}
  }
  globalThis.AudioContext = FakeContext;
  try {
    const audio = createAudio(SOUNDS);
    audio.unlock();
    assert.equal(resumed, 1);
  } finally {
    delete globalThis.AudioContext;
  }
});

test('Web Audio yoksa hiçbir çağrı hata vermez', () => {
  const audio = createAudio(SOUNDS);
  audio.unlock();
  audio.play('jump');
  audio.setEnabled(false);
  audio.suspend();
  audio.resume();
});
