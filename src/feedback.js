import { ZONES } from './config/zones.js';
import { computeScore } from './game/results.js';

// Oyun olaylarına (game.events) sunum tepkisi: ses, altyazı replik, bölge şeridi.
// Sakin bölgede (Anıtkabir yolu) bölge zili, otobüs üstü sesi ve perde yükselmesi yok;
// replikleri de seçici zaten vermez.
export function createFeedback({ audio, subtitles, banner, director, sounds, text, tuning }) {
  let collectStep = 0;
  let lastCollect = -Infinity;
  let best = 0;
  let recordSaid = false;
  let idleSaid = false;
  let lastInput = 0;

  function say(key, sub, now, zone) {
    const line = director.request(key, sub, now, zone, Math.random);
    if (line) subtitles.show(line, now);
    return line !== null;
  }

  function playCollect(now, calm) {
    const c = sounds.collect;
    if (now - lastCollect > c.resetAfter) collectStep = 0;
    lastCollect = now;
    audio.play('collect', calm ? 0 : collectStep * c.stepSemitones);
    if (collectStep < c.maxSteps) collectStep++;
  }

  function playSounds(e, now, calm) {
    if (e.jump) audio.play('jump');
    if (e.slide) audio.play('slide');
    if (e.lane) audio.play('lane');
    if (e.collect > 0) playCollect(now, calm);
    if (e.powerup) audio.play('powerup');
    if (e.shieldBreak) audio.play('shieldBreak');
    if (e.crash) audio.play('crash');
    if (e.frost) audio.play('frost');
    if (e.busTop && !calm) audio.play('busTop');
    if (e.zone >= 0 && !calm) audio.play('zone');
  }

  function placeTexts(game, e, now, zone) {
    if (e.round) {
      banner.show(text.roundComplete, now, tuning.banner.roundDuration);
    } else if (e.zone >= 0) {
      banner.show(zone.name, now, tuning.banner.duration);
      say('zoneEnter', zone.id, now, zone);
    }
  }

  function runLines(game, e, now, zone) {
    if (e.powerup) say('powerup', e.powerup, now, zone);
    if (e.busTop) say('busTop', null, now, zone);
    if (e.nearMiss) say('nearMiss', null, now, zone);
    if (!recordSaid && best > 0 && computeScore(game.distance, game.collected, tuning) > best) {
      recordSaid = say('newRecord', null, now, zone);
    }
    // Hareketsizlik koşu zamanıyla ölçülür: duraklatma ve geri sayım sayılmaz.
    const idle = game.time - lastInput >= tuning.lines.idleAfter;
    if (idle && !idleSaid) idleSaid = say('idle', null, now, zone);
    if (!idle) idleSaid = false;
  }

  return {
    onRunStart(game, bestScore, now) {
      best = bestScore;
      recordSaid = false;
      idleSaid = false;
      collectStep = 0;
      lastInput = game.time;
      subtitles.hide();
      banner.hide();
      say('start', null, now, ZONES[game.zoneIndex]);
    },
    onInput(game) {
      lastInput = game.time;
    },
    // now: sahne zamanı (sn; replik aralıkları ve yazı süreleri için).
    onFrame(game, now) {
      const e = game.events;
      const zone = ZONES[game.zoneIndex];
      playSounds(e, now, zone.calm);
      placeTexts(game, e, now, zone);
      if (!game.crashed) runLines(game, e, now, zone);
      subtitles.update(now);
      banner.update(now);
    },
    onEnd() {
      subtitles.hide();
      banner.hide();
    },
  };
}
