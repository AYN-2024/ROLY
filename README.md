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
| `/shell/` | Sends old links to the main game | edited by hand |

Never edit the root `index.html`, `lab/index.html` or `3d/index.html` by hand. After any change to `classic/`, `lab/` or `shell/`, rebuild all three in this order:

```
npm ci --prefix 3d
node lab/build.mjs && node 3d/build.mjs && node shell/build.mjs
```

The shell's screens follow the game's look, never the other way round.

## Player counter

The game can count players anonymously on [GoatCounter](https://www.goatcounter.com). It stays off until `counterCode` in `classic/index.html` holds the account's code. Rebuild all pages after changing it.

- Counted once per browser: `open`, `one-minute`, `cleared-01` to `cleared-20`, `flick`, `share`, `next-day`.
- `roly/` is the main game, `classic/` the first game, `pan/` the test page, `pan3d/` the 3D version.
- End a link with `?from=clip-a` (or `&from=clip-a` after another `?`) to see which clip brought the player.
- Open the game once with `?count=off` to leave your own phone out.
