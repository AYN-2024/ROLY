# ROLY

[Play ROLY](https://ayn-2024.github.io/ROLY/)

Clear every tile across 20 decks. The tray rolls by itself. Tap Left or Right to turn it, and from deck 4 flick your phone, or swipe the board, to send the tiles flying. You get 7 moves to spend on either, and the moves you have left after a deck are saved. Every 7 saved moves make a refill. Use the gear for music and sound effects.

Progress is saved in this browser on this device.

## Pages

All versions are listed on the [versions page](https://ayn-2024.github.io/ROLY/versions/), which players are not sent to.

| Page | What it is | Made by |
| --- | --- | --- |
| `/` | The main game: 7 moves to spin or flick, inside the AYN Beirut shell | `shell/build.mjs`, from `lab/index.html` and the rules and decks in `seven/` |
| `/classic/` | The first game, spins only. All other versions are built from it | edited by hand |
| `/lab/` | Control tests, and the earlier main game with 10 spins and 10 flicks (`/lab/?try=mix`) | `lab/build.mjs`, from `classic/index.html` |
| `/3d/` | Flick and spin with a 3D tray | `3d/build.mjs`, from `lab/index.html` |
| `/big/` | Flick and spin on 7x7, 9x9 and 11x11 boards, with a target to clear | `big/build.mjs`, from `lab/index.html` |
| `/beat/` | The main game with its music tied to the roll. A switch in Settings gives back the old music and timing | `beat/build.mjs`, from the root `index.html` |
| `/flick/` | ROLY as a flicking game, in two versions: flick only, and flick with a free automatic spin every 7 seconds | `flick/build.mjs`, from the root `index.html` |
| `/max2/` | The main game with 9 moves and at most 2 flicks in a row. Spins have no limit | `max2/build.mjs`, from the root `index.html` |
| `/coil/` | Four versions of how the board answers a move, two of them with a spring that spins wind to load one big flick | `coil/build.mjs`, from `max2/index.html` |
| `/shell/`, `/seven/`, `/both/` | Send old links to the main game | edited by hand |

Never edit the root `index.html`, `lab/index.html` or `3d/index.html` by hand. After any change to `classic/`, `lab/`, `seven/` or `shell/`, rebuild all three in this order:

```
npm ci --prefix 3d
node lab/build.mjs && node 3d/build.mjs && node shell/build.mjs
```

`/beat/`, `/flick/` and `/max2/` are made from the main game and `/coil/` from `/max2/`, so run `node beat/build.mjs && node flick/build.mjs && node max2/build.mjs && node coil/build.mjs` after those to bring them up to date.

The shell's screens follow the game's look, never the other way round.
