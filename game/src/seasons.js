// Empat musim Indonesia. Musim mengubah kecepatan tumbuh dan harga jual,
// jadi ada pilihan nyata: tanam sekarang atau tunggu musim yang memberi reward.
export const SEASONS = [
  { id: 'hujan', name: 'Hujan', icon: '🌧', growth: 1.4, note: 'Tumbuh cepat, padi subur', sky: '#8ecfe8' },
  { id: 'kemarau', name: 'Kemarau', icon: '☀️', growth: 0.7, note: 'Kering: siram tiap hari!', sky: '#ffd98a' },
  { id: 'pancaroba', name: 'Pancaroba', icon: '🌦', growth: 1.0, note: 'Cuaca berubah-ubah', sky: '#b8d8a8' },
  { id: 'panen', name: 'Panen Raya', icon: '🌾', growth: 1.0, note: 'Harga jual +50%!', sky: '#ffe082' },
];
export const SEASON_DAYS = 5;

export function seasonAt(day) {
  const index = Math.floor((day - 1) / SEASON_DAYS) % SEASONS.length;
  return SEASONS[index];
}
export function dayInSeason(day) {
  return ((day - 1) % SEASON_DAYS) + 1;
}
export function daysLeftInSeason(day) {
  return SEASON_DAYS - dayInSeason(day);
}
/** Pengali tumbuh tanaman: musim x air x kesuburan; padi dobel di musim hujan. */
export function growthMultiplier(season, cropId, watered, fertility) {
  let m = season.growth * (watered ? 1 : 0.5) * fertility;
  if (cropId === 'padi' && season.id === 'hujan') m *= 1.5;
  return m;
}
