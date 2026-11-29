// Scene rendering: a dusk sky, a ring of moons, and the slow dimming.
// dim is 0 at the start of the session and 1 when every moon is home;
// the sky darkens smoothly and the stars come out as it does.

import { MOON_COUNT, MOON_LIT, MOON_SIDE } from './puzzle.js';
import { drawHomeMarker, drawMoon } from './moon.js';

// Fixed stars so the night sky is the same every session.
const STARS = [];
{
  let seed = 20261129;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  for (let i = 0; i < 130; i++) {
    STARS.push({ x: rand(), y: rand() * 0.85, r: 0.5 + rand() * 1.3, tw: rand() * Math.PI * 2 });
  }
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function renderScene(ctx, width, height, puzzle, dim, timeSeconds, hideCentre = false) {
  // Dusk sky: soft indigo at the start, deep night by the end.
  const top = [
    lerp(38, 10, dim),
    lerp(48, 14, dim),
    lerp(84, 30, dim),
  ];
  const bottom = [
    lerp(74, 18, dim),
    lerp(66, 22, dim),
    lerp(108, 44, dim),
  ];
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, `rgb(${top.map(Math.round).join(',')})`);
  sky.addColorStop(1, `rgb(${bottom.map(Math.round).join(',')})`);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Stars fade in as the room dims.
  for (const star of STARS) {
    const alpha = dim * (0.35 + 0.45 * Math.abs(Math.sin(timeSeconds * 0.4 + star.tw)));
    if (alpha < 0.02) continue;
    ctx.beginPath();
    ctx.arc(star.x * width, star.y * height, star.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(240, 236, 220, ${alpha.toFixed(3)})`;
    ctx.fill();
  }

  const cx = width / 2;
  const cy = height / 2 + 10;
  const ringRadius = Math.min(width, height) * 0.33;
  const moonRadius = Math.min(width, height) * 0.055;

  // The ring itself, a thin quiet circle.
  ctx.beginPath();
  ctx.arc(cx, cy, ringRadius, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(214, 205, 184, ${lerp(0.35, 0.16, dim).toFixed(3)})`;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Home markers: faint dashed circles where each moon belongs.
  for (let i = 0; i < MOON_COUNT; i++) {
    const a = puzzle.homeAngle(i) - Math.PI / 2;
    const x = cx + Math.cos(a) * ringRadius;
    const y = cy + Math.sin(a) * ringRadius;
    drawHomeMarker(ctx, x, y, moonRadius * 1.25, puzzle.settled[i] ? 0.5 : 0.22);
  }

  // The moons, riding the ring.
  for (let i = 0; i < MOON_COUNT; i++) {
    const a = puzzle.moonAngle(i) - Math.PI / 2;
    const x = cx + Math.cos(a) * ringRadius;
    const y = cy + Math.sin(a) * ringRadius;
    const near = 1 - Math.min(1, Math.abs(puzzle.offsetFromHome(i)) / 0.6);
    const glow = puzzle.settled[i] ? 1 : Math.max(0, near - 0.35) * 1.4;
    drawMoon(ctx, x, y, moonRadius, MOON_LIT[i], MOON_SIDE[i], glow, puzzle.settled[i]);
  }

  // Centre: a small sleeping crescent that never moves.
  // It rests while the player breathes, so the breathing circle stands alone.
  if (!hideCentre) {
    drawMoon(ctx, cx, cy, moonRadius * 0.8, 0.3, 1, 0.35, false);
  }

  // The dimming veil: a soft dark overlay that deepens with progress.
  // Applied last so everything under it darkens together, smoothly.
  if (dim > 0) {
    ctx.fillStyle = `rgba(6, 8, 18, ${(dim * 0.42).toFixed(3)})`;
    ctx.fillRect(0, 0, width, height);
  }
}
