import { isRocket, rocketAltitude } from './powerups.js';

// Kamera yüksekliği oyuncunun bastığı yüzeyi izler: otobüs/vagon üstündeyken kamera da yükselir,
// yoksa kamera çatıyla aynı hizaya gelip görüntü "yakınlaşıp çöküyor" gibi görünür.
// Zıplamalar izlenmez (kamera zıplamada sallanmasın); yalnızca yere/üste konulan yükseklik.
// Değişim üstel yumuşatmayla: tek karede sıçrama olmaz, kare hızından bağımsızdır.
export function updateCameraLift(game, dt, tuning) {
  const cam = tuning.camera;
  if (game.power && isRocket(game.power)) {
    // Roket kendi yumuşak tırmanış/iniş eğrisine sahip; kamera onu doğrudan izler.
    game.cameraLift = rocketAltitude(game.power, tuning, 0) * tuning.powerups.rocketCameraLift;
    return;
  }
  if (game.player.grounded) game.cameraGround = game.player.y;
  const target = game.cameraGround * cam.followRatio;
  game.cameraLift += (target - game.cameraLift) * (1 - Math.exp(-cam.followRate * dt));
  if (Math.abs(target - game.cameraLift) < 1e-3) game.cameraLift = target;
}
