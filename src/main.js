import { TUNING } from './config/tuning.js';
import { UI_TEXT, END_MESSAGES, END_MESSAGES_CALM, LINES } from './config/lines.js';
import { ZONES } from './config/zones.js';
import { SOUNDS } from './config/sounds.js';
import { CHARACTERS, COLLECTIBLE_TYPES, DEFAULT_CHARACTER } from './config/characters.js';
import { POWERUP_TYPES } from './config/powerups.js';
import { VERSION } from './version.js';
import { getFlags, createFpsMeter } from './debug.js';
import { createStorage, getBrowserBackend } from './engine/storage.js';
import { createRng } from './engine/rng.js';
import { createCamera, resizeCamera } from './engine/projection.js';
import { createLoop } from './engine/loop.js';
import { attachInput } from './engine/input.js';
import { vibrate } from './engine/platform.js';
import { createAudio } from './engine/audio.js';
import { createLineDirector } from './game/line-director.js';
import { createGame, updateGame } from './game/game.js';
import { queueAction } from './game/player.js';
import { computeScore, applyRunResult, pickEndMessage, normalizeSave } from './game/results.js';
import { setupCanvas, resizeCanvas } from './render/canvas.js';
import { createBackdrops } from './render/backdrops.js';
import { createSnow, resizeSnow, updateSnow } from './render/snow.js';
import { drawScene } from './render/scene.js';
import { drawCharacter } from './render/characters.js';
import { createHud } from './ui/hud.js';
import { createScreens, fillTexts } from './ui/screens.js';
import { isLandscape } from './ui/orientation.js';
import { createEndScreen } from './ui/end-screen.js';
import { createCharacterSelect } from './ui/character-select.js';
import { createSubtitles } from './ui/subtitles.js';
import { createZoneBanner } from './ui/zone-banner.js';
import { createFeedback } from './feedback.js';

const flags = getFlags(location.search);
const storage = createStorage(getBrowserBackend());
let save = normalizeSave(storage.load(), CHARACTERS, DEFAULT_CHARACTER);

const app = document.getElementById('app');
const view = {
  canvas: setupCanvas(document.getElementById('game'), TUNING.maxDpr),
  cam: createCamera(),
  backdrops: createBackdrops(TUNING.backgroundPath, TUNING.zoneFadeDuration),
  quality: save.quality,
  snow: null,
};
const hud = createHud(document.getElementById('hud'), POWERUP_TYPES);
const screens = createScreens(app);
const endScreen = createEndScreen(app, UI_TEXT);
const fps = flags.debug ? createFpsMeter(document.getElementById('fps')) : null;
const audio = createAudio(SOUNDS);
const feedback = createFeedback({
  audio,
  subtitles: createSubtitles(document.getElementById('subtitle'), TUNING.lines.show),
  banner: createZoneBanner(document.getElementById('zone-banner')),
  director: createLineDirector(LINES, TUNING),
  sounds: SOUNDS,
  text: UI_TEXT,
  tuning: TUNING,
});

// Durumlar: start ⇄ select; start → running ⇄ paused → countdown → running → crashed → over → (running | start)
let mode = 'start';
let startGuardUntil = 0;
let countdownLeft = 0;
let crashLeft = 0;
let lastMessage = -1;
let lastCalmMessage = -1;
let lastInputAt = 0;
let sceneTime = 0;
let game = newGame();

function newGame() {
  // Normal oyunda her koşu farklı; ?seed=N ile aynı dizilim tekrar üretilir.
  const seed = flags.seed ?? Math.floor(Math.random() * 2 ** 31);
  const start = flags.zone !== null ? flags.zone * TUNING.zoneLength : 0;
  return createGame(seed, save.selectedCharacter, TUNING, start);
}

function layout() {
  resizeCanvas(view.canvas);
  const { width, height } = view.canvas;
  resizeCamera(view.cam, width, height, TUNING.camera);
  // Siluet her yeniden çizimde aynı görünsün diye sabit tohum.
  view.backdrops.invalidate();
  if (view.snow) resizeSnow(view.snow, width, height);
  else view.snow = createSnow(TUNING.snow.count, width, height, createRng(TUNING.defaultSeed + 1));
  const landscape = isLandscape();
  screens.showRotate(landscape);
  if (landscape) pause();
}

function characterDef(id) {
  return CHARACTERS.find((c) => c.id === id) ?? CHARACTERS[0];
}

function startRun() {
  game = newGame();
  mode = 'running';
  screens.showStart(false);
  endScreen.hide();
  hud.setDotColor(COLLECTIBLE_TYPES[characterDef(game.characterId).collectibleId].colors.main);
  hud.show(true);
  lastInputAt = sceneTime;
  feedback.onRunStart(game, save.bestScore, sceneTime);
}

// Menü'ye dönüşü getiren dokunuşun ikincisi (çift dokunma) koşuyu başlatmasın, seçiciyi de açmasın.
function onStartTap() {
  if (mode !== 'start' || sceneTime < startGuardUntil) return;
  startRun();
}

function showCharacterName() {
  document.getElementById('character-name').textContent = characterDef(save.selectedCharacter).name;
}

// Önizleme: karakter kartın ortasında, ayakları alt kenara yakın.
function drawPreview(ctx, id, size, player) {
  const ground = size * 0.92;
  drawCharacter(ctx, id, size / 2, ground, ground, size / 2.3, player, 1, TUNING);
}

const characterSelect = createCharacterSelect(document.getElementById('select'), {
  characters: CHARACTERS,
  text: UI_TEXT,
  drawPreview,
  onSelect(id) {
    save.selectedCharacter = id;
    storage.save(save);
    game.characterId = id;
    characterSelect.update(save);
  },
  onClose() {
    if (mode !== 'select') return;
    characterSelect.close();
    mode = 'start';
    startGuardUntil = sceneTime + TUNING.menuTapGuard;
    showCharacterName();
    screens.showStart(true);
  },
});

function openCharacterSelect(e) {
  // Başlangıç ekranının kendi tıklaması (koşuyu başlatma) tetiklenmesin.
  e.stopPropagation();
  if (mode !== 'start' || sceneTime < startGuardUntil) return;
  mode = 'select';
  screens.showStart(false);
  characterSelect.open(save);
}

// Anıtkabir yolunda çarpılırsa mizahsız, sade kapanış metni.
function endMessage() {
  if (ZONES[game.zoneIndex].calm) {
    lastCalmMessage = pickEndMessage(END_MESSAGES_CALM, lastCalmMessage, Math.random);
    return END_MESSAGES_CALM[lastCalmMessage];
  }
  lastMessage = pickEndMessage(END_MESSAGES, lastMessage, Math.random);
  return END_MESSAGES[lastMessage];
}

// Sonuç yalnızca bir kez, "over"a geçerken hesaplanır ve kaydedilir.
function finishRun() {
  mode = 'over';
  const score = computeScore(game.distance, game.collected, TUNING);
  const result = applyRunResult(save, score, game.collected, CHARACTERS);
  save = result.save;
  storage.save(save);
  hud.show(false);
  feedback.onEnd();
  endScreen.show({
    message: endMessage(),
    score,
    best: save.bestScore,
    isNewRecord: result.isNewRecord,
    collected: game.collected,
    collectibleName: characterDef(game.characterId).collectible,
    total: save.totalPoints,
    unlockedNames: result.newlyUnlocked.map((id) => characterDef(id).name),
  });
}

function retry() {
  if (mode !== 'over') return;
  startRun();
}

function toMenu() {
  if (mode !== 'over') return;
  endScreen.hide();
  game = newGame();
  mode = 'start';
  startGuardUntil = sceneTime + TUNING.menuTapGuard;
  showCharacterName();
  screens.showStart(true);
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
    feedback.onFrame(game, sceneTime, sceneTime - lastInputAt);
    if (game.crashed) {
      mode = 'crashed';
      crashLeft = TUNING.crashDelay;
      vibrate(TUNING.crashVibrateMs);
    }
  } else if (mode === 'crashed') {
    // Kısa donma: oyuncu neye çarptığını görsün, bitiş ekranı ani gelmesin.
    game.time += dt;
    crashLeft -= dt;
    if (crashLeft <= 0) finishRun();
  } else if (mode === 'countdown') {
    countdownLeft -= dt;
    screens.setCountdown(Math.ceil(countdownLeft));
    if (countdownLeft <= 0) {
      mode = 'running';
      screens.showCountdown(false);
    }
  } else if (mode === 'start' || mode === 'select') {
    // Başlangıç ekranında karakter yerinde nefes alır; yol akmaz.
    game.time = sceneTime;
  }
  updateSnow(view.snow, dt, sceneTime, TUNING);
  drawScene(view, game, TUNING, flags.debug);
  hud.update(game.collected, game.distance, game.power);
  if (fps) fps.tick(dt);
}

function bindUi() {
  fillTexts(app, UI_TEXT);
  document.getElementById('version').textContent = `${UI_TEXT.versionPrefix}${VERSION}`;
  document.getElementById('btn-pause').setAttribute('aria-label', UI_TEXT.pauseLabel);
  updateSoundButton();

  // pointerup yerine click: başlangıç ekranı kapanınca aynı dokunuşun "hayalet tıklaması"
  // yeni görünen duraklat/ses butonuna düşmesin.
  document.getElementById('start').addEventListener('click', onStartTap);
  document.getElementById('btn-character').addEventListener('click', openCharacterSelect);
  showCharacterName();
  document.getElementById('btn-pause').addEventListener('click', pause);
  document.getElementById('btn-resume').addEventListener('click', resume);
  document.getElementById('btn-retry').addEventListener('click', retry);
  document.getElementById('btn-menu').addEventListener('click', toMenu);
  document.getElementById('btn-sound').addEventListener('click', () => {
    save.soundOn = !save.soundOn;
    storage.save(save);
    audio.setEnabled(save.soundOn);
    updateSoundButton();
  });

  // Hareketler yalnızca koşu sırasında oyuncuya gider: menüde/duraklatmada kaydırma etkisiz.
  attachInput(app, (action) => {
    if (mode !== 'running') return;
    queueAction(game.player, action, TUNING);
    lastInputAt = sceneTime;
  }, { threshold: TUNING.swipeThreshold, keyboard: flags.debug });

  // iOS: ses bağlamı yalnızca bir kullanıcı dokunuşu içinde açılabilir.
  audio.setEnabled(save.soundOn);
  document.addEventListener('touchend', audio.unlock, { passive: true });
  document.addEventListener('click', audio.unlock);
  document.addEventListener('keydown', audio.unlock);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      pause();
      audio.suspend();
    } else {
      audio.resume();
    }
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
