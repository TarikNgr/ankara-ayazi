// Yalnızca dokunmatik cihazda yatay mod uyarısı verilir; masaüstünde geliştirirken pencere
// zaten yatay olduğu için uyarı geliştirmeyi engellemesin.
export function isLandscape() {
  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  return coarse && window.innerWidth > window.innerHeight;
}
