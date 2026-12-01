// Keadaan kebun: petak, benih, panen, koin, hari dan musim.
// Air + kesuburan tanah terbawa antar hari: tanah kering = tumbuh lambat.
import { COLS, ROWS, START_COINS } from './config.js';
import { CROPS, CROP_ORDER, sellPriceOf } from './crops.js';
import { SEASONS, SEASON_DAYS, growthMultiplier, seasonAt } from './seasons.js';

export function createWorld() {
  const state = {
    day: 1,
    coins: START_COINS,
    seeds: { kangkung: 3, tomat: 2, cabai: 2, jagung: 1, padi: 1 },
    harvest: { kangkung: 0, tomat: 0, cabai: 0, jagung: 0, padi: 0 },
    plots: [],
    sel: { col: 0, row: 0 },
    tool: { kind: 'seed', crop: 'kangkung' },
    message: 'Selamat datang di Kebun Nusantara! Pilih benih (1-5), klik petak untuk menanam.',
    soldTotal: 0,
    harvestedTotal: 0,
  };
  for (let r = 0; r < ROWS; r += 1) {
    for (let c = 0; c < COLS; c += 1) {
      state.plots.push({ crop: null, progress: 0, watered: false, fertility: 1 });
    }
  }
  return state;
}

export function plotAt(state, col, row) {
  return state.plots[row * COLS + col];
}
export function seasonOf(state) {
  return seasonAt(state.day);
}

export function plantSeed(state, col, row) {
  const plot = plotAt(state, col, row);
  const crop = state.tool.crop;
  if (plot.crop) { state.message = 'Petak sudah ditanami. Siram atau tunggu panen.'; return false; }
  if ((state.seeds[crop] ?? 0) <= 0) { state.message = `Benih ${CROPS[crop].name} habis — beli di Toko (kanan).`; return false; }
  state.seeds[crop] -= 1;
  plot.crop = crop; plot.progress = 0; plot.watered = false; plot.fertility = 1;
  state.message = `${CROPS[crop].name} ditanam! Siram (tombol 6) supaya tumbuh cepat.`;
  return true;
}

export function waterPlot(state, col, row) {
  const plot = plotAt(state, col, row);
  if (!plot.crop) { state.message = 'Tidak ada tanaman di petak ini untuk disiram.'; return false; }
  if (plot.watered) { state.message = 'Sudah disiram hari ini.'; return false; }
  plot.watered = true;
  plot.fertility = Math.min(1, plot.fertility + 0.1);
  state.message = `Disiram! ${CROPS[plot.crop].name} tumbuh lebih cepat hari ini.`;
  return true;
}

export function harvestPlot(state, col, row) {
  const plot = plotAt(state, col, row);
  if (!plot.crop) { state.message = 'Petak kosong — belum ada yang dipanen.'; return false; }
  if (plot.progress < 1) { state.message = `${CROPS[plot.crop].name} belum siap panen (tahap ${Math.round(plot.progress * 100)}%).`; return false; }
  const crop = plot.crop;
  state.harvest[crop] += 1;
  state.harvestedTotal += 1;
  plot.crop = null; plot.progress = 0; plot.watered = false;
  plot.fertility = Math.max(0.6, plot.fertility - 0.15);
  state.message = `Panen ${CROPS[crop].name}! Jual di panel kanan (J) untuk koin.`;
  return true;
}

/** Pakai tool terpilih pada petak: benih menanam, siram menyiram, panen memanen. */
export function applyTool(state, col, row) {
  if (state.tool.kind === 'seed') return plantSeed(state, col, row);
  if (state.tool.kind === 'water') return waterPlot(state, col, row);
  return harvestPlot(state, col, row);
}

export function buySeed(state, crop) {
  const price = CROPS[crop].seedPrice;
  if (state.coins < price) { state.message = `Koin kurang untuk benih ${CROPS[crop].name} (${price} koin). Jual panen dulu!`; return false; }
  state.coins -= price;
  state.seeds[crop] += 1;
  state.message = `Beli 1 benih ${CROPS[crop].name} (${price} koin).`;
  return true;
}

export function sellHarvest(state) {
  const season = seasonOf(state);
  let earned = 0; let count = 0;
  for (const crop of CROP_ORDER) {
    const n = state.harvest[crop];
    if (n > 0) { earned += n * sellPriceOf(crop, season.id); count += n; state.harvest[crop] = 0; }
  }
  if (count === 0) { state.message = 'Belum ada panen untuk dijual.'; return 0; }
  state.coins += earned;
  state.soldTotal += earned;
  state.message = `Terjual ${count} panen, +${earned} koin!${season.id === 'panen' ? ' (bonus Panen Raya +50%)' : ''}`;
  return earned;
}

/** Akhiri hari: tanaman tumbuh (air + musim + kesuburan menentukan), musim berganti tiap 5 hari. */
export function endDay(state) {
  const season = seasonOf(state);
  for (const plot of state.plots) {
    if (!plot.crop) continue;
    const m = growthMultiplier(season, plot.crop, plot.watered, plot.fertility);
    plot.progress = Math.min(1.2, plot.progress + m / CROPS[plot.crop].days);
    plot.watered = false;
    plot.fertility = Math.max(0.6, plot.fertility - 0.05);
  }
  state.day += 1;
  const next = seasonOf(state);
  state.message = next.id !== season.id
    ? `Hari ${state.day} — musim berganti ke ${next.name} ${next.icon}! ${next.note}`
    : `Hari ${state.day} — ${next.name} ${next.icon}, hari ke-${((state.day - 1) % SEASON_DAYS) + 1} dari ${SEASON_DAYS}. ${next.note}`;
  return state.message;
}

export function totalHarvestValue(state) {
  const season = seasonOf(state);
  return CROP_ORDER.reduce((sum, c) => sum + state.harvest[c] * sellPriceOf(c, season.id), 0);
}
export { SEASONS };
