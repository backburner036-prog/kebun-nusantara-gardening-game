// Keyboard + mouse Kebun Nusantara.
// WASD/panah gerak petak, 1-5 pilih benih, 6 siram, 7 panen, Spasi pakai alat,
// Enter akhiri hari, J jual panen. Klik petak/panel/tombol dengan mouse.
import { COLS, ROWS } from './config.js';
import { CROP_ORDER } from './crops.js';
import { applyTool, buySeed, endDay, sellHarvest } from './world.js';
import { hitRegions } from './render.js';
import { soundFor } from './audio.js';

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return { x: (event.clientX - rect.left) * scaleX, y: (event.clientY - rect.top) * scaleY };
}

export function createInput(canvas, state, onAction) {
  function doPlot(col, row) {
    state.sel = { col, row };
    const before = state.message;
    const ok = applyTool(state, col, row);
    if (ok) soundFor(state.tool.kind === 'seed' ? 'plant' : state.tool.kind === 'water' ? 'water' : 'harvest');
    else soundFor('deny');
    onAction();
    return ok;
  }

  function clickRegion(region) {
    if (region.action === 'plot') return doPlot(region.col, region.row);
    if (region.action === 'seed') {
      state.tool = { kind: 'seed', crop: region.crop };
      state.message = `Benih ${region.crop} dipilih — klik petak kosong untuk menanam.`;
    } else if (region.action === 'buy') {
      if (buySeed(state, region.crop)) soundFor('coin');
    } else if (region.action === 'sell') {
      if (sellHarvest(state) > 0) soundFor('coin');
    } else if (region.action === 'endday') {
      endDay(state); soundFor('day');
    } else if (region.action === 'tool-water') {
      state.tool = { kind: 'water' }; state.message = 'Alat: penyiram 💧 — klik tanaman untuk menyiram.';
    } else if (region.action === 'tool-harvest') {
      state.tool = { kind: 'harvest' }; state.message = 'Alat: keranjang 🧺 — klik tanaman siap panen.';
    }
    onAction();
    return true;
  }

  canvas.addEventListener('click', (event) => {
    const p = canvasPoint(canvas, event);
    const regions = hitRegions(state);
    for (let i = regions.length - 1; i >= 0; i -= 1) {
      const r = regions[i];
      if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) { clickRegion(r); return; }
    }
  });

  canvas.addEventListener('mousemove', (event) => {
    const p = canvasPoint(canvas, event);
    const regions = hitRegions(state);
    for (const r of regions) {
      if (r.action === 'plot' && p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) {
        state.sel = { col: r.col, row: r.row };
        return;
      }
    }
  });

  window.addEventListener('keydown', (event) => {
    const k = event.key.toLowerCase();
    let handled = true;
    if (k === 'arrowup' || k === 'w') state.sel.row = Math.max(0, state.sel.row - 1);
    else if (k === 'arrowdown' || k === 's') state.sel.row = Math.min(ROWS - 1, state.sel.row + 1);
    else if (k === 'arrowleft' || k === 'a') state.sel.col = Math.max(0, state.sel.col - 1);
    else if (k === 'arrowright' || k === 'd') state.sel.col = Math.min(COLS - 1, state.sel.col + 1);
    else if (k >= '1' && k <= '5') {
      const crop = CROP_ORDER[Number(k) - 1];
      state.tool = { kind: 'seed', crop };
      state.message = `Benih ${crop} dipilih — klik petak kosong atau tekan Spasi.`;
    } else if (k === '6') { state.tool = { kind: 'water' }; state.message = 'Alat: penyiram 💧.'; }
    else if (k === '7') { state.tool = { kind: 'harvest' }; state.message = 'Alat: keranjang 🧺.'; }
    else if (k === ' ') { doPlot(state.sel.col, state.sel.row); }
    else if (k === 'enter') { endDay(state); soundFor('day'); }
    else if (k === 'j') { if (sellHarvest(state) > 0) soundFor('coin'); }
    else if (k === 'b') { if (buySeed(state, state.tool.crop ?? 'kangkung')) soundFor('coin'); }
    else handled = false;
    if (handled) { event.preventDefault(); onAction(); }
  });
}
