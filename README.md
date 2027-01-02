# Holy Roly

[Play Holy Roly](https://ayn-2024.github.io/ROLY/)

Swipe, and every tile slides to the end. 3 or more of a color that touch pop, the rest slide on, and the next pops pay x2, x3, x4. After every push a new tile rolls in from behind it. The controls stay open while it rolls: a swipe takes it from the square it is on, so you can choose where it stops. A run starts with 3 colors and more join as it goes. When the FLIP sign is lit, tap a tile and swipe: it jumps on the next tile and pops it. The run ends when no push can move a tile. Boards are 4x4, 5x5, 6x6 and 7x7, each with its own run and best score.

Progress is saved in this browser on this device.

## Pages

All versions are listed on the [versions page](https://ayn-2024.github.io/ROLY/versions/), which players are not sent to.

| Page | What it is | Made by |
| --- | --- | --- |
| `/` | The main game: swipe to the end, inside the AYN Beirut shell. The rules are in `game/rules.js`, the screen in `game/play.js`, the 60 levels and the daily board in `game/levels.js`, the look in `game/shell.css` | edited by hand, no build |
| `/nine/` | The main game until 30 December 2026: 9 moves, any 2 spins load 1 flip, 20 decks | `main/build.mjs`, from `coil/index.html` |
| `/swipe/` | The test page the main game grew out of, with a switch for each part | edited by hand |
| `/seven/` | An earlier main game, until 27 December 2026: 7 moves to spin or flick, in the same shell | `shell/build.mjs`, from `lab/index.html` and the rules and decks in `seven/` |
| `/classic/` | The first game, spins only. All other versions are built from it | edited by hand |
| `/lab/` | Control tests, and the earlier main game with 10 spins and 10 flicks (`/lab/?try=mix`) | `lab/build.mjs`, from `classic/index.html` |
| `/3d/` | Flick and spin with a 3D tray | `3d/build.mjs`, from `lab/index.html` |
| `/big/` | Flick and spin on 7x7, 9x9 and 11x11 boards, with a target to clear | `big/build.mjs`, from `lab/index.html` |
| `/beat/` | The 7 moves game with its music tied to the roll. A switch in Settings gives back the old music and timing | `beat/build.mjs`, from `seven/index.html` |
| `/flick/` | Holy Roly as a flicking game, in two versions: flick only, and flick with a free automatic spin every 7 seconds | `flick/build.mjs`, from `seven/index.html` |
| `/max2/` | The 7 moves game with 9 moves and at most 2 flicks in a row. Spins have no limit | `max2/build.mjs`, from `seven/index.html` |
| `/coil/` | Four versions of how the board answers a move, two of them with a spring that spins wind to load one big flick | `coil/build.mjs`, from `max2/index.html` |
| `/shell/`, `/both/` | Send old links to the main game | edited by hand |

Never edit an `index.html` that the table says is made by a build. The 9 moves game's own wording is in `main/words.mjs`. Its play screen is drawn in `main/screen.js` and connected in `main/screen.mjs`. After any change to `classic/`, `lab/`, `seven/` or `shell/`, rebuild in this order:

```
npm ci --prefix 3d
node lab/build.mjs && node 3d/build.mjs && node big/build.mjs && node shell/build.mjs
```

`/beat/`, `/flick/` and `/max2/` are made from `/seven/`, `/coil/` from `/max2/`, and `/nine/` from `/coil/`. So after those, or after a change to `max2/`, `coil/` or `main/`, run `node beat/build.mjs && node flick/build.mjs && node max2/build.mjs && node coil/build.mjs && node main/build.mjs`.

The shell's screens follow the game's look, never the other way round.

## Checking the main game

- `node game/size.js 5` plays 5x5 by script and prints how long runs last. A run has to end on every size, so run it after any change to `SETUP` in `game/rules.js`.
- Add `?new=1` to the link to see the game as a first-time player. It does not touch the saved runs.
- `node game/tune.mjs ./rules.js ./levels.js 21 27` (run inside `game/`) measures levels 21 to 27 by script and prints new `FIT` rows for `game/levels.js`. Run it for every level after any change to the rules, because the push limits were measured with them.
- `node game/test-levels.cjs 360 640` checks the levels, the daily board, the looks and saves from before them.
- `node game/test.cjs 393 780 5 1` plays the page with real touches (needs Playwright). Screenshots go to `/tmp`, or to the folder in `SHOTS`.

## Player counter

The main game can count players anonymously on [GoatCounter](https://www.goatcounter.com). It stays off until `counterCode` in `game/share.js` holds the account's code. The test pages are not counted.

- Counted once per browser: `open`, `one-minute`, `run-end`, `flip`, `share`, `next-day`.
- End a link with `?from=clip-a` to see which clip brought the player.
- Open the game once with `?count=off` to leave your own phone out.
