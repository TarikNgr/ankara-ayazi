// Replik seçici: olay başına rastgele, aynısı arka arkaya gelmez, iki replik arası en az minGap sn.
// Bölge `lines: false` ise (Anıtkabir yolu) hiçbir şey söylenmez.
export function createLineDirector(lines, tuning) {
  const lastIndex = new Map();
  let lastTime = -Infinity;

  function listFor(key, subKey) {
    const entry = lines[key];
    if (!entry) return null;
    if (Array.isArray(entry)) return entry;
    return subKey !== null && subKey !== undefined ? entry[subKey] ?? null : null;
  }

  return {
    request(key, subKey, time, zone, random) {
      if (zone && zone.lines === false) return null;
      if (time - lastTime < tuning.lines.minGap) return null;
      const list = listFor(key, subKey);
      if (!list || list.length === 0) return null;
      const prev = lastIndex.get(list) ?? -1;
      let idx = Math.floor(random() * (prev >= 0 && list.length > 1 ? list.length - 1 : list.length));
      if (prev >= 0 && list.length > 1 && idx >= prev) idx++;
      lastIndex.set(list, idx);
      lastTime = time;
      return list[idx];
    },
  };
}

// '*kelime*' vurgusu: altyazıda sarı gösterilecek parçalar.
export function parseHighlight(text) {
  const parts = text.split('*');
  const out = [];
  for (let i = 0; i < parts.length; i++) {
    if (parts[i] !== '') out.push({ text: parts[i], hot: i % 2 === 1 });
  }
  return out;
}
