// Moon drawing: each phase is a soft disc with a shadowed bite taken out
// of it, drawn in canvas only — no image files, no network.

export function drawMoon(ctx, x, y, radius, lit, side, glow, settled) {
  ctx.save();
  ctx.translate(x, y);

  if (glow > 0.01) {
    ctx.beginPath();
    ctx.arc(0, 0, radius * 1.7, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(233, 217, 168, ${0.10 * glow})`;
    ctx.fill();
  }

  // Dark disc first: the unlit part of the moon.
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fillStyle = settled ? '#8d97ad' : '#5d6780';
  ctx.fill();

  // Lit part: a circle clipped by an ellipse whose width follows the phase.
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.clip();
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fillStyle = settled ? '#f6ecd0' : '#e6d9ae';
  ctx.fill();
  // The terminator: an ellipse that eats the lit disc from one side.
  const bite = radius * (1 - lit) * 2;
  ctx.beginPath();
  ctx.ellipse(-side * bite * 0.5, 0, Math.abs(bite) * 0.5 + 0.5, radius, 0, 0, Math.PI * 2);
  ctx.fillStyle = settled ? '#8d97ad' : '#5d6780';
  ctx.fill();
  ctx.restore();

  // Soft rim light on the lit edge.
  ctx.beginPath();
  ctx.arc(0, 0, radius - 0.5, side > 0 ? -Math.PI / 2 : Math.PI / 2, side > 0 ? Math.PI / 2 : Math.PI * 1.5);
  ctx.strokeStyle = 'rgba(246, 236, 208, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.restore();
}

// A small home-slot glow marker on the ring: the place each moon wants
// to rest. Drawn faintly so the player can feel where home is.
export function drawHomeMarker(ctx, x, y, radius, alpha) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(233, 217, 168, ${alpha})`;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([3, 7]);
  ctx.stroke();
  ctx.restore();
}
