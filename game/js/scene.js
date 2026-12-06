// Scene: the painted attic, drawn fresh every frame on one canvas.
// One job: paint the room, its props and the two characters, from the state.
// Layout (1280 x 800): bookshelf left, owl painting centre, round window right,
// desk with drawer and music box centre-right, door far right, Wren's armchair left,
// Pip walking the floor line at y = 560.

import { drawPip, drawWren } from './sprites.js';
import { HOTSPOTS } from './puzzle.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawScene(ctx, state, time) {
  const W = 1280;
  const H = 800;

  // --- Walls and floor: warm lamp-lit wood.
  const wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, '#4a3421');
  wall.addColorStop(1, '#33241a');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, 560);
  // Plank seams.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 90; y < 560; y += 78) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  // Slanted roof beams.
  ctx.strokeStyle = '#2a1c10';
  ctx.lineWidth = 26;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(420, 210);
  ctx.moveTo(1280, 0);
  ctx.lineTo(860, 210);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 214, 120, 0.12)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.lineTo(420, 222);
  ctx.moveTo(1280, 14);
  ctx.lineTo(860, 222);
  ctx.stroke();

  // Floor.
  const floor = ctx.createLinearGradient(0, 560, 0, H);
  floor.addColorStop(0, '#5a3f26');
  floor.addColorStop(1, '#3a2817');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 560, W, 240);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let x = 60; x < W; x += 130) {
    ctx.beginPath();
    ctx.moveTo(x, 560);
    ctx.lineTo(x - 30, H);
    ctx.stroke();
  }

  drawRug(ctx);
  drawWindow(ctx, time);
  drawBookshelf(ctx);
  drawPainting(ctx, state);
  drawDoor(ctx, state);
  drawDesk(ctx, state, time);

  // --- Hotspot glows: a soft pulse that says "this answers back".
  const pulse = 0.5 + 0.5 * Math.sin(time / 450);
  for (const spot of HOTSPOTS) {
    if (spot.id === 'key' && state.keyTaken) continue;
    const alpha = state.showHotspots ? 0.28 + 0.3 * pulse : 0.10 + 0.08 * pulse;
    ctx.save();
    ctx.strokeStyle = `rgba(255, 214, 120, ${alpha})`;
    ctx.lineWidth = state.showHotspots ? 3 : 2;
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, spot.r * (state.showHotspots ? 0.9 + 0.08 * pulse : 0.85), 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = `rgba(255, 214, 120, ${alpha * 0.55})`;
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, 4 + 2 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // --- Characters: Wren in her chair, then Pip on the floor line.
  drawWren(ctx, 235, 560, state.wrenRemembers);
  const bob = state.walking ? time / 90 : time / 900;
  drawPip(ctx, state.pipX, state.pipY, state.pipFacing, bob, state.walking);

  // Music notes drift up when the box plays.
  if (state.musicBoxFixed) drawMusicNotes(ctx, time);

  // Lamplight vignette: the room's focal point is the desk and the window.
  const vignette = ctx.createRadialGradient(640, 380, 220, 640, 400, 760);
  vignette.addColorStop(0, 'rgba(255, 200, 110, 0.05)');
  vignette.addColorStop(1, 'rgba(0, 0, 0, 0.42)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, W, H);
}

function drawRug(ctx) {
  ctx.fillStyle = '#7a2f28';
  ctx.beginPath();
  ctx.ellipse(640, 660, 330, 62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9ab63';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(640, 660, 300, 50, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#c9ab63';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(640, 660, 180, 30, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawWindow(ctx, time) {
  const cx = 985;
  const cy = 150;
  // Frame.
  ctx.fillStyle = '#2a1c10';
  ctx.beginPath();
  ctx.arc(cx, cy, 66, 0, Math.PI * 2);
  ctx.fill();
  // Night sky.
  const sky = ctx.createRadialGradient(cx - 14, cy - 14, 6, cx, cy, 58);
  sky.addColorStop(0, '#2c4a7a');
  sky.addColorStop(1, '#101c33');
  ctx.fillStyle = sky;
  ctx.beginPath();
  ctx.arc(cx, cy, 56, 0, Math.PI * 2);
  ctx.fill();
  // Stars.
  ctx.fillStyle = '#fff6dd';
  const stars = [[960, 120], [1010, 110], [1030, 150], [950, 165], [1000, 180], [1020, 130]];
  for (const [sx, sy] of stars) {
    ctx.beginPath();
    ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  // Moon.
  ctx.fillStyle = '#f3e6c8';
  ctx.beginPath();
  ctx.arc(cx + 12, cy - 14, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9c49a';
  ctx.beginPath();
  ctx.arc(cx + 6, cy - 18, 4, 0, Math.PI * 2);
  ctx.arc(cx + 18, cy - 8, 3, 0, Math.PI * 2);
  ctx.fill();
  // Muntin bars.
  ctx.strokeStyle = '#2a1c10';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - 56, cy);
  ctx.lineTo(cx + 56, cy);
  ctx.moveTo(cx, cy - 56);
  ctx.lineTo(cx, cy + 56);
  ctx.stroke();
  // Moonbeam across the floor, slowly breathing.
  const breathe = 0.10 + 0.03 * Math.sin(time / 1200);
  ctx.fillStyle = `rgba(190, 210, 255, ${breathe})`;
  ctx.beginPath();
  ctx.moveTo(cx - 30, cy + 50);
  ctx.lineTo(cx + 30, cy + 50);
  ctx.lineTo(cx + 130, 700);
  ctx.lineTo(cx - 90, 700);
  ctx.closePath();
  ctx.fill();
}

function drawBookshelf(ctx) {
  ctx.fillStyle = '#3a2817';
  ctx.fillRect(48, 240, 150, 320);
  ctx.fillStyle = '#241a10';
  ctx.fillRect(58, 250, 130, 300);
  const rows = [262, 348, 434];
  const colours = ['#7a2f28', '#2f5a3a', '#3a5a7a', '#8a6a2f', '#6b4a7a', '#a83a2a'];
  rows.forEach((y, row) => {
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = colours[(row * 7 + i) % colours.length];
      const lean = i === 5 ? -6 : 0;
      ctx.save();
      ctx.translate(66 + i * 18, y + 78);
      ctx.rotate((lean * Math.PI) / 180);
      ctx.fillRect(0, 0, 14, 74);
      ctx.restore();
    }
    ctx.fillStyle = '#3a2817';
    ctx.fillRect(58, y + 78, 130, 8);
  });
  // A brass telescope leans on top.
  ctx.strokeStyle = '#c9ab63';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(60, 240);
  ctx.lineTo(110, 190);
  ctx.stroke();
  ctx.fillStyle = '#8a6a2f';
  ctx.beginPath();
  ctx.arc(112, 188, 8, 0, Math.PI * 2);
  ctx.fill();
}

function drawPainting(ctx, state) {
  // Gilt frame.
  ctx.fillStyle = '#8a6a2f';
  roundRect(ctx, 380, 130, 180, 160, 6);
  ctx.fill();
  ctx.fillStyle = '#1a2a44';
  ctx.fillRect(392, 142, 156, 136);
  // Storm sky and rain.
  const sky = ctx.createLinearGradient(392, 142, 392, 278);
  sky.addColorStop(0, '#2c4a7a');
  sky.addColorStop(1, '#101c33');
  ctx.fillStyle = sky;
  ctx.fillRect(392, 142, 156, 136);
  ctx.strokeStyle = 'rgba(200, 220, 255, 0.5)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 12; i++) {
    const rx = 400 + i * 12;
    ctx.beginPath();
    ctx.moveTo(rx, 150);
    ctx.lineTo(rx - 5, 175);
    ctx.stroke();
  }
  // The owl: brown body, pale face, wings spread in the storm.
  ctx.fillStyle = '#6b4a2a';
  ctx.beginPath();
  ctx.ellipse(470, 222, 30, 38, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath();
  ctx.ellipse(438, 210, 22, 10, -0.5, 0, Math.PI * 2);
  ctx.ellipse(502, 210, 22, 10, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f3e6c8';
  ctx.beginPath();
  ctx.arc(470, 186, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241a10';
  ctx.beginPath();
  ctx.arc(463, 184, 3.5, 0, Math.PI * 2);
  ctx.arc(477, 184, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.moveTo(467, 192);
  ctx.lineTo(473, 192);
  ctx.lineTo(470, 198);
  ctx.closePath();
  ctx.fill();
  // The gear in its beak — gone once the drawer gives it up.
  if (!state.drawerOpen) {
    ctx.strokeStyle = '#c9ab63';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(470, 204, 8, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(470 + Math.cos(a) * 8, 204 + Math.sin(a) * 8);
      ctx.lineTo(470 + Math.cos(a) * 12, 204 + Math.sin(a) * 12);
      ctx.stroke();
    }
  }
  // Caption plate.
  ctx.fillStyle = '#c9ab63';
  ctx.fillRect(448, 292, 44, 12);
  ctx.fillStyle = '#241a10';
  ctx.font = '9px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('1897', 470, 301);
  ctx.textAlign = 'left';
}

function drawDoor(ctx, state) {
  // Door, far right, tall and arched.
  ctx.fillStyle = '#4a2f1c';
  ctx.beginPath();
  ctx.moveTo(1080, 560);
  ctx.lineTo(1080, 220);
  ctx.quadraticCurveTo(1150, 170, 1220, 220);
  ctx.lineTo(1220, 560);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1080, 300);
  ctx.lineTo(1220, 300);
  ctx.moveTo(1080, 420);
  ctx.lineTo(1220, 420);
  ctx.stroke();
  ctx.fillStyle = '#c9ab63';
  ctx.beginPath();
  ctx.arc(1196, 400, 7, 0, Math.PI * 2);
  ctx.fill();
  // Key hook beside the door — and the key, while it hangs there.
  ctx.strokeStyle = '#8a6a2f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(1135, 300);
  ctx.lineTo(1135, 318);
  ctx.arc(1135, 324, 6, Math.PI, 0);
  ctx.stroke();
  if (!state.keyTaken) drawKeyIcon(ctx, 1135, 336, 1);
}

function drawDesk(ctx, state, time) {
  // Desk: dark oak, centre-right, with a drawer front and the music box on top.
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(680, 440, 280, 120);
  ctx.fillStyle = '#5a3f26';
  ctx.fillRect(668, 428, 304, 16);
  ctx.fillStyle = '#3a2817';
  ctx.fillRect(692, 560, 14, 60);
  ctx.fillRect(934, 560, 14, 60);
  // Drawer front.
  ctx.fillStyle = state.drawerOpen ? '#33241a' : '#6b4a2a';
  ctx.fillRect(760, 470, 120, 62);
  ctx.strokeStyle = '#2a1c10';
  ctx.lineWidth = 2;
  ctx.strokeRect(760, 470, 120, 62);
  // Drawer knob, or the open drawer with the gear inside.
  if (state.drawerOpen) {
    ctx.fillStyle = '#1a120a';
    ctx.fillRect(766, 476, 108, 50);
    if (!state.gearTaken) drawGearIcon(ctx, 820, 500, 1);
    // The drawer slides out toward the viewer.
    ctx.fillStyle = '#6b4a2a';
    ctx.fillRect(766, 532, 108, 18);
  } else {
    ctx.fillStyle = '#c9ab63';
    ctx.beginPath();
    ctx.arc(820, 501, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2a1c10';
    ctx.beginPath();
    ctx.arc(820, 501, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Candle on the desk, flame flickering.
  ctx.fillStyle = '#f3e6c8';
  ctx.fillRect(920, 396, 12, 32);
  const flick = Math.sin(time / 130) * 2;
  ctx.fillStyle = '#ffd678';
  ctx.beginPath();
  ctx.moveTo(926, 384 + flick);
  ctx.quadraticCurveTo(932, 392, 926, 398);
  ctx.quadraticCurveTo(920, 392, 926, 384 + flick);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 214, 120, 0.25)';
  ctx.beginPath();
  ctx.arc(926, 390, 18 + flick, 0, Math.PI * 2);
  ctx.fill();
  // Music box: a small inlaid box with a brass crank, on the desk's left end.
  ctx.fillStyle = '#7a2f28';
  roundRect(ctx, 712, 396, 96, 34, 5);
  ctx.fill();
  ctx.fillStyle = '#c9ab63';
  ctx.fillRect(712, 408, 96, 3);
  ctx.strokeStyle = '#c9ab63';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(808, 412);
  ctx.lineTo(826, 412);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(828, 412, 5, 0, Math.PI * 2);
  ctx.stroke();
  // Its lid stands open when the gear is home.
  if (state.musicBoxFixed) {
    ctx.fillStyle = '#8e352c';
    ctx.save();
    ctx.translate(760, 396);
    ctx.rotate(-0.5);
    ctx.fillRect(-48, -26, 96, 6);
    ctx.restore();
  } else {
    ctx.fillStyle = '#8e352c';
    ctx.fillRect(712, 388, 96, 8);
  }
}

function drawMusicNotes(ctx, time) {
  ctx.fillStyle = 'rgba(255, 214, 120, 0.9)';
  ctx.font = '22px Georgia, serif';
  const notes = ['♪', '♫', '♪'];
  notes.forEach((note, i) => {
    const phase = (time / 1400 + i / 3) % 1;
    const x = 740 + i * 36 + Math.sin(phase * 6) * 8;
    const y = 390 - phase * 120;
    ctx.globalAlpha = 1 - phase;
    ctx.fillText(note, x, y);
  });
  ctx.globalAlpha = 1;
}

/** A brass key, drawn at (x, y) and scaled — used on the hook and in the satchel. */
export function drawKeyIcon(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -6, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, 1);
  ctx.lineTo(0, 16);
  ctx.moveTo(0, 11);
  ctx.lineTo(6, 11);
  ctx.moveTo(0, 16);
  ctx.lineTo(6, 16);
  ctx.stroke();
  ctx.restore();
}

/** A toothed brass gear — used in the drawer and in the satchel. */
export function drawGearIcon(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 9, Math.sin(a) * 9);
    ctx.lineTo(Math.cos(a) * 14, Math.sin(a) * 14);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
