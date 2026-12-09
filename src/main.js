import { TUNING } from './config/tuning.js';
import { UI_TEXT } from './config/lines.js';
import { VERSION } from './version.js';
import { getFlags, createFpsMeter } from './debug.js';
import { createStorage, getBrowserBackend } from './engine/storage.js';
import { createRng } from './engine/rng.js';
import { createCamera, resizeCamera } from './engine/projection.js';
import { createLoop } from './engine/loop.js';
import { attachInput } from './engine/input.js';
import { createGame, updateGame } from './game/game.js';
import { queueAction } from './game/player.js';
import { setupCanvas, resizeCanvas } from './render/canvas.js';
import { buildBackground } from './render/background.js';
import { createSnow, resizeSnow, updateSnow } from './render/snow.js';
import { drawScene } from './render/scene.js';
import { createHud } from './ui/hud.js';
import { createScreens, fillTexts } from './ui/screens.js';
import { isLandscape } from './ui/orientation.js';

const flags = getFlags(location.search);
const storage = createStorage(getBrowserBackend());
const save = storage.load();

const app = document.getElementById('app');
const view = {
  canvas: setupCanvas(document.getElementById('game'), TUNING.maxDpr),
  cam: createCamera(),
  background: null,
  snow: null,
};
const hud = createHud(document.getElementById('hud'));
const screens = createScreens(app);
const fps = flags.debug ? createFpsMeter(document.getElementById('fps')) : null;

// Durumlar: start → running ⇄ paused → countdown → running
let mode = 'start';
let countdownLeft = 0;
let sceneTime = 0;
let game = newGame();

function newGame() {
  // Normal oyunda her koşu farklı; ?seed=N ile aynı dizilim tekrar üretilir.
  const seed = flags.seed ?? Math.floor(Math.random() * 2 ** 31);
  return createGame(seed, save.selectedCharacter, TUNING);
}

function layout() {
  resizeCanvas(view.canvas);
  const { width, height, dpr } = view.canvas;
  resizeCamera(view.cam, width, height, TUNING.camera);
  // Siluet her yeniden çizimde aynı görünsün diye sabit tohum.
  view.background = buildBackground(width, height, view.cam.horizonY, dpr, TUNING.colors, createRng(TUNING.defaultSeed));
  if (view.snow) resizeSnow(view.snow, width, height);
  else view.snow = createSnow(TUNING.snow.count, width, height, createRng(TUNING.defaultSeed + 1));
  const landscape = isLandscape();
  screens.showRotate(landscape);
  if (landscape) pause();
}

function startRun() {
  game = newGame();
  mode = 'running';
  screens.showStart(false);
  hud.show(true);
}

function pause() {
  if (mode !== 'running' && mode !== 'countdown') return;
  mode = 'paused';
  screens.showCountdown(false);
  screens.showPause(true);
}

function resume() {
  if (mode !== 'paused' || isLandscape()) return;
  screens.showPause(false);
  mode = 'countdown';
  countdownLeft = TUNING.countdownSeconds;
  screens.showCountdown(true);
}

function updateSoundButton() {
  const btn = document.getElementById('btn-sound');
  btn.textContent = save.soundOn ? UI_TEXT.soundOnIcon : UI_TEXT.soundOffIcon;
  btn.setAttribute('aria-label', UI_TEXT.soundLabel);
}

function tick(dt) {
  sceneTime += dt;
  if (mode === 'running') {
    updateGame(game, dt, TUNING);
  } else if (mode === 'countdown') {
    countdownLeft -= dt;
    screens.setCountdown(Math.ceil(countdownLeft));
    if (countdownLeft <= 0) {
      mode = 'running';
      screens.showCountdown(false);
    }
  } else if (mode === 'start') {
    // Başlangıç ekranında karakter yerinde nefes alır; yol akmaz.
    game.time = sceneTime;
  }
  updateSnow(view.snow, dt, sceneTime, TUNING);
  drawScene(view, game, TUNING, flags.debug);
  hud.update(game.collected, game.distance);
  if (fps) fps.tick(dt);
}

function bindUi() {
  fillTexts(app, UI_TEXT);
  document.getElementById('version').textContent = `${UI_TEXT.versionPrefix}${VERSION}`;
  document.getElementById('btn-pause').setAttribute('aria-label', UI_TEXT.pauseLabel);
  updateSoundButton();

  // pointerup yerine click: başlangıç ekranı kapanınca aynı dokunuşun "hayalet tıklaması"
  // yeni görünen duraklat/ses butonuna düşmesin.
  document.getElementById('start').addEventListener('click', startRun);
  document.getElementById('btn-pause').addEventListener('click', pause);
  document.getElementById('btn-resume').addEventListener('click', resume);
  document.getElementById('btn-sound').addEventListener('click', () => {
    // Ses Aşama 4'te gelecek; tercih şimdiden saklanır.
    save.soundOn = !save.soundOn;
    storage.save(save);
    updateSoundButton();
  });

  // Hareketler yalnızca koşu sırasında oyuncuya gider: menüde/duraklatmada kaydırma etkisiz.
  attachInput(app, (action) => {
    if (mode === 'running') queueAction(game.player, action, TUNING);
  }, { threshold: TUNING.swipeThreshold, keyboard: flags.debug });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  });
  window.addEventListener('resize', layout);
  window.addEventListener('orientationchange', layout);
  // Mobil Safari'de pinch-zoom hareketleri touch-action'a rağmen gelebiliyor.
  document.addEventListener('gesturestart', (e) => e.preventDefault());
}

if (flags.debug) {
  document.getElementById('fps').classList.remove('hidden');
  // Konsoldan/otomatik testten durumu okuyabilmek için.
  window.__game = () => ({ mode, game });
}
bindUi();
layout();
createLoop(tick, TUNING.maxDt).start();
