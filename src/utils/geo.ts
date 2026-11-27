/**
 * Обчислення приблизної відстані між двома координатами за формулою Гаверсінуса (у кілометрах).
 */
export function calculateDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(earthRadiusKm * c * 10) / 10;
}

export function formatDistance(distanceKm: number | null): string {
  if (distanceKm === null) {
    return 'Відстань невідома';
  }
  if (distanceKm < 1) {
    return `~${Math.max(100, Math.round(distanceKm * 1000))} м`;
  }
  return `~${distanceKm.toFixed(1)} км`;
}
