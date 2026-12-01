// Boot Kebun Nusantara: kanvas 1280x720, loop gambar tiap frame,
// ?shot=cover|plant|water|harvest menata adegan screenshot lalu menandai window.__shotReady.
import { FIELD } from './config.js';
import { createWorld } from './world.js';
import { createInput } from './input.js';
import { drawGame } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
canvas.width = FIELD.width;
canvas.height = FIELD.height;
const ctx = canvas.getContext('2d');

const state = createWorld();

function fitCanvas() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.style.width = `${Math.floor(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.floor(FIELD.height * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

if (shot) {
  stageShot(shot, state);
  let painted = 0;
  (function paintShot() {
    drawGame(ctx, state);
    painted += 1;
    if (painted < 3) requestAnimationFrame(paintShot);
    else window.__shotReady = true;
  })();
} else {
  createInput(canvas, state, () => drawGame(ctx, state));
  window.__kebun = state; // untuk play-test otomatis
  (function frame() {
    drawGame(ctx, state);
    requestAnimationFrame(frame);
  })();
}
