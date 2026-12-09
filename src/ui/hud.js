// DOM'a yalnızca değer değişince yazılır: her karede textContent ataması layout maliyeti yaratır.
export function createHud(root, powerTypes) {
  const collectedEl = root.querySelector('#hud-collected');
  const distanceEl = root.querySelector('#hud-distance');
  const powerEl = root.querySelector('#hud-power');
  const powerName = root.querySelector('#hud-power-name');
  const powerFill = root.querySelector('#hud-power-fill');
  let lastCollected = -1;
  let lastMeters = -1;
  let lastPower = null;
  let lastPercent = -1;

  function updatePower(power) {
    if (power.type !== lastPower) {
      lastPower = power.type;
      powerEl.classList.toggle('hidden', !power.type);
      if (power.type) powerName.textContent = powerTypes[power.type].name;
      lastPercent = -1;
    }
    if (!power.type) return;
    const percent = Math.max(0, Math.ceil((power.timeLeft / power.duration) * 100));
    if (percent === lastPercent) return;
    lastPercent = percent;
    powerFill.style.transform = `scaleX(${percent / 100})`;
  }

  return {
    show(visible) {
      root.classList.toggle('hidden', !visible);
    },
    // Toplanabilir noktası karakterin toplanabilir rengini alır (koşu başında bir kez).
    setDotColor(color) {
      root.style.setProperty('--dot', color);
    },
    update(collected, distance, power) {
      const meters = Math.floor(distance);
      if (collected !== lastCollected) {
        collectedEl.textContent = String(collected);
        lastCollected = collected;
      }
      if (meters !== lastMeters) {
        distanceEl.textContent = String(meters);
        lastMeters = meters;
      }
      updatePower(power);
    },
  };
}
