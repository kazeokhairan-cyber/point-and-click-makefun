// Dialogue: every line Pip and Aunt Wren can say, and how Wren's memory changes them.
// Wren remembers what you did: before the music box sings she has forgotten the lens;
// after it plays, she recalls the whole story, and her lines never go back.

export const LINES = {
  intro: {
    speaker: 'Pip',
    text: "Grandmother Wren's attic smells of lamp oil and old paper. Somewhere up here is the lighthouse lens — and the music box that holds the way to it.",
  },
  keyLook: {
    speaker: 'Pip',
    text: 'A small brass key hangs on a hook by the door, polished by a hundred hands. It looks like it opens something small and secret.',
  },
  keyTake: {
    speaker: 'Pip',
    text: 'Taken — the brass key. It is warm, as if it has been waiting for me.',
  },
  keyGone: {
    speaker: 'Pip',
    text: 'The hook by the door is empty now. The key is in my satchel.',
  },
  drawerLookLocked: {
    speaker: 'Pip',
    text: 'The desk drawer is locked. The keyhole is shaped like a tiny owl — the same owl as on the painting.',
  },
  drawerLookOpen: {
    speaker: 'Pip',
    text: 'The drawer stands open. Inside, a brass gear glints like a captured star.',
  },
  drawerUseNoKey: {
    speaker: 'Pip',
    text: "Locked tight. I need a key — something small, brass, and owl-shaped, if the keyhole is any clue.",
  },
  drawerUnlock: {
    speaker: 'Pip',
    text: 'The key turns with a soft click, and slips back into my satchel. Inside the drawer: a brass gear, toothed and gleaming. It must belong to the music box.',
  },
  gearTake: {
    speaker: 'Pip',
    text: 'Taken — the owl gear. It is heavier than it looks, and it hums faintly when I hold it to my ear.',
  },
  gearGone: {
    speaker: 'Pip',
    text: 'The drawer is empty now, except for a folded paper that reads: "Wind it once, and listen."',
  },
  paintingLookFirst: {
    speaker: 'Pip',
    text: 'The painting shows an owl in a storm, clutching a gear in its beak. Under it, in faded ink: "The owl keeps what the box has lost."',
  },
  paintingLookAfter: {
    speaker: 'Pip',
    text: 'The owl in the painting seems to watch the music box now — its beak is empty, and the gear has gone home.',
  },
  musicBoxLookBroken: {
    speaker: 'Pip',
    text: 'The music box is beautiful and silent. Its crank turns, but nothing plays — a gear is missing from its works.',
  },
  musicBoxLookFixed: {
    speaker: 'Pip',
    text: 'The music box plays its lullaby, soft as rain on the roof. The whole attic seems to breathe easier.',
  },
  musicBoxUseWrong: {
    speaker: 'Pip',
    text: 'That does not fit the music box. It is missing a gear — a brass one, owl-shaped, if the painting tells true.',
  },
  musicBoxFixed: {
    speaker: 'Pip',
    text: 'The gear clicks home. I wind the crank once — and the music box sings, a lullaby I have not heard since I was small.',
  },
  wrenFirst: {
    speaker: 'Aunt Wren',
    text: "Pip! You came up to the attic. My head is full of fog these days... the lens, the music box — I know they belong together, but the way is lost to me.",
  },
  wrenBeforeMusic: {
    speaker: 'Aunt Wren',
    text: "If only the music box would sing again... I used to wind it every evening, and your grandfather would hum along. The tune holds the answer, I am sure of it.",
  },
  wrenRemembers: {
    speaker: 'Aunt Wren',
    text: "That tune! Oh, Pip — I remember now. The lens is behind the painting, in the wall safe, and the code is the year the lighthouse was lit: 1897. Go on, love. Light the dark.",
  },
  wrenAfter: {
    speaker: 'Aunt Wren',
    text: '1897, love. Behind the painting. Your grandfather would be so proud of you.',
  },
  windowLook: {
    speaker: 'Pip',
    text: 'Through the round window, the lighthouse blinks its slow, patient blink. Its light is out — that is why I am here.',
  },
  wrongItem: {
    speaker: 'Pip',
    text: 'That does not belong here. I should think about what this thing actually needs.',
  },
  nothingToTake: {
    speaker: 'Pip',
    text: 'There is nothing to take there — only to look at, and to remember.',
  },
};

/** Pick Wren's line from what she remembers, not from a fixed script. */
export function wrenLine(state) {
  if (state.musicBoxFixed) {
    if (!state.wrenRemembers) {
      state.wrenRemembers = true;
      return LINES.wrenRemembers;
    }
    return LINES.wrenAfter;
  }
  if (!state.wrenMet) {
    state.wrenMet = true;
    return LINES.wrenFirst;
  }
  return LINES.wrenBeforeMusic;
}

/** Pick the painting's line from the state of the story. */
export function paintingLine(state) {
  return state.drawerOpen ? LINES.paintingLookAfter : LINES.paintingLookFirst;
}
