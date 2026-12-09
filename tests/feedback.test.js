import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFeedback } from '../src/feedback.js';
import { createLineDirector } from '../src/game/line-director.js';
import { createEvents } from '../src/game/events.js';
import { LINES, UI_TEXT } from '../src/config/lines.js';
import { SOUNDS } from '../src/config/sounds.js';
import { TUNING } from '../src/config/tuning.js';

function setup() {
  const shown = [];
  const fb = createFeedback({
    audio: { play() {} },
    subtitles: { show: (t) => shown.push(t), update() {}, hide() {} },
    banner: { show() {}, update() {}, hide() {} },
    director: createLineDirector(LINES, TUNING),
    sounds: SOUNDS, text: UI_TEXT, tuning: TUNING,
  });
  const game = { zoneIndex: 0, time: 0, distance: 0, collected: 0, crashed: false, events: createEvents() };
  return { fb, game, shown };
}

// Hareketsizlik koşu zamanıyla ölçülür: duraklatma ve geri sayım "dondun mu" dedirtmez.
test('duraklatmadan dönünce idle repliği gelmez', () => {
  const { fb, game, shown } = setup();
  fb.onRunStart(game, 0, 0);
  fb.onInput(game);
  game.time = 1; // oyun zamanı duraklatmada ilerlemez; sahne zamanı 20 sn ilerledi
  fb.onFrame(game, 20);
  assert.ok(!shown.some((t) => LINES.idle.includes(t)));
  game.time = 1 + TUNING.lines.idleAfter + 0.1;
  fb.onFrame(game, 30);
  assert.ok(shown.some((t) => LINES.idle.includes(t)));
});
