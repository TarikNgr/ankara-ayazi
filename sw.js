// Service worker: uygulama kabuğunu önbelleğe alır, oyun çevrimdışı açılır.
// VERSION, src/version.js ile aynı olmalı (test denetler). Tarayıcı SW'yi yalnızca bu dosyanın
// baytları değişince günceller; sürüm burada yazılı olduğundan her sürüm artışı güncelleme demektir.
// Yeni bir dosya eklenince PRECACHE'e de eklenmeli; tests/pwa.test.js eksik/fazla dosyayı yakalar.
const VERSION = '0.5.5';
const PREFIX = 'ankara-ayazi-';
const CACHE = PREFIX + VERSION;
const ADS = new URL('./assets/ads/ads.json', self.location.href).href;

const PRECACHE = [
  './',
  './index.html',
  './styles.css',
  './manifest.json',
  './assets/ads/ads.json',
  './src/ads-runtime.js',
  './src/config/characters.js',
  './src/config/lines.js',
  './src/config/obstacles.js',
  './src/config/powerups.js',
  './src/config/roadside.js',
  './src/config/sounds.js',
  './src/config/tuning.js',
  './src/config/zones.js',
  './src/debug.js',
  './src/engine/audio.js',
  './src/engine/input.js',
  './src/engine/loop.js',
  './src/engine/platform.js',
  './src/engine/pool.js',
  './src/engine/projection.js',
  './src/engine/rng.js',
  './src/engine/storage.js',
  './src/engine/sw-register.js',
  './src/feedback.js',
  './src/game/ad-slots.js',
  './src/game/ads.js',
  './src/game/camera.js',
  './src/game/collectibles.js',
  './src/game/events.js',
  './src/game/game.js',
  './src/game/line-director.js',
  './src/game/obstacles.js',
  './src/game/player.js',
  './src/game/powerups.js',
  './src/game/results.js',
  './src/game/roadside.js',
  './src/game/rows.js',
  './src/game/signage.js',
  './src/game/spawner.js',
  './src/game/world.js',
  './src/game/zones.js',
  './src/main.js',
  './src/quality.js',
  './src/render/ad-face.js',
  './src/render/ad-props.js',
  './src/render/backdrops.js',
  './src/render/background.js',
  './src/render/box3d.js',
  './src/render/calm-props.js',
  './src/render/canvas.js',
  './src/render/char-armut.js',
  './src/render/char-keci.js',
  './src/render/char-kedi.js',
  './src/render/char-simit.js',
  './src/render/character-parts.js',
  './src/render/characters.js',
  './src/render/collectible-art.js',
  './src/render/debug-draw.js',
  './src/render/items.js',
  './src/render/obstacles.js',
  './src/render/powerup-art.js',
  './src/render/props.js',
  './src/render/road.js',
  './src/render/roadside-cafe.js',
  './src/render/roadside-props.js',
  './src/render/roadside.js',
  './src/render/scene.js',
  './src/render/skyline-anitkabir.js',
  './src/render/skyline-historic.js',
  './src/render/skyline-kit.js',
  './src/render/skyline-kizilay.js',
  './src/render/skyline-modern.js',
  './src/render/skyline-nature.js',
  './src/render/skylines.js',
  './src/render/snow.js',
  './src/render/trains.js',
  './src/render/vehicles.js',
  './src/render/view.js',
  './src/ui/character-select.js',
  './src/ui/end-screen.js',
  './src/ui/hud.js',
  './src/ui/orientation.js',
  './src/ui/quality-control.js',
  './src/ui/screens.js',
  './src/ui/sponsor.js',
  './src/ui/subtitles.js',
  './src/ui/zone-banner.js',
  './src/version.js',
  './assets/fonts/nunito-latin-400-normal.woff2',
  './assets/fonts/nunito-latin-700-normal.woff2',
  './assets/fonts/nunito-latin-800-normal.woff2',
  './assets/fonts/nunito-latin-ext-400-normal.woff2',
  './assets/fonts/nunito-latin-ext-700-normal.woff2',
  './assets/fonts/nunito-latin-ext-800-normal.woff2',
  './assets/fonts/playfair-display-latin-400-italic.woff2',
  './assets/fonts/playfair-display-latin-700-italic.woff2',
  './assets/fonts/playfair-display-latin-700-normal.woff2',
  './assets/fonts/playfair-display-latin-ext-400-italic.woff2',
  './assets/fonts/playfair-display-latin-ext-700-italic.woff2',
  './assets/fonts/playfair-display-latin-ext-700-normal.woff2',
  './assets/icons/apple-touch-icon.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

// Eski sürümlerin önbelleği silinir: telefonda yer kaplamasın, eski dosya gelmesin.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function putIfOk(request, response) {
  if (response.ok && response.type === 'basic') {
    const cache = await caches.open(CACHE);
    await cache.put(request, response.clone());
  }
  return response;
}

// Reklamlar güncel kalsın: önce ağ, yoksa önbellek.
async function networkFirst(request) {
  try {
    return await putIfOk(request, await fetch(request));
  } catch {
    return (await caches.match(request, { ignoreSearch: true })) || Response.error();
  }
}

// Geri kalan her şey önce önbellek; isteğe bağlı arka plan/reklam görselleri ilk gelişte eklenir.
async function cacheFirst(request) {
  const cached = await caches.match(request, { ignoreSearch: request.mode === 'navigate' });
  if (cached) return cached;
  try {
    return await putIfOk(request, await fetch(request));
  } catch {
    if (request.mode === 'navigate') return (await caches.match('./index.html')) || Response.error();
    return Response.error();
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  const url = new URL(request.url);
  event.respondWith(url.origin + url.pathname === ADS ? networkFirst(request) : cacheFirst(request));
});
