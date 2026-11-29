// Sound: a soft ambient hum made with WebAudio only — no sound files.
// Two low oscillators and a slow breathing filter; the volume falls
// gently as moons settle, so the session quiets as it dims.

export function createLullaby() {
  let ctx = null;
  let master = null;
  let started = false;

  function ensure() {
    if (ctx) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0.0;
    master.connect(ctx.destination);

    // A warm low pad: two detuned sine tones a fifth apart.
    const pad = (freq, detune) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.detune.value = detune;
      const g = ctx.createGain();
      g.gain.value = 0.5;
      osc.connect(g);
      g.connect(master);
      osc.start();
    };
    pad(110, 0);
    pad(164.81, 4);
    pad(220, -3);

    // Slow swell: the pad breathes at the pace of a resting breath.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.25;
    lfo.connect(lfoGain);
    lfoGain.connect(master.gain);
    lfo.start();
  }

  return {
    // Start the hum after the player presses Begin (a user gesture).
    begin() {
      ensure();
      if (!ctx || started) return;
      started = true;
      ctx.resume();
      master.gain.setTargetAtTime(0.16, ctx.currentTime, 2.0);
    },
    // Quiet the hum smoothly as the session dims: volume follows dim.
    setDim(dim) {
      if (!ctx || !started) return;
      const level = 0.16 * (1 - dim * 0.85);
      master.gain.setTargetAtTime(level, ctx.currentTime, 1.5);
    },
    // A soft chime when a moon settles: one high sine, fading slowly.
    chime() {
      if (!ctx || !started) return;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = 523.25;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.4);
      osc.connect(g);
      g.connect(master);
      osc.start();
      osc.stop(ctx.currentTime + 2.5);
    },
    // Silence everything at the end, gently.
    fadeOut() {
      if (!ctx || !started) return;
      master.gain.setTargetAtTime(0.0, ctx.currentTime, 2.5);
    },
  };
}
