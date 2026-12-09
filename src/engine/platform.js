// Platforma özgü işlerin tek giriş noktası. Web'de tarayıcı API'si, Aşama 6'da
// Capacitor eklentileri kullanılır; oyun kodu bu farkı görmez.
export function isNative() {
  return Boolean(globalThis.Capacitor?.isNativePlatform?.());
}

export function vibrate(ms) {
  try {
    globalThis.navigator?.vibrate?.(ms);
  } catch {
    // Titreşim desteklenmiyorsa sessizce geç: oynanışı etkilemez.
  }
}
