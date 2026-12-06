# The Lantern Keeper's Attic — a point-and-click adventure

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/kazeokhairan-cyber/point-and-click-makefun/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/kazeokhairan-cyber/point-and-click-makefun/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete, original point-and-click adventure game for the make.fun bounty
**best-point-and-click-game-20261206-2000** — see the bounty page at
https://make.fun/bounty/best-point-and-click-game-20261206-2000. It runs offline in a desktop browser
from plain static files — no build step, no network request.

## The game

Pip, a young lantern-keeper, climbs into Grandmother Wren's attic to find the
missing lighthouse lens. The attic is one painted room — a bookshelf, an owl
painting, a round window, a desk with a locked drawer, and a silent music box —
and the way forward is a story, not a combination lock.

- **Point and click** — click anything that glows. Pip walks over, and the
  action answers at once. The cursor label always says what will happen
  ("Use Brass Key on Desk Drawer").
- **Verbs** — Look, Take, Use, Talk (keys 1–4). Tab moves between things,
  Enter uses the focused one. The satchel at the bottom holds what Pip carries;
  click an item, then click a thing to use it on that thing.
- **A puzzle chain solved from the story** — the brass key by the door opens
  the owl-keyhole drawer; the drawer hides the owl gear the music box lost;
  the painting tells you so ("The owl keeps what the box has lost").
- **An NPC who remembers** — Aunt Wren has forgotten where the lens is hidden.
  Talk to her before the music plays and she only knows she has forgotten.
  Fix the music box, and the lullaby brings it all back: the lens is behind
  the painting, and the code is 1897.
- **A scene worth re-reading** — the painting's caption, Wren's lines and the
  drawer's folded paper all change as the story moves.

## How to play

Serve `game/` with any static server (or run `node serve.ts`) and open
`game/index.html` in desktop Chrome. Click the key, open the drawer, take the
gear, fix the music box, then talk to Aunt Wren.

## Structure

- `game/index.html` — the page shell: stage, dialogue box, verb bar, satchel.
- `game/css/style.css` — layout and paint for the stage and its panels.
- `game/js/state.js` — the truth of the world: inventory, flags, Wren's memory.
- `game/js/dialogue.js` — every line, and how Wren's lines change when she remembers.
- `game/js/puzzle.js` — the rules: what each hotspot does for each verb and item.
- `game/js/scene.js` — the painted attic, drawn fresh every frame on canvas.
- `game/js/sprites.js` — Pip and Aunt Wren, drawn to read by silhouette.
- `game/js/input.js` — mouse, keyboard and the verb bar; the cursor label.
- `game/js/main.js` — boot, game loop, walking, dialogue queue, shot staging.
- `playtest-and-shots.mjs` — plays the whole chain headlessly in Chrome and
  captures the four screenshots in `screenshots/`.

All art is drawn in code; there are no borrowed images, sounds or names.
