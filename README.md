# ROLY

[Play ROLY](https://ayn-2024.github.io/ROLY/)

Clear every tile across 20 decks. The tray rolls by itself. Tap Left or Right to turn it, and from deck 4 flick your phone, or swipe the board, to send the tiles flying. Use the gear for music and sound effects.

Progress is saved in this browser on this device.

## Pages

All versions are listed on the [versions page](https://ayn-2024.github.io/ROLY/versions/), which players are not sent to.

| Page | What it is | Made by |
| --- | --- | --- |
| `/` | The main game: Flick and spin inside the AYN Beirut shell | `shell/build.mjs`, from `lab/index.html` |
| `/classic/` | The first game, spins only. All other versions are built from it | edited by hand |
| `/lab/` | Control tests | `lab/build.mjs`, from `classic/index.html` |
| `/3d/` | Flick and spin with a 3D tray | `3d/build.mjs`, from `lab/index.html` |
| `/big/` | Flick and spin on 7x7, 9x9 and 11x11 boards, with a target to clear | `big/build.mjs`, from `lab/index.html` |
| `/seven/` | Flick and spin with 7 moves to spend on either, and new decks 5 to 20 | `seven/build.mjs`, from `lab/index.html` |
| `/both/` | Sends the old test link to `/seven/` | edited by hand |
| `/beat/` | The main game with its music tied to the roll. A switch in Settings gives back the old music and timing | `beat/build.mjs`, from the root `index.html` |
| `/shell/` | Sends old links to the main game | edited by hand |

Never edit the root `index.html`, `lab/index.html` or `3d/index.html` by hand. After any change to `classic/`, `lab/` or `shell/`, rebuild all three in this order:

```
npm ci --prefix 3d
node lab/build.mjs && node 3d/build.mjs && node shell/build.mjs
```

`/beat/` is made from the main game, so run `node beat/build.mjs` after those to bring it up to date.

The shell's screens follow the game's look, never the other way round.
