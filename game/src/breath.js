// The closing breathing cue: four slow breaths, in and out, each four
// seconds. A soft circle grows as you breathe in and shrinks as you
// breathe out. Nothing else happens; this is the end of the session.

export const BREATH_COUNT = 4;
export const BREATH_HALF_SECONDS = 4; // in or out

export function createBreath() {
  return {
    breath: 0, // 0-based index of the current breath
    phase: 'in', // 'in' | 'out'
    elapsed: 0, // seconds within the current half-breath
    done: false,
  };
}

// Advance the cue by dt seconds. Returns true when the cue just finished.
export function stepBreath(breath, dtSeconds) {
  if (breath.done) return true;
  breath.elapsed += dtSeconds;
  if (breath.elapsed >= BREATH_HALF_SECONDS) {
    breath.elapsed = 0;
    if (breath.phase === 'in') {
      breath.phase = 'out';
    } else {
      breath.phase = 'in';
      breath.breath += 1;
      if (breath.breath >= BREATH_COUNT) {
        breath.done = true;
        return true;
      }
    }
  }
  return false;
}

// 0..1 progress through the current half-breath, for the circle's size.
export function breathProgress(breath) {
  return Math.min(1, breath.elapsed / BREATH_HALF_SECONDS);
}
