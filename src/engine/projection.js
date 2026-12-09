// Sahte-3D perspektif: dünya noktası (x, y, z) → ekran. Kamera yolun ortasında,
// sabit yükseklikte ve ileri bakar; bu yüzden basit `focal / z` ölçeği yeterli.
export function createCamera() {
  return { cx: 0, horizonY: 0, focal: 1, height: 1, playerZ: 1, nearZ: 0.1 };
}

export function resizeCamera(cam, width, height, camCfg) {
  cam.cx = width / 2;
  cam.horizonY = height * camCfg.horizonRatio;
  cam.focal = width * camCfg.focalFactor;
  cam.height = camCfg.height;
  cam.playerZ = camCfg.playerZ;
  cam.nearZ = camCfg.nearZ;
}

// Sonucu `out`a yazar: döngüde her nokta için yeni obje üretilmesin.
export function project(cam, x, y, z, out) {
  if (z <= cam.nearZ) return false;
  const s = cam.focal / z;
  out.x = cam.cx + x * s;
  out.y = cam.horizonY + (cam.height - y) * s;
  out.scale = s;
  return true;
}
