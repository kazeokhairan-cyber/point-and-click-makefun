// Input: mouse, keyboard and the verb bar. One job: turn a click or a keypress
// into "Pip walks there, then this happens" — and make the cursor say what answers back.

import { HOTSPOTS } from './puzzle.js';

const VERB_KEYS = { Digit1: 'look', Digit2: 'take', Digit3: 'use', Digit4: 'talk' };
const VERB_LABELS = { look: 'Look at', take: 'Take', use: 'Use', talk: 'Talk to' };

/**
 * Build the clickable hotspot buttons over the scene and wire them up.
 * `onActivate(hotspotId)` runs when the player picks a hotspot.
 * Returns helpers the game loop uses for focus and cursor feedback.
 */
export function buildHotspots(container, labelEl, onActivate, getState) {
  const buttons = new Map();
  for (const spot of HOTSPOTS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hotspot';
    btn.dataset.id = spot.id;
    btn.setAttribute('aria-label', spot.label);
    btn.style.left = `${(spot.x / 1280) * 100}%`;
    btn.style.top = `${(spot.y / 800) * 100}%`;
    btn.style.width = `${(spot.r * 2 / 1280) * 100}%`;
    btn.style.height = `${(spot.r * 2 / 800) * 100}%`;
    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.textContent = spot.label;
    btn.appendChild(tag);
    btn.addEventListener('click', () => onActivate(spot.id));
    btn.addEventListener('mouseenter', () => showCursorLabel(labelEl, btn, spot, getState()));
    btn.addEventListener('mousemove', (event) => moveCursorLabel(labelEl, event));
    btn.addEventListener('mouseleave', () => { labelEl.hidden = true; });
    btn.addEventListener('focus', () => showCursorLabel(labelEl, btn, spot, getState()));
    btn.addEventListener('blur', () => { labelEl.hidden = true; });
    container.appendChild(btn);
    buttons.set(spot.id, btn);
  }
  return buttons;
}

function showCursorLabel(labelEl, btn, spot, getState) {
  const state = getState();
  const action = state.selectedItem
    ? `Use ${itemName(state.selectedItem)} on`
    : VERB_LABELS[state.verb] ?? 'Use';
  labelEl.textContent = `${action} ${spot.label}`;
  labelEl.hidden = false;
  const rect = btn.getBoundingClientRect();
  labelEl.style.left = `${rect.left - labelEl.parentElement.getBoundingClientRect().left + rect.width / 2}px`;
  labelEl.style.top = `${rect.top - labelEl.parentElement.getBoundingClientRect().top - 8}px`;
  labelEl.style.transform = 'translate(-50%, -100%)';
}

function moveCursorLabel(labelEl, event) {
  const stage = labelEl.parentElement.getBoundingClientRect();
  labelEl.style.left = `${event.clientX - stage.left}px`;
  labelEl.style.top = `${event.clientY - stage.top - 10}px`;
  labelEl.style.transform = 'translate(-50%, -100%)';
}

function itemName(id) {
  return id === 'key' ? 'Brass Key' : id === 'gear' ? 'Owl Gear' : id;
}

/** Wire the verb bar and the number keys. `onVerb(verb)` runs on every change. */
export function buildVerbs(container, onVerb, getState) {
  const buttons = [...container.querySelectorAll('.verb')];
  function setVerb(verb) {
    for (const btn of buttons) {
      btn.setAttribute('aria-pressed', String(btn.dataset.verb === verb));
    }
    onVerb(verb);
  }
  for (const btn of buttons) {
    btn.addEventListener('click', () => setVerb(btn.dataset.verb));
  }
  document.addEventListener('keydown', (event) => {
    const verb = VERB_KEYS[event.code];
    if (verb) setVerb(verb);
  });
  return { setVerb };
}

/** Tab moves between hotspots in scene order; Enter activates the focused one. */
export function buildKeyboard(buttons, onActivate) {
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter') return;
    const active = document.activeElement;
    if (active && active.classList && active.classList.contains('hotspot')) {
      event.preventDefault();
      onActivate(active.dataset.id);
    }
  });
}
