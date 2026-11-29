// Lullock — main loop and session flow.
// title -> playing (turn the ring, moons settle, scene dims, sound quiets)
//      -> breathing (four slow breaths) -> good night.
// No score, no timer, no fail state.

import { MOON_COUNT, MOON_NAMES, createPuzzle, stepPuzzle, turnRing } from './puzzle.js';
import { renderScene } from './render.js';
import { createLullaby } from './audio.js';
import { BREATH_COUNT, createBreath, stepBreath, breathProgress } from './breath.js';

const canvas = document.getElementById('sky');
const ctx = canvas.getContext('2d');
const titleScreen = document.getElementById('title-screen');
const breathScreen = document.getElementById('breath-screen');
const endScreen = document.getElementById('end-screen');
const hint = document.getElementById('hint');
const settleNote = document.getElementById('settle-note');
const breathWord = document.getElementById('breath-word');
const breathCount = document.getElementById('breath-count');
const breathCore = document.getElementById('breath-core');

const puzzle = createPuzzle();
const lullaby = createLullaby();
const breath = createBreath();

let screen = 'title'; // 'title' | 'playing' | 'breathing' | 'end'
let dim = 0; // 0 bright dusk .. 1 deep night; eases toward its target
let noteTimer = null;
let lastTime = performance.now();

function show(el, on) {
  el.classList.toggle('hidden', !on);
}

function settleMessage(index) {
  return `${MOON_NAMES[index]} has found its place — ${puzzle.settledCount} of ${MOON_COUNT} moons home`;
}

function onMoonSettled(index) {
  lullaby.chime();
  settleNote.textContent = settleMessage(index);
  settleNote.classList.add('show');
  clearTimeout(noteTimer);
  noteTimer = setTimeout(() => settleNote.classList.remove('show'), 3200);
  if (puzzle.settledCount >= MOON_COUNT) {
    setTimeout(beginBreathing, 1800);
  }
}

function beginPlaying() {
  screen = 'playing';
  show(titleScreen, false);
  show(hint, true);
  lullaby.begin();
}

function beginBreathing() {
  if (screen !== 'playing') return;
  screen = 'breathing';
  show(hint, false);
  show(settleNote, false);
  show(breathScreen, true);
  lullaby.fadeOut();
}

function beginEnd() {
  screen = 'end';
  show(breathScreen, false);
  show(endScreen, true);
}

function restart() {
  const fresh = createPuzzle();
  puzzle.angle = fresh.angle;
  puzzle.drift = fresh.drift;
  puzzle.offsets = fresh.offsets;
  puzzle.settled.fill(false);
  puzzle.settledCount = 0;
  breath.breath = 0;
  breath.phase = 'in';
  breath.elapsed = 0;
  breath.done = false;
  dim = 0;
  screen = 'playing';
  show(endScreen, false);
  show(hint, true);
  lullaby.begin();
}

document.getElementById('begin-btn').addEventListener('click', beginPlaying);
document.getElementById('again-btn').addEventListener('click', restart);

// Drag the ring: horizontal movement turns it. Slow on purpose.
let dragging = false;
let lastX = 0;

function pointerAngle(clientX) {
  const rect = canvas.getBoundingClientRect();
  return (clientX - rect.left) / rect.width;
}

canvas.addEventListener('pointerdown', (e) => {
  if (screen !== 'playing') return;
  dragging = true;
  lastX = pointerAngle(e.clientX);
  canvas.classList.add('dragging');
  canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener('pointermove', (e) => {
  if (!dragging || screen !== 'playing') return;
  const x = pointerAngle(e.clientX);
  turnRing(puzzle, (x - lastX) * Math.PI * 1.6);
  lastX = x;
});

function endDrag() {
  dragging = false;
  canvas.classList.remove('dragging');
}
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);

// Keyboard: left and right arrows nudge the ring at the same gentle pace.
window.addEventListener('keydown', (e) => {
  if (screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
    beginPlaying();
    return;
  }
  if (screen !== 'playing') return;
  if (e.key === 'ArrowLeft') turnRing(puzzle, -0.03);
  if (e.key === 'ArrowRight') turnRing(puzzle, 0.03);
});

function frame(now) {
  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;
  const timeSeconds = now / 1000;

  if (screen === 'playing') {
    const newly = stepPuzzle(puzzle, dt);
    for (const index of newly) onMoonSettled(index);
    const targetDim = puzzle.settledCount / MOON_COUNT;
    dim += (targetDim - dim) * Math.min(1, dt * 0.5);
    lullaby.setDim(dim);
  } else if (screen === 'breathing') {
    dim += (1 - dim) * Math.min(1, dt * 0.4);
    if (stepBreath(breath, dt)) {
      beginEnd();
    } else {
      const p = breathProgress(breath);
      const size = breath.phase === 'in' ? 84 + p * 96 : 180 - p * 96;
      breathCore.style.width = `${size}px`;
      breathCore.style.height = `${size}px`;
      breathWord.textContent = breath.phase === 'in' ? 'breathe in…' : 'breathe out…';
      breathCount.textContent = `breath ${breath.breath + 1} of ${BREATH_COUNT}`;
    }
  }

  renderScene(ctx, canvas.width, canvas.height, puzzle, dim, timeSeconds, screen === 'breathing' || screen === 'end');
  requestAnimationFrame(frame);
}

// Screenshot poses (?shot=title|mid|late|breath): real renders of the app
// in a fixed state, used by the maker to take the entry's screenshots.
function applyShotPose(shot) {
  if (!shot) return;
  if (shot === 'mid' || shot === 'late' || shot === 'breath') {
    screen = 'playing';
    show(titleScreen, false);
    const settle = shot === 'mid' ? 3 : MOON_COUNT;
    for (let i = 0; i < settle; i++) {
      puzzle.settled[i] = true;
      puzzle.settledCount += 1;
      puzzle.offsets[i] = -puzzle.angle; // rest the settled moon at home
    }
    dim = puzzle.settledCount / MOON_COUNT;
    if (shot === 'breath') {
      screen = 'breathing';
      show(breathScreen, true);
      breath.phase = 'in';
      breath.elapsed = 1.6;
      breathCore.style.width = '132px';
      breathCore.style.height = '132px';
    } else if (shot === 'mid') {
      show(hint, true);
    }
  }
}

applyShotPose(new URLSearchParams(window.location.search).get('shot'));
requestAnimationFrame(frame);
