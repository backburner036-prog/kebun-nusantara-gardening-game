// Bunyi sederhana dari WebAudio, disintesis lokal tanpa file eksternal.
// Diam bila browser belum diizinkan bersuara (bunyi mulai setelah interaksi pertama).
let ctx = null;

function audioContext() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch { return null; }
  return ctx;
}

export function beep(freq, ms = 90, type = 'sine', gain = 0.08) {
  const ac = audioContext();
  if (!ac || ac.state === 'suspended') return;
  try {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type; osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + ms / 1000);
    osc.connect(g).connect(ac.destination);
    osc.start(); osc.stop(ac.currentTime + ms / 1000);
  } catch { /* suara opsional */ }
}

export function soundFor(action) {
  if (action === 'plant') { beep(420, 80, 'triangle'); setTimeout(() => beep(560, 80, 'triangle'), 70); }
  else if (action === 'water') { beep(880, 60, 'sine', 0.05); setTimeout(() => beep(700, 60, 'sine', 0.05), 60); setTimeout(() => beep(920, 60, 'sine', 0.05), 120); }
  else if (action === 'harvest') { beep(660, 90, 'triangle'); setTimeout(() => beep(880, 120, 'triangle'), 80); }
  else if (action === 'coin') { beep(990, 70, 'square', 0.05); setTimeout(() => beep(1320, 140, 'square', 0.05), 70); }
  else if (action === 'day') { beep(523, 120, 'sine'); setTimeout(() => beep(784, 160, 'sine'), 110); }
  else beep(300, 60, 'sine', 0.05);
}
