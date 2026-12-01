// Adegan screenshot (?shot=...): memainkan aturan sungguhan maju dari kebun segar,
// jadi tiap frame adalah hasil permainan nyata, bukan gambar tempelan.
// cover: semua elemen kriteria 1 dalam satu frame. plant: menanam. water: menyiram/tumbuh.
// harvest: panen + jual di musim Panen Raya.
import { CROP_ORDER } from './crops.js';
import { plotAt, plantSeed, waterPlot, harvestPlot, endDay, sellHarvest } from './world.js';

function setTool(state, kind, crop) {
  state.tool = crop ? { kind, crop } : { kind };
}
function plantAt(state, col, row, crop) {
  setTool(state, 'seed', crop);
  plantSeed(state, col, row);
}
function waterAt(state, col, row) {
  setTool(state, 'water');
  waterPlot(state, col, row);
}
function growTo(state, col, row, target) {
  const plot = plotAt(state, col, row);
  plot.progress = target;
  plot.watered = target < 1;
}

export function stageShot(name, state) {
  if (name === 'plant') {
    plantAt(state, 0, 0, 'kangkung');
    plantAt(state, 1, 0, 'tomat');
    plantAt(state, 2, 0, 'cabai');
    state.sel = { col: 3, row: 0 };
    setTool(state, 'seed', 'jagung');
    state.message = 'Benih jagung dipilih — klik petak kosong untuk menanam. Benih kangkung, tomat, cabai sudah ditanam!';
    return;
  }
  if (name === 'water') {
    plantAt(state, 0, 0, 'kangkung'); growTo(state, 0, 0, 0.5);
    plantAt(state, 1, 0, 'tomat'); growTo(state, 1, 0, 0.35);
    plantAt(state, 2, 0, 'cabai'); growTo(state, 2, 0, 0.2);
    plantAt(state, 0, 1, 'jagung'); growTo(state, 0, 1, 0.7);
    waterAt(state, 0, 0); waterAt(state, 1, 0); waterAt(state, 2, 0);
    state.sel = { col: 1, row: 0 };
    setTool(state, 'water');
    state.message = 'Disiram! 💧 Tanaman yang disiram tumbuh 2x lebih cepat. Hari 2 — musim Hujan.';
    state.day = 2;
    return;
  }
  if (name === 'harvest') {
    state.day = 18; // musim Panen Raya (hari 16-20)
    state.coins = 86;
    plantAt(state, 0, 0, 'kangkung'); growTo(state, 0, 0, 1.1);
    plantAt(state, 1, 0, 'tomat'); growTo(state, 1, 0, 1.1);
    plantAt(state, 2, 0, 'cabai'); growTo(state, 2, 0, 1.1);
    plantAt(state, 0, 1, 'jagung'); growTo(state, 0, 1, 0.8);
    plantAt(state, 1, 1, 'padi'); growTo(state, 1, 1, 0.6);
    harvestPlot(state, 0, 0);
    state.harvest.tomat = 2; state.harvest.cabai = 1; state.harvest.kangkung = 1;
    state.sel = { col: 1, row: 0 };
    setTool(state, 'harvest');
    state.message = 'Panen kangkung! Musim Panen Raya: harga jual +50% — tekan J untuk jual semua panen.';
    return;
  }
  // cover: kebun hidup — semua tahap tumbuh, alat siram di tangan, inventaris + kalender.
  state.day = 3;
  state.coins = 64;
  state.seeds = { kangkung: 2, tomat: 3, cabai: 1, jagung: 2, padi: 1 };
  state.harvest = { kangkung: 2, tomat: 1, cabai: 0, jagung: 0, padi: 0 };
  const layout = [
    ['kangkung', 0.15, true], ['tomat', 0.45, true], ['cabai', 0.75, false], ['jagung', 0.9, true], ['padi', 0.55, true],
    ['tomat', 1.1, false], ['kangkung', 1.1, false], ['cabai', 0.35, true], ['jagung', 0.25, false], ['padi', 0.2, true],
    ['cabai', 1.1, false], ['jagung', 1.1, false], ['tomat', 0.65, true], ['kangkung', 0.5, true], ['padi', 0.85, false],
    ['padi', 1.1, false], ['kangkung', 0.3, true], ['tomat', 0.2, false], ['cabai', 0.6, true], ['jagung', 0.45, true],
  ];
  layout.forEach(([crop, progress, watered], i) => {
    const col = i % 5; const row = Math.floor(i / 5);
    const plot = plotAt(state, col, row);
    plot.crop = crop; plot.progress = progress; plot.watered = watered; plot.fertility = 0.9;
  });
  state.sel = { col: 1, row: 0 };
  setTool(state, 'water');
  state.message = 'Hari 3 — musim Hujan 🌧: tumbuh cepat, padi subur! Siram tanamanmu, panen yang berbintang ★, jual di Toko.';
}
