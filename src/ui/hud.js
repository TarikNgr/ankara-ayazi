// DOM'a yalnızca değer değişince yazılır: her karede textContent ataması layout maliyeti yaratır.
export function createHud(root) {
  const collectedEl = root.querySelector('#hud-collected');
  const distanceEl = root.querySelector('#hud-distance');
  let lastCollected = -1;
  let lastMeters = -1;
  return {
    show(visible) {
      root.classList.toggle('hidden', !visible);
    },
    update(collected, distance) {
      const meters = Math.floor(distance);
      if (collected !== lastCollected) {
        collectedEl.textContent = String(collected);
        lastCollected = collected;
      }
      if (meters !== lastMeters) {
        distanceEl.textContent = String(meters);
        lastMeters = meters;
      }
    },
  };
}
