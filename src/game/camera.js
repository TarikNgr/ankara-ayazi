import { isRocket } from './powerups.js';

// Kamera yüksekliği oyuncunun bastığı yüzeyi izler: otobüs/vagon üstündeyken kamera da yükselir,
// yoksa kamera çatıyla aynı hizaya gelip görüntü "yakınlaşıp çöküyor" gibi görünür.
// Zıplamalar izlenmez (kamera zıplamada sallanmasın); yalnızca yere/üste konulan yükseklik.
// Roket sırasında oyuncunun irtifası izlenir (iniş otobüs/vagon üstüne de olabilir).
// Her durumda aynı üstel yumuşatma: tek karede sıçrama olmaz, kare hızından bağımsızdır.
export function updateCameraLift(game, dt, tuning) {
  const cam = tuning.camera;
  let target;
  if (game.power && isRocket(game.power)) {
    target = game.player.y * tuning.powerups.rocketCameraLift;
  } else {
    if (game.player.grounded) game.cameraGround = game.player.y;
    target = game.cameraGround * cam.followRatio;
  }
  game.cameraLift += (target - game.cameraLift) * (1 - Math.exp(-cam.followRate * dt));
  if (Math.abs(target - game.cameraLift) < 1e-3) game.cameraLift = target;
}
