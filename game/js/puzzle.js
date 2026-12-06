// Puzzle rules: what each hotspot does for each verb and each carried item.
// The chain is solved from the story, not by combining everything with everything:
// key (by the door) -> drawer (owl keyhole) -> gear -> music box -> Wren remembers.

import { LINES, paintingLine, wrenLine } from './dialogue.js';
import { giveItem, hasItem, takeItem } from './state.js';

/**
 * Hotspots in the painted scene, in scene pixels (1280 x 800).
 * x, y is the point Pip walks to; r is the clickable radius; label is the hover text.
 */
export const HOTSPOTS = [
  { id: 'key', label: 'Brass Key', x: 1135, y: 330, r: 42, walkTo: { x: 1060, y: 560 } },
  { id: 'drawer', label: 'Desk Drawer', x: 815, y: 505, r: 52, walkTo: { x: 815, y: 560 } },
  { id: 'painting', label: 'Owl Painting', x: 470, y: 210, r: 64, walkTo: { x: 470, y: 560 } },
  { id: 'musicbox', label: 'Music Box', x: 760, y: 430, r: 44, walkTo: { x: 760, y: 560 } },
  { id: 'wren', label: 'Aunt Wren', x: 235, y: 480, r: 72, walkTo: { x: 330, y: 560 } },
  { id: 'window', label: 'Round Window', x: 985, y: 150, r: 58, walkTo: { x: 985, y: 560 } },
];

/**
 * Resolve one click: walk Pip there, then act. Returns the dialogue line(s) to show.
 * `selectedItem` is the satchel item the player chose to use, or null.
 */
export function resolveAction(state, hotspotId, verb, selectedItem) {
  // Using a carried item on a hotspot beats the plain verb.
  if (selectedItem) return useItemOn(state, selectedItem, hotspotId);

  switch (hotspotId) {
    case 'key':
      if (verb === 'look') return [state.keyTaken ? LINES.keyGone : LINES.keyLook];
      // Taking is the natural use of a takeable thing: Use picks it up too.
      if (verb === 'take' || verb === 'use' || verb === 'talk') {
        if (state.keyTaken) return [LINES.keyGone];
        state.keyTaken = true;
        giveItem(state, 'key');
        return [LINES.keyTake];
      }
      return [state.keyTaken ? LINES.keyGone : LINES.keyLook];
    case 'drawer':
      if (verb === 'look') return [state.drawerOpen ? LINES.drawerLookOpen : LINES.drawerLookLocked];
      if (!state.drawerOpen) {
        // Locked: unlock it if the key is carried, whatever the verb.
        if (hasItem(state, 'key')) {
          state.drawerUnlocked = true;
          state.drawerOpen = true;
          return [LINES.drawerUnlock, LINES.drawerLookOpen];
        }
        return [LINES.drawerUseNoKey];
      }
      // Open: the gear inside is there for the taking, whatever the verb.
      if (state.gearTaken) return [LINES.gearGone];
      state.gearTaken = true;
      giveItem(state, 'gear');
      return [LINES.gearTake];
    case 'painting':
      if (verb === 'take') return [LINES.nothingToTake];
      return [paintingLine(state)];
    case 'musicbox':
      if (verb === 'look') return [state.musicBoxFixed ? LINES.musicBoxLookFixed : LINES.musicBoxLookBroken];
      if (verb === 'take') return [LINES.nothingToTake];
      if (state.musicBoxFixed) return [LINES.musicBoxLookFixed];
      if (hasItem(state, 'gear')) {
        state.musicBoxFixed = true;
        takeItem(state, 'gear');
        return [LINES.musicBoxFixed];
      }
      return [LINES.musicBoxLookBroken];
    case 'wren':
      return [wrenLine(state)];
    case 'window':
      if (verb === 'take') return [LINES.nothingToTake];
      return [LINES.windowLook];
    default:
      return [LINES.nothingToTake];
  }
}

function useItemOn(state, itemId, hotspotId) {
  if (itemId === 'key' && hotspotId === 'drawer') {
    if (state.drawerOpen) return [LINES.drawerLookOpen];
    state.drawerUnlocked = true;
    state.drawerOpen = true;
    return [LINES.drawerUnlock, LINES.drawerLookOpen];
  }
  if (itemId === 'gear' && hotspotId === 'musicbox') {
    if (state.musicBoxFixed) return [LINES.musicBoxLookFixed];
    state.musicBoxFixed = true;
    takeItem(state, 'gear');
    return [LINES.musicBoxFixed];
  }
  if (hotspotId === 'musicbox') return [LINES.musicBoxUseWrong];
  return [LINES.wrongItem];
}

/** The ending arrives when Wren remembers and Pip talks to her once more. */
export function endingReached(state) {
  return state.wrenRemembers && !state.endingShown;
}
