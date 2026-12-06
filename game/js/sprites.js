// Sprites: Pip and Aunt Wren, drawn in canvas paths so each reads by silhouette.
// Pip — small, red hooded cloak, brass lantern swinging. Wren — round shawled figure,
// grey bun, spectacles, settled deep in her armchair.

/** Pip, the young lantern-keeper. `bob` is the walk-cycle phase; `facing` is 1 or -1. */
export function drawPip(ctx, x, y, facing, bob, walking) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  const swing = walking ? Math.sin(bob) * 4 : Math.sin(bob * 0.5) * 1.5;
  const lift = walking ? Math.abs(Math.sin(bob)) * 3 : 0;

  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs (dark boots under the cloak hem).
  ctx.fillStyle = '#3a2a1a';
  const step = walking ? Math.sin(bob) * 6 : 0;
  ctx.fillRect(-12 + step, -16 + lift, 9, 16);
  ctx.fillRect(3 - step, -16 + lift, 9, 16);

  // Cloak: a warm red bell that reads at a glance.
  ctx.fillStyle = '#a83a2a';
  ctx.beginPath();
  ctx.moveTo(0, -78);
  ctx.quadraticCurveTo(20, -74, 24, -40);
  ctx.quadraticCurveTo(26, -22, 22, -14);
  ctx.lineTo(-22, -14);
  ctx.quadraticCurveTo(-26, -22, -24, -40);
  ctx.quadraticCurveTo(-20, -74, 0, -78);
  ctx.closePath();
  ctx.fill();
  // Cloak trim.
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-22, -16);
  ctx.lineTo(22, -16);
  ctx.stroke();

  // Hood and face.
  ctx.fillStyle = '#8e2f22';
  ctx.beginPath();
  ctx.arc(0, -82, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(2, -80, 10, 0, Math.PI * 2);
  ctx.fill();
  // Eyes.
  ctx.fillStyle = '#241a10';
  ctx.beginPath();
  ctx.arc(5, -81, 1.6, 0, Math.PI * 2);
  ctx.arc(10, -81, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // Hood point.
  ctx.fillStyle = '#8e2f22';
  ctx.beginPath();
  ctx.moveTo(-8, -92);
  ctx.quadraticCurveTo(0, -102, 10, -90);
  ctx.closePath();
  ctx.fill();

  // Lantern arm: held out front, swinging gently.
  ctx.strokeStyle = '#a83a2a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(10, -58);
  ctx.lineTo(26, -44 + swing * 0.4);
  ctx.stroke();
  // Lantern.
  ctx.save();
  ctx.translate(28, -38 + swing * 0.5);
  ctx.fillStyle = '#2c2113';
  ctx.fillRect(-6, -12, 12, 4);
  ctx.fillStyle = '#ffd678';
  ctx.beginPath();
  ctx.moveTo(-6, -8);
  ctx.lineTo(6, -8);
  ctx.lineTo(4, 8);
  ctx.lineTo(-4, 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 214, 120, 0.35)';
  ctx.beginPath();
  ctx.arc(0, 0, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c2113';
  ctx.fillRect(-6, 8, 12, 3);
  ctx.restore();

  ctx.restore();
}

/** Aunt Wren, seated in her armchair, shawl over her shoulders, grey bun, spectacles. */
export function drawWren(ctx, x, y, remembering) {
  ctx.save();
  ctx.translate(x, y);

  // Armchair: deep green, high back, wooden feet.
  ctx.fillStyle = '#3d5a3a';
  ctx.beginPath();
  ctx.moveTo(-52, -108);
  ctx.quadraticCurveTo(-58, -140, -30, -142);
  ctx.lineTo(30, -142);
  ctx.quadraticCurveTo(58, -140, 52, -108);
  ctx.lineTo(52, -20);
  ctx.lineTo(-52, -20);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#33502f';
  ctx.fillRect(-58, -30, 116, 18);
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(-48, -12, 10, 14);
  ctx.fillRect(38, -12, 10, 14);

  // Shawl and dress: a round purple shape, unmistakably Wren.
  ctx.fillStyle = '#6b4a7a';
  ctx.beginPath();
  ctx.moveTo(0, -96);
  ctx.quadraticCurveTo(30, -92, 34, -56);
  ctx.quadraticCurveTo(36, -28, 26, -20);
  ctx.lineTo(-26, -20);
  ctx.quadraticCurveTo(-36, -28, -34, -56);
  ctx.quadraticCurveTo(-30, -92, 0, -96);
  ctx.closePath();
  ctx.fill();
  // Shawl fringe.
  ctx.strokeStyle = '#c9ab63';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-30, -52);
  ctx.quadraticCurveTo(0, -40, 30, -52);
  ctx.stroke();

  // Head and grey bun.
  ctx.fillStyle = '#eec39a';
  ctx.beginPath();
  ctx.arc(0, -104, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cfcfc8';
  ctx.beginPath();
  ctx.arc(0, -120, 12, Math.PI, 0);
  ctx.arc(0, -122, 7, 0, Math.PI * 2);
  ctx.fill();
  // Spectacles.
  ctx.strokeStyle = '#2c2113';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(-6, -105, 5, 0, Math.PI * 2);
  ctx.arc(6, -105, 5, 0, Math.PI * 2);
  ctx.moveTo(-1, -105);
  ctx.lineTo(1, -105);
  ctx.stroke();
  // Eyes: closed in a smile when she remembers.
  ctx.fillStyle = '#241a10';
  if (remembering) {
    ctx.beginPath();
    ctx.arc(-6, -104, 2, Math.PI, 0);
    ctx.arc(6, -104, 2, Math.PI, 0);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(-6, -104, 1.5, 0, Math.PI * 2);
    ctx.arc(6, -104, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Smile.
  ctx.strokeStyle = '#7a4a2a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, -96, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Hands folded in her lap, holding a thimble of tea when she remembers.
  ctx.fillStyle = '#eec39a';
  ctx.beginPath();
  ctx.arc(-8, -34, 6, 0, Math.PI * 2);
  ctx.arc(8, -34, 6, 0, Math.PI * 2);
  ctx.fill();
  if (remembering) {
    ctx.fillStyle = '#f3e6c8';
    ctx.fillRect(-4, -52, 8, 10);
  }

  ctx.restore();
}
