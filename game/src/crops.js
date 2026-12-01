// Lima tanaman lokal Kebun Nusantara: jadwal panen berbeda, harga berbeda,
// padi hanya subur di musim hujan. Tahap tumbuh: 0 kecambah, 1 muda, 2 dewasa, 3 siap panen.
export const CROPS = {
  kangkung: { name: 'Kangkung', days: 1, seedPrice: 4, sellPrice: 7, leaf: '#2fa84f', fruit: '#7ed957', desc: 'Panen 1 hari' },
  tomat: { name: 'Tomat', days: 2, seedPrice: 8, sellPrice: 14, leaf: '#2e7d32', fruit: '#e53935', desc: 'Buah merah, 2 hari' },
  cabai: { name: 'Cabai', days: 3, seedPrice: 12, sellPrice: 22, leaf: '#1b5e20', fruit: '#d32f2f', desc: 'Pedas, 3 hari' },
  jagung: { name: 'Jagung', days: 4, seedPrice: 16, sellPrice: 32, leaf: '#558b2f', fruit: '#fdd835', desc: 'Tongkol, 4 hari' },
  padi: { name: 'Padi', days: 5, seedPrice: 20, sellPrice: 48, leaf: '#8d9e2b', fruit: '#e8c547', desc: 'Hujan saja, 5 hari' },
};
export const CROP_ORDER = ['kangkung', 'tomat', 'cabai', 'jagung', 'padi'];

/** Tahap tumbuh 0..3 dari progres 0..1 (progres >= 1 berarti siap panen). */
export function stageOf(progress) {
  if (progress >= 1) return 3;
  if (progress >= 0.6) return 2;
  if (progress >= 0.25) return 1;
  return 0;
}

export function stageName(stage) {
  return ['Kecambah', 'Muda', 'Dewasa', 'Siap panen'][stage];
}

/** Harga jual satu hasil panen, dengan bonus musim Panen Raya. */
export function sellPriceOf(cropId, seasonId) {
  const base = CROPS[cropId].sellPrice;
  return seasonId === 'panen' ? Math.round(base * 1.5) : base;
}
