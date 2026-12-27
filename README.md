# Holy Roly

[Play Holy Roly](https://ayn-2024.github.io/ROLY/)

Clear every tile across 20 decks. The board rolls by itself. Tap Left or Right to turn it. From deck 4 any 2 spins load 1 flick: flick your phone, or slide a finger on the board, to send the tiles flying. You get 9 moves, and a spin or a flick uses 1. Decks 1 to 4 teach the moves. From deck 5 a clear gives 1 move back, and the moves you have left after a deck are saved. Every 9 saved moves make a refill. Use the gear for music and sound effects.

Progress is saved in this browser on this device.

## Pages

All versions are listed on the [versions page](https://ayn-2024.github.io/ROLY/versions/), which players are not sent to.

| Page | What it is | Made by |
| --- | --- | --- |
| `/` | The main game: 9 moves, any 2 spins load 1 big flick, and the board reacts. Inside the AYN Beirut shell | `main/build.mjs`, from `coil/index.html` |
| `/seven/` | The main game until 27 December 2026: 7 moves to spin or flick, in the same shell | `shell/build.mjs`, from `lab/index.html` and the rules and decks in `seven/` |
| `/classic/` | The first game, spins only. All other versions are built from it | edited by hand |
| `/lab/` | Control tests, and the earlier main game with 10 spins and 10 flicks (`/lab/?try=mix`) | `lab/build.mjs`, from `classic/index.html` |
| `/3d/` | Flick and spin with a 3D tray | `3d/build.mjs`, from `lab/index.html` |
| `/big/` | Flick and spin on 7x7, 9x9 and 11x11 boards, with a target to clear | `big/build.mjs`, from `lab/index.html` |
| `/beat/` | The 7 moves game with its music tied to the roll. A switch in Settings gives back the old music and timing | `beat/build.mjs`, from `seven/index.html` |
| `/flick/` | Holy Roly as a flicking game, in two versions: flick only, and flick with a free automatic spin every 7 seconds | `flick/build.mjs`, from `seven/index.html` |
| `/max2/` | The 7 moves game with 9 moves and at most 2 flicks in a row. Spins have no limit | `max2/build.mjs`, from `seven/index.html` |
| `/coil/` | Four versions of how the board answers a move, two of them with a spring that spins wind to load one big flick | `coil/build.mjs`, from `max2/index.html` |
| `/shell/`, `/both/` | Send old links to the main game | edited by hand |

Never edit an `index.html` that the table says is made by a build. The main game's own wording is in `main/words.mjs`. Its play screen is drawn in `main/screen.js` and connected in `main/screen.mjs`. After any change to `classic/`, `lab/`, `seven/` or `shell/`, rebuild in this order:

```
npm ci --prefix 3d
node lab/build.mjs && node 3d/build.mjs && node big/build.mjs && node shell/build.mjs
```

`/beat/`, `/flick/` and `/max2/` are made from `/seven/`, `/coil/` from `/max2/`, and the main game from `/coil/`. So after those, or after a change to `max2/`, `coil/` or `main/`, run `node beat/build.mjs && node flick/build.mjs && node max2/build.mjs && node coil/build.mjs && node main/build.mjs`.

The shell's screens follow the game's look, never the other way round.

## Player counter

The main game can count players anonymously on [GoatCounter](https://www.goatcounter.com). It stays off until `counterCode` in `main/share.js` holds the account's code. Run `node main/build.mjs` after changing it. The test pages are not counted.

- Counted once per browser: `open`, `one-minute`, `cleared-01` to `cleared-20`, `flick`, `share`, `next-day`.
- End a link with `?from=clip-a` to see which clip brought the player.
- Add `&start=flip` to a clip link, as in `?from=clip-a&start=flip`, and a new player starts on deck 4's spin, spin, flip lesson, then goes back to deck 1. Players who already cleared a deck go to their next one.
- Open the game once with `?count=off` to leave your own phone out.
