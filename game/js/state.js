// Game state: what Pip carries, what the attic remembers, and what Aunt Wren remembers.
// One job: hold the truth of the world. Rules live in puzzle.js, words in dialogue.js.

export const ITEMS = {
  key: {
    id: 'key',
    name: 'Brass Key',
    blurb: 'A small brass key, warm from the lamplight.',
  },
  gear: {
    id: 'gear',
    name: 'Owl Gear',
    blurb: 'A toothed brass gear, shaped like a tiny owl. It belongs in the music box.',
  },
};

export function createState() {
  return {
    // Puzzle chain, in order: key -> drawer -> gear -> music box -> Wren remembers.
    keyTaken: false,
    drawerUnlocked: false,
    drawerOpen: false,
    gearTaken: false,
    musicBoxFixed: false,
    endingShown: false,
    // Aunt Wren's memory: she only recalls the lens once the music plays again.
    wrenMet: false,
    wrenRemembers: false,
    // Pip's walk target, in scene pixels (1280 x 800).
    pipX: 640,
    pipY: 560,
    pipTargetX: 640,
    pipFacing: 1,
    walking: false,
    // Player choices.
    verb: 'use',
    selectedItem: null, // an ITEMS id, or null
    inventory: [], // ITEMS ids, in the order taken
    // Dialogue queue: { speaker, text } entries waiting for "Continue".
    dialogueQueue: [],
    dialogueOpen: false,
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function takeItem(state, id) {
  state.inventory = state.inventory.filter((held) => held !== id);
  if (state.selectedItem === id) state.selectedItem = null;
}
