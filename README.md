[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![make.fun · rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/chiidaichii1-boop/lullock-bedtime-puzzle/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![make.fun · reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/chiidaichii1-boop/lullock-bedtime-puzzle/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

# Lullock — the bedtime puzzle that dims you to sleep

A complete, original, playable web app that opens in desktop Chrome with
no install and no network. One session, one slow rotating puzzle: turn the
ring of eight moon phases until each moon finds its home slot. As the moons
settle, the scene gradually dims, the stars come out, and the soft ambient
hum quietly fades. When all eight are home, the session closes on a short
breathing cue — four slow breaths in and out — and then wishes you good
night.

No score, no timer, no fail state, no fast action. The whole point is a
calm wind down for an adult who plays to switch off.

## How to open it

Serve `game/` with any static HTTP server and open `index.html`, for
example:

```sh
cd game && python3 -m http.server 8080
```

Then open http://localhost:8080 in desktop Chrome. Drag the ring with the
mouse, or use the left and right arrow keys to turn it slowly. Press
Begin to start the session (sound starts on that gesture).

## Files

- `game/index.html` — the page: title screen, puzzle canvas, breathing cue, good-night screen
- `game/src/main.js` — session flow, input, and the main loop
- `game/src/puzzle.js` — the ring of moons: rotation, drift, settling
- `game/src/render.js` — the dusk sky, stars, ring, and the slow dimming
- `game/src/moon.js` — moon-phase drawing (canvas only, no image files)
- `game/src/audio.js` — the ambient hum and settle chimes (WebAudio only, no sound files)
- `game/src/breath.js` — the closing breathing cue
- `game/src/style.css` — the soft dusk palette
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the output directory and writes `dossier.json`
- `screenshots/` — real renders of the app in a browser: the title, mid-session, the dimmed end, and the breathing cue

## License

MIT — see `LICENSE`.
