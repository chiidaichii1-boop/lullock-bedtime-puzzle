// Lullock puzzle: one ring of eight moon phases.
// Each moon begins a little off its home slot, by its own amount, so the
// moons settle one at a time as the ring turns slowly. The player drags
// the ring to hurry it along or hold it still; the ring also drifts on
// its own at a gentle pace. A moon settles when it rests inside its own
// soft glow, and a settled moon never moves again. No score, no timer.

export const MOON_COUNT = 8;

// Names for the eight phases, in waxing order around the ring.
export const MOON_NAMES = [
  'New Moon',
  'Waxing Crescent',
  'First Quarter',
  'Waxing Gibbous',
  'Full Moon',
  'Waning Gibbous',
  'Last Quarter',
  'Waning Crescent',
];

// How much of the lit face each phase shows, 0 (dark) to 1 (full).
// The sign tells which side the light sits on: + waxing (right), - waning.
export const MOON_LIT = [0.02, 0.28, 0.5, 0.78, 1.0, 0.78, 0.5, 0.28];
export const MOON_SIDE = [1, 1, 1, 1, 1, -1, -1, -1];

// Each moon's own starting offset from its home slot, in radians.
// Fixed, not random, so every session opens the same and the moons
// settle in order, spread across the session.
export const MOON_OFFSETS = [1.84, 4.72, 1.12, 2.56, 3.28, 0.4, 5.44, 4.0];

// A moon counts as settled when its centre is within this angle of home.
export const SETTLE_TOLERANCE = 0.10; // radians, about 6 degrees

export function createPuzzle() {
  return {
    // Ring rotation in radians.
    angle: 0,
    // Slow drift: the ring keeps turning at a gentle pace on its own,
    // so the session never feels frozen. The player only nudges it.
    drift: 0.06, // radians per second; a full turn takes about 105 s
    offsets: [...MOON_OFFSETS],
    settled: new Array(MOON_COUNT).fill(false),
    settledCount: 0,
    // Home slot of moon i, evenly spaced around the circle.
    homeAngle(i) {
      return (i / MOON_COUNT) * Math.PI * 2;
    },
    // Current angle of moon i on screen.
    moonAngle(i) {
      return this.angle + this.offsets[i] + this.homeAngle(i);
    },
    // Shortest signed distance from moon i to its home slot.
    offsetFromHome(i) {
      let d = this.moonAngle(i) - this.homeAngle(i);
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      return d;
    },
  };
}

// Advance the slow drift and check for newly settled moons.
// Returns the list of moon indexes that settled on this step.
export function stepPuzzle(puzzle, dtSeconds) {
  puzzle.angle += puzzle.drift * dtSeconds;
  const newly = [];
  for (let i = 0; i < MOON_COUNT; i++) {
    if (puzzle.settled[i]) continue;
    if (Math.abs(puzzle.offsetFromHome(i)) <= SETTLE_TOLERANCE) {
      puzzle.settled[i] = true;
      puzzle.settledCount += 1;
      newly.push(i);
    }
  }
  return newly;
}

// Turn the ring by a player drag. Dragging against the drift is what
// lets a moon rest in its glow; the ring never spins fast.
export function turnRing(puzzle, deltaRadians) {
  const clamped = Math.max(-0.05, Math.min(0.05, deltaRadians));
  puzzle.angle += clamped;
}
