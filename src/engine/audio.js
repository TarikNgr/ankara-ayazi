// Web Audio ile sentez. Bağlam ilk dokunuşta açılır (iOS kuralı). Ses kapalıyken ya da tarayıcı
// Web Audio desteklemiyorsa play hiçbir şey yapmaz. Web Audio düğümleri tek kullanımlıktır;
// her efekt birkaç küçük düğüm üretir (kare başına değil, olay başına).
const DEFAULT_ATTACK = 0.01;

export function createAudio(sounds) {
  let ctx = null;
  let noise = null;
  let enabled = true;

  function context() {
    if (ctx) return ctx;
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return ctx;
  }

  function envelope(gainNode, t, def) {
    const attack = def.attack ?? DEFAULT_ATTACK;
    gainNode.gain.setValueAtTime(0.0001, t);
    gainNode.gain.exponentialRampToValueAtTime(def.gain, t + attack);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, t + def.duration);
  }

  function playOsc(def, t, ratio) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = def.wave;
    osc.frequency.setValueAtTime(def.freq * ratio, t);
    osc.frequency.exponentialRampToValueAtTime(def.freqEnd * ratio, t + def.duration);
    envelope(gain, t, def);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + def.duration + 0.02);
  }

  function playNoise(def, t) {
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    src.buffer = noise;
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(def.filter, t);
    filter.frequency.exponentialRampToValueAtTime(def.filterEnd, t + def.duration);
    envelope(gain, t, def);
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(t);
    src.stop(t + def.duration + 0.02);
  }

  return {
    unlock() {
      if (!enabled) return;
      const c = context();
      // iOS görüşme/Siri sonrası 'interrupted' bırakabilir; kapalı değilse her durumda devam ettir.
      if (c && c.state !== 'running' && c.state !== 'closed') c.resume();
    },
    setEnabled(value) {
      enabled = value;
      if (!ctx) return;
      if (value) ctx.resume();
      else ctx.suspend();
    },
    suspend() {
      if (ctx) ctx.suspend();
    },
    resume() {
      if (ctx && enabled) ctx.resume();
    },
    // pitchStep: yarım ton cinsinden perde kaydırma (art arda toplama).
    play(name, pitchStep = 0) {
      if (!enabled || !ctx || ctx.state !== 'running') return;
      const def = sounds[name];
      if (!def) return;
      const t = ctx.currentTime;
      if (def.type === 'noise') playNoise(def, t);
      else playOsc(def, t, Math.pow(2, pitchStep / 12));
    },
  };
}
