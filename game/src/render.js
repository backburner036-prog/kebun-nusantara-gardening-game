// Semua gambar Kebun Nusantara: langit, sawah terasering, lumbung, bedeng,
// tanaman tiap tahap, petani dengan alat di tangan, panel benih/panen, kalender musim.
import { BED, COLS, FIELD, PALETTE, PANEL_LEFT, PANEL_RIGHT, ROWS } from './config.js';
import { CROPS, CROP_ORDER, stageOf, stageName, sellPriceOf } from './crops.js';
import { SEASONS, dayInSeason, daysLeftInSeason } from './seasons.js';
import { plotAt, seasonOf, totalHarvestValue } from './world.js';

export function plotRect(col, row) {
  return {
    x: BED.x + col * (BED.plot + BED.gap),
    y: BED.y + row * (BED.plot + BED.gap),
    w: BED.plot, h: BED.plot,
  };
}

/** Daerah klik: petak, baris benih, baris toko, tombol. Dipakai input.js. */
export function hitRegions(state) {
  const regions = [];
  for (let r = 0; r < ROWS; r += 1) {
    for (let c = 0; c < COLS; c += 1) {
      const p = plotRect(c, r);
      regions.push({ ...p, action: 'plot', col: c, row: r });
    }
  }
  CROP_ORDER.forEach((crop, i) => {
    regions.push({ x: PANEL_LEFT.x + 8, y: 158 + i * 52, w: PANEL_LEFT.w - 16, h: 46, action: 'seed', crop });
  });
  CROP_ORDER.forEach((crop, i) => {
    regions.push({ x: PANEL_RIGHT.x + 8, y: 300 + i * 31, w: PANEL_RIGHT.w - 16, h: 28, action: 'buy', crop });
  });
  regions.push({ x: PANEL_RIGHT.x + 8, y: 470, w: PANEL_RIGHT.w - 16, h: 40, action: 'sell' });
  regions.push({ x: PANEL_RIGHT.x + 8, y: 518, w: PANEL_RIGHT.w - 16, h: 44, action: 'endday' });
  regions.push({ x: PANEL_LEFT.x + 8, y: 426, w: 88, h: 40, action: 'tool-water' });
  regions.push({ x: PANEL_LEFT.x + 102, y: 426, w: 88, h: 40, action: 'tool-harvest' });
  return regions;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = PALETTE.text; ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(title, x + 12, y + 24);
}

function drawBackground(ctx, season) {
  const g = ctx.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, season.sky); g.addColorStop(0.55, '#cfe8c0'); g.addColorStop(1, '#8fbf6f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // Sawah terasering di latar belakang.
  ctx.fillStyle = PALETTE.hillFar;
  ctx.beginPath(); ctx.moveTo(0, 120); ctx.quadraticCurveTo(320, 60, 640, 110); ctx.quadraticCurveTo(980, 150, 1280, 95); ctx.lineTo(1280, 170); ctx.lineTo(0, 170); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8fc47a';
  for (let i = 0; i < 4; i += 1) {
    const y = 150 + i * 14;
    ctx.fillStyle = i % 2 ? '#7fb069' : '#93c47d';
    ctx.fillRect(0, y, FIELD.width, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(0, y, FIELD.width, 2);
  }
  // Lumbung padi di kanan atas latar.
  ctx.fillStyle = '#8d5a2b';
  ctx.fillRect(1150, 96, 90, 44);
  ctx.fillStyle = '#b08954';
  ctx.fillRect(1158, 104, 74, 28);
  ctx.fillStyle = '#6d3f16';
  ctx.beginPath(); ctx.moveTo(1142, 98); ctx.lineTo(1195, 62); ctx.lineTo(1248, 98); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8c547';
  ctx.fillRect(1162, 112, 10, 10); ctx.fillRect(1180, 112, 10, 10); ctx.fillRect(1198, 112, 10, 10);
}

function drawTopBar(ctx, state) {
  const season = seasonOf(state);
  ctx.fillStyle = 'rgba(45,33,24,0.88)';
  roundRect(ctx, 0, 0, FIELD.width, 64, 0); ctx.fill();
  ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 26px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('🌱 KEBUN NUSANTARA', 16, 42);
  ctx.font = '14px system-ui, sans-serif'; ctx.fillStyle = '#ffe9a8';
  ctx.fillText('Tanam • Siram • Panen • Jual', 16, 58);
  // Kalender musim: 4 musim, yang aktif disorot, plus hari dan sisa musim.
  SEASONS.forEach((s, i) => {
    const x = 470 + i * 118;
    const active = s.id === season.id;
    ctx.fillStyle = active ? '#ffca28' : 'rgba(255,255,255,0.16)';
    roundRect(ctx, x, 10, 108, 44, 9); ctx.fill();
    ctx.fillStyle = active ? '#2d2118' : '#fff3d6';
    ctx.font = 'bold 14px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(`${s.icon} ${s.name}`, x + 54, 28);
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillText(active ? `Hari ${dayInSeason(state.day)}/5 • sisa ${daysLeftInSeason(state.day)} hari` : 'musim', x + 54, 45);
  });
  ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 20px system-ui, sans-serif'; ctx.textAlign = 'right';
  ctx.fillText(`Hari ${state.day}`, 1264, 30);
  ctx.font = '13px system-ui, sans-serif'; ctx.fillStyle = '#ffe9a8';
  ctx.fillText(season.note, 1264, 50);
  ctx.textAlign = 'left';
}

/** Gambar satu tanaman: bentuk dan warna beda tiap jenis dan tiap tahap. */
export function drawCrop(ctx, cropId, stage, x, y, w, h) {
  const crop = CROPS[cropId];
  const cx = x + w / 2;
  const base = y + h - 12;
  ctx.strokeStyle = crop.leaf; ctx.fillStyle = crop.leaf;
  if (stage === 0) {
    ctx.lineWidth = 3;
    for (const dx of [-8, 6]) {
      ctx.beginPath(); ctx.moveTo(cx + dx, base); ctx.quadraticCurveTo(cx + dx - 4, base - 14, cx + dx - 10, base - 18); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + dx, base); ctx.quadraticCurveTo(cx + dx + 4, base - 14, cx + dx + 10, base - 18); ctx.stroke();
    }
    return;
  }
  const s = stage === 1 ? 0.55 : stage === 2 ? 0.85 : 1.1;
  if (cropId === 'jagung') {
    ctx.lineWidth = 5; ctx.strokeStyle = '#558b2f';
    ctx.beginPath(); ctx.moveTo(cx, base); ctx.lineTo(cx, base - 62 * s); ctx.stroke();
    ctx.fillStyle = '#7cb342';
    for (const dir of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(cx + dir * 16 * s, base - 30 * s, 16 * s, 6, dir * 0.6, 0, Math.PI * 2); ctx.fill();
    }
    if (stage >= 2) {
      ctx.fillStyle = '#fdd835';
      ctx.beginPath(); ctx.ellipse(cx + 12, base - 34 * s, 9 * s, 20 * s, 0.25, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c0ca33';
      ctx.beginPath(); ctx.ellipse(cx + 12, base - 50 * s, 9 * s, 5, 0.25, 0, Math.PI * 2); ctx.fill();
    }
  } else if (cropId === 'padi') {
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#a8b545';
    for (let i = -2; i <= 2; i += 1) {
      const bx = cx + i * 12;
      ctx.beginPath(); ctx.moveTo(bx, base); ctx.quadraticCurveTo(bx + i * 4, base - 34 * s, bx + i * 9, base - 52 * s); ctx.stroke();
      if (stage >= 2) {
        ctx.fillStyle = stage === 3 ? '#e8c547' : '#c9d64f';
        ctx.beginPath(); ctx.ellipse(bx + i * 9, base - 54 * s, 4.5, 8, i * 0.3, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else {
    // Semak berdaun: kangkung, tomat, cabai.
    for (let i = 0; i < 5; i += 1) {
      const ang = -Math.PI / 2 + (i - 2) * 0.5;
      const lx = cx + Math.cos(ang) * 22 * s;
      const ly = base - 18 * s + Math.sin(ang) * 16 * s;
      ctx.beginPath(); ctx.ellipse(lx, ly, 13 * s, 8 * s, ang, 0, Math.PI * 2); ctx.fill();
    }
    if (stage >= 2) {
      ctx.fillStyle = crop.fruit;
      const fruits = cropId === 'cabai' ? 5 : cropId === 'tomat' ? 4 : 3;
      for (let i = 0; i < fruits; i += 1) {
        const fx = cx - 18 + i * 12 + (i % 2) * 4;
        const fy = base - 14 - (i % 3) * 10;
        if (cropId === 'cabai') {
          ctx.beginPath(); ctx.ellipse(fx, fy, 3.5, 9, 0.4, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.beginPath(); ctx.arc(fx, fy, stage === 3 ? 8 : 5.5, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
  }
  if (stage === 3) {
    ctx.fillStyle = '#ffca28'; ctx.font = 'bold 22px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('★', cx + w / 2 - 8, y + 22);
    ctx.textAlign = 'left';
  }
}

function drawGardener(ctx, state) {
  // Petani berdiri di jalan tanah di bawah bedeng, sejajar kolom petak terpilih,
  // memegang alat terpilih — tidak menutupi tanaman.
  const sel = plotRect(state.sel.col, state.sel.row);
  const gx = sel.x + sel.w / 2 - 34;
  const gy = 574;
  ctx.fillStyle = 'rgba(120,85,40,0.55)';
  ctx.fillRect(BED.x - 10, 566, COLS * (BED.plot + BED.gap) + 2, 92);
  // Pagar bambu di sepanjang jalan tanah.
  ctx.fillStyle = '#a67c52';
  ctx.fillRect(BED.x - 10, 570, COLS * (BED.plot + BED.gap) + 2, 5);
  ctx.fillRect(BED.x - 10, 588, COLS * (BED.plot + BED.gap) + 2, 5);
  for (let i = 0; i <= 6; i += 1) {
    const px = BED.x - 4 + i * 96;
    ctx.fillRect(px, 566, 8, 30);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(gx + 34, gy + 76, 30, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5d4037'; ctx.fillRect(gx + 22, gy + 48, 10, 28); ctx.fillRect(gx + 38, gy + 48, 10, 28);
  ctx.fillStyle = '#c62828'; ctx.fillRect(gx + 16, gy + 20, 36, 30);
  ctx.fillStyle = '#ffca28'; ctx.fillRect(gx + 16, gy + 32, 36, 4);
  ctx.fillStyle = '#f2c184'; ctx.beginPath(); ctx.arc(gx + 34, gy + 11, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c547';
  ctx.beginPath(); ctx.moveTo(gx + 14, gy + 5); ctx.lineTo(gx + 54, gy + 5); ctx.lineTo(gx + 34, gy - 11); ctx.closePath(); ctx.fill();
  // Tangan + alat terpilih: watering can, keranjang panen, atau kantong benih.
  const tool = state.tool;
  ctx.strokeStyle = '#f2c184'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(gx + 48, gy + 28); ctx.lineTo(gx + 62, gy + 40); ctx.stroke();
  if (tool.kind === 'water') {
    ctx.fillStyle = '#29b6f6';
    roundRect(ctx, gx + 56, gy + 28, 30, 18, 4); ctx.fill();
    ctx.fillStyle = '#0277bd'; ctx.fillRect(gx + 56, gy + 24, 12, 6);
    ctx.strokeStyle = '#0277bd'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(gx + 86, gy + 32); ctx.lineTo(gx + 98, gy + 42); ctx.stroke();
    ctx.fillStyle = '#29b6f6';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath(); ctx.arc(gx + 100 + i * 4, gy + 50 + i * 6, 2.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#2d2118'; ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.fillText('💧 SIRAM', gx + 52, gy + 64);
  } else if (tool.kind === 'harvest') {
    ctx.fillStyle = '#8d6e63';
    ctx.beginPath(); ctx.ellipse(gx + 70, gy + 42, 16, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e53935'; ctx.beginPath(); ctx.arc(gx + 64, gy + 36, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fdd835'; ctx.beginPath(); ctx.arc(gx + 74, gy + 36, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2d2118'; ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.fillText('🧺 PANEN', gx + 52, gy + 64);
  } else {
    ctx.fillStyle = '#8d6e63';
    roundRect(ctx, gx + 56, gy + 30, 22, 18, 4); ctx.fill();
    ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.fillText(CROPS[tool.crop].name.toUpperCase(), gx + 52, gy + 64);
  }
}

function drawBeds(ctx, state) {
  ctx.fillStyle = 'rgba(255,248,231,0.85)';
  roundRect(ctx, BED.x - 10, BED.y - 10, COLS * (BED.plot + BED.gap) + 2, ROWS * (BED.plot + BED.gap) + 2, 14); ctx.fill();
  ctx.fillStyle = PALETTE.text; ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('BEDENG — klik petak untuk menanam / menyiram / memanen', BED.x, BED.y - 18);
  for (let r = 0; r < ROWS; r += 1) {
    for (let c = 0; c < COLS; c += 1) {
      const p = plotRect(c, r);
      const plot = plotAt(state, c, r);
      const selected = state.sel.col === c && state.sel.row === r;
      ctx.fillStyle = plot.watered ? PALETTE.soilWet : plot.fertility < 0.8 ? PALETTE.soilDry : PALETTE.soil;
      roundRect(ctx, p.x, p.y, p.w, p.h, 10); ctx.fill();
      ctx.strokeStyle = selected ? '#ffca28' : PALETTE.bedEdge;
      ctx.lineWidth = selected ? 4 : 2; ctx.stroke();
      // Garis alur tanah.
      ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1;
      for (let i = 1; i < 4; i += 1) {
        ctx.beginPath(); ctx.moveTo(p.x + 8, p.y + (p.h / 4) * i); ctx.lineTo(p.x + p.w - 8, p.y + (p.h / 4) * i); ctx.stroke();
      }
      if (plot.crop) {
        const stage = stageOf(plot.progress);
        drawCrop(ctx, plot.crop, stage, p.x + 14, p.y + 16, p.w - 28, p.h - 44);
        ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 11px system-ui, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(CROPS[plot.crop].name, p.x + p.w / 2, p.y + p.h - 8);
        ctx.textAlign = 'left';
        if (stage === 3) {
          ctx.fillStyle = '#ffca28'; ctx.font = 'bold 12px system-ui, sans-serif';
          ctx.fillText('SIAP PANEN!', p.x + 8, p.y + 18);
        }
        if (plot.watered) {
          ctx.fillStyle = '#29b6f6'; ctx.font = 'bold 13px system-ui, sans-serif';
          ctx.fillText('💧', p.x + p.w - 24, p.y + 20);
        }
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.font = '13px system-ui, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('petak kosong', p.x + p.w / 2, p.y + p.h / 2);
        ctx.textAlign = 'left';
      }
    }
  }
  drawGardener(ctx, state);
}

function drawLeftPanel(ctx, state) {
  const L = PANEL_LEFT;
  panel(ctx, L.x, L.y, L.w, 316, '🌱 BENIH (1-5)');
  CROP_ORDER.forEach((cropId, i) => {
    const crop = CROPS[cropId];
    const y = 158 + i * 52;
    const selected = state.tool.kind === 'seed' && state.tool.crop === cropId;
    ctx.fillStyle = selected ? '#ffe082' : '#fff';
    roundRect(ctx, L.x + 8, y, L.w - 16, 46, 8); ctx.fill();
    ctx.strokeStyle = selected ? '#f2b705' : '#d7c9a8'; ctx.lineWidth = selected ? 3 : 1; ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.arc(L.x + 28, y + 23, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.fruit; ctx.beginPath(); ctx.arc(L.x + 28, y + 23, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.text; ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText(crop.name, L.x + 46, y + 19);
    ctx.font = '11px system-ui, sans-serif'; ctx.fillStyle = PALETTE.muted;
    ctx.fillText(`${crop.desc} • ${crop.seedPrice} koin`, L.x + 46, y + 36);
    ctx.fillStyle = PALETTE.text; ctx.font = 'bold 16px system-ui, sans-serif'; ctx.textAlign = 'right';
    ctx.fillText(`x${state.seeds[cropId]}`, L.x + L.w - 24, y + 28);
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.muted; ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.fillText(`[${i + 1}]`, L.x + 12, y + 12);
  });
  panel(ctx, L.x, 418, L.w, 104, '🧰 ALAT');
  const waterSel = state.tool.kind === 'water';
  const harvSel = state.tool.kind === 'harvest';
  ctx.fillStyle = waterSel ? '#b3e5fc' : '#fff';
  roundRect(ctx, L.x + 8, 426, 88, 40, 8); ctx.fill(); ctx.strokeStyle = '#29b6f6'; ctx.lineWidth = waterSel ? 3 : 1; ctx.stroke();
  ctx.fillStyle = PALETTE.text; ctx.font = 'bold 13px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('💧 Siram [6]', L.x + 52, 451);
  ctx.fillStyle = harvSel ? '#ffe082' : '#fff';
  roundRect(ctx, L.x + 102, 426, 88, 40, 8); ctx.fill(); ctx.strokeStyle = '#f2b705'; ctx.lineWidth = harvSel ? 3 : 1; ctx.stroke();
  ctx.fillStyle = PALETTE.text;
  ctx.fillText('🧺 Panen [7]', L.x + 146, 451);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.muted; ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('WASD/panah: pilih petak', L.x + 10, 488);
  ctx.fillText('Spasi: pakai alat • Enter:', L.x + 10, 504);
  ctx.fillText('akhiri hari', L.x + 10, 519);
}

function drawRightPanel(ctx, state) {
  const R = PANEL_RIGHT;
  const season = seasonOf(state);
  panel(ctx, R.x, R.y, R.w, 186, '🪙 KOIN & PANEN');
  ctx.fillStyle = '#f2b705'; ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(`🪙 ${state.coins}`, R.x + 12, R.y + 62);
  ctx.fillStyle = PALETTE.muted; ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(`total terjual: ${state.soldTotal} koin • dipanen: ${state.harvestedTotal}`, R.x + 12, R.y + 82);
  let y = R.y + 104;
  CROP_ORDER.forEach((cropId) => {
    const crop = CROPS[cropId];
    const n = state.harvest[cropId];
    ctx.fillStyle = PALETTE.text; ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(`${crop.name}: ${n} x ${sellPriceOf(cropId, season.id)} koin`, R.x + 12, y);
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(n > 0 ? `= ${n * sellPriceOf(cropId, season.id)}` : '—', R.x + 240, y);
    y += 20;
  });
  ctx.fillStyle = PALETTE.text; ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText(`Nilai panen: ${totalHarvestValue(state)} koin`, R.x + 12, y + 4);
  panel(ctx, R.x, 290, R.w, 170, '🏪 TOKO BENIH — klik untuk beli');
  CROP_ORDER.forEach((cropId, i) => {
    const crop = CROPS[cropId];
    const yy = 300 + i * 31;
    ctx.fillStyle = '#fff'; roundRect(ctx, R.x + 8, yy, R.w - 16, 30, 7); ctx.fill();
    ctx.strokeStyle = '#d7c9a8'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = PALETTE.text; ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(`${crop.name} — ${crop.seedPrice} koin`, R.x + 18, yy + 20);
    ctx.fillStyle = PALETTE.accent; ctx.font = 'bold 13px system-ui, sans-serif'; ctx.textAlign = 'right';
    ctx.fillText(`+1 benih (punya ${state.seeds[cropId]})`, R.x + R.w - 18, yy + 20);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#2e7d32';
  roundRect(ctx, R.x + 8, 470, R.w - 16, 40, 9); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 16px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(`JUAL PANEN (J) — +${totalHarvestValue(state)} koin`, R.x + R.w / 2, 496);
  ctx.fillStyle = '#c62828';
  roundRect(ctx, R.x + 8, 518, R.w - 16, 44, 9); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText('🌙 AKHIRI HARI (Enter)', R.x + R.w / 2, 546);
  ctx.textAlign = 'left';
}

export function drawGame(ctx, state) {
  const season = seasonOf(state);
  drawBackground(ctx, season);
  drawTopBar(ctx, state);
  drawLeftPanel(ctx, state);
  drawBeds(ctx, state);
  drawRightPanel(ctx, state);
  // Bar pesan bawah.
  ctx.fillStyle = 'rgba(45,33,24,0.88)';
  roundRect(ctx, 14, 664, 1252, 44, 10); ctx.fill();
  ctx.fillStyle = '#fff3d6'; ctx.font = '15px system-ui, sans-serif';
  ctx.fillText(state.message, 28, 692);
}
