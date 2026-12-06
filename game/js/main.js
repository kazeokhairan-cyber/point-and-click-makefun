// Main: boots the attic, runs the game loop, and ties state, rules, art and input together.
// Pip walks to a hotspot, the rule runs, and the dialogue box answers at once.
// ?shot=cover | drawer | ending stages a scene for screenshots, using the real rules.

import { createState, ITEMS } from './state.js';
import { drawScene, drawKeyIcon, drawGearIcon } from './scene.js';
import { HOTSPOTS, resolveAction, endingReached } from './puzzle.js';
import { LINES } from './dialogue.js';
import { buildHotspots, buildVerbs, buildKeyboard } from './input.js';

const state = createState();
const stage = document.getElementById('stage');
const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const hotspotsEl = document.getElementById('hotspots');
const cursorLabel = document.getElementById('cursor-label');
const speakerEl = document.getElementById('speaker');
const lineEl = document.getElementById('line');
const nextBtn = document.getElementById('next-line');
const verbsEl = document.getElementById('verbs');
const slotsEl = document.getElementById('slots');
const statusEl = document.getElementById('status');
const endingEl = document.getElementById('ending');
const endingTextEl = document.getElementById('ending-text');
const playAgainBtn = document.getElementById('play-again');

// --- Dialogue: a queue of lines, one at a time, "Continue" steps through them.
function showLines(lines) {
  state.dialogueQueue = [...lines];
  state.dialogueOpen = true;
  showNextLine();
}

function showNextLine() {
  const line = state.dialogueQueue.shift();
  if (!line) {
    state.dialogueOpen = false;
    nextBtn.style.visibility = 'hidden';
    // The ending waits until the player has read Wren's remembering line.
    if (endingReached(state)) showEnding();
    return;
  }
  speakerEl.textContent = line.speaker;
  lineEl.textContent = line.text;
  statusEl.textContent = `${line.speaker}: ${line.text}`;
  // Continue steps through the queue — and, when Wren has just remembered, to the ending.
  nextBtn.style.visibility = state.dialogueQueue.length > 0 || endingReached(state) ? 'visible' : 'hidden';
}

nextBtn.addEventListener('click', showNextLine);

function showEnding() {
  state.endingShown = true;
  endingTextEl.textContent =
    'Aunt Wren remembers: the lens hides behind the painting, and the code is 1897. ' +
    'Pip winds the music box one last time, and the lighthouse blinks awake over the bay. The light returns.';
  endingEl.hidden = false;
  statusEl.textContent = 'The light returns. Thank you for playing.';
}

playAgainBtn.addEventListener('click', () => {
  location.reload();
});

// --- Inventory: the satchel strip. Click an item to use it on a hotspot.
function renderInventory() {
  slotsEl.innerHTML = '';
  const slots = [...state.inventory, null, null].slice(0, 4);
  for (const itemId of slots) {
    const slot = document.createElement('button');
    slot.type = 'button';
    slot.className = 'slot';
    if (itemId) {
      slot.setAttribute('aria-label', ITEMS[itemId].name);
      slot.title = `${ITEMS[itemId].name} — ${ITEMS[itemId].blurb}`;
      if (state.selectedItem === itemId) slot.classList.add('selected');
      const icon = document.createElement('canvas');
      icon.width = 30;
      icon.height = 30;
      const iconCtx = icon.getContext('2d');
      iconCtx.translate(15, 15);
      if (itemId === 'key') drawKeyIcon(iconCtx, 0, 0, 1);
      if (itemId === 'gear') drawGearIcon(iconCtx, 0, 0, 1);
      slot.appendChild(icon);
      slot.addEventListener('click', () => {
        state.selectedItem = state.selectedItem === itemId ? null : itemId;
        renderInventory();
      });
    } else {
      slot.setAttribute('aria-label', 'Empty satchel slot');
      slot.innerHTML = '<span class="empty">·</span>';
      slot.addEventListener('click', () => {
        state.selectedItem = null;
        renderInventory();
      });
    }
    slotsEl.appendChild(slot);
  }
}

// --- Walking: Pip tweens to the hotspot, then the rule runs — never a wait with no answer.
let pendingAction = null;
function activateHotspot(hotspotId) {
  const spot = HOTSPOTS.find((h) => h.id === hotspotId);
  if (!spot) return;
  const item = state.selectedItem;
  const verb = state.verb;
  state.selectedItem = null;
  renderInventory();
  state.pipTargetX = spot.walkTo.x;
  state.pipFacing = spot.walkTo.x >= state.pipX ? 1 : -1;
  state.walking = true;
  pendingAction = () => {
    const lines = resolveAction(state, hotspotId, verb, item);
    renderInventory();
    showLines(lines);
  };
  // Already standing there: answer at once instead of making the player wait.
  if (Math.abs(state.pipX - spot.walkTo.x) < 8) {
    state.walking = false;
    pendingAction();
    pendingAction = null;
  }
}

// --- Game loop: walk, then paint.
let lastTime = 0;
function loop(time) {
  const dt = Math.min(50, time - lastTime || 16);
  lastTime = time;
  if (state.walking) {
    const speed = 0.42; // scene pixels per millisecond
    const dx = state.pipTargetX - state.pipX;
    const step = speed * dt;
    if (Math.abs(dx) <= step) {
      state.pipX = state.pipTargetX;
      state.walking = false;
      if (pendingAction) {
        const run = pendingAction;
        pendingAction = null;
        run();
      }
    } else {
      state.pipX += Math.sign(dx) * step;
    }
  }
  drawScene(ctx, state, time);
  requestAnimationFrame(loop);
}

// --- Shot staging: the same rules, driven to a state, for screenshots.
function stageShot(shot) {
  state.showHotspots = true;
  const buttons = document.querySelectorAll('.hotspot');
  buttons.forEach((btn) => btn.classList.add('show-tag'));
  if (shot === 'cover') {
    // Mid-game, at its most complete: key and gear carried, Wren mid-story.
    state.keyTaken = true;
    state.drawerOpen = true;
    state.drawerUnlocked = true;
    state.gearTaken = true;
    state.inventory = ['key', 'gear'];
    state.pipX = 700;
    state.pipTargetX = 700;
    showLines([LINES.paintingLookFirst]);
  } else if (shot === 'drawer') {
    state.keyTaken = true;
    state.drawerOpen = true;
    state.drawerUnlocked = true;
    state.inventory = ['key'];
    state.pipX = 745;
    state.pipTargetX = 745;
    showLines([LINES.drawerUnlock]);
  } else if (shot === 'ending') {
    state.keyTaken = true;
    state.drawerOpen = true;
    state.drawerUnlocked = true;
    state.gearTaken = true;
    state.musicBoxFixed = true;
    state.wrenMet = true;
    state.wrenRemembers = true;
    state.inventory = ['key'];
    state.pipX = 420;
    state.pipTargetX = 420;
    state.pipFacing = -1;
    showLines([LINES.wrenRemembers]);
    // The staged ending: the player has read the line, so the card is up.
    showEnding();
  }
  renderInventory();
}

// --- Boot.
const verbs = buildVerbs(verbsEl, (verb) => { state.verb = verb; }, () => state);
const hotspotButtons = buildHotspots(hotspotsEl, cursorLabel, activateHotspot, () => state);
buildKeyboard(hotspotButtons, activateHotspot);
renderInventory();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) stageShot(shot);
else showLines([LINES.intro]);
requestAnimationFrame(loop);

// Play-test hook: the headless driver reads the live state through this.
window.__lanternAttic = () => ({
  inventory: [...state.inventory],
  keyTaken: state.keyTaken,
  drawerOpen: state.drawerOpen,
  gearTaken: state.gearTaken,
  musicBoxFixed: state.musicBoxFixed,
  wrenRemembers: state.wrenRemembers,
  endingShown: state.endingShown,
  pipX: state.pipX,
  walking: state.walking,
  dialogue: lineEl.textContent,
  speaker: speakerEl.textContent,
});
