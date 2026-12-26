# ROLY Spin

[Play ROLY](https://ayn-2024.github.io/ROLY/)

Clear every tile across 20 rolling decks. Tap Left or Right to turn the board, or let a roll pass for free. Tap Demo to preview the next moves. Use the gear for Guide, music and sound effects.

Progress is saved in this browser on this device.

## In the AYN Beirut shell

[Pan and spin in the shell](https://ayn-2024.github.io/ROLY/shell/) adds the AYN opening screen, home, deck picker and settings around the same game. It keeps its own progress. Rebuild it after any change to `index.html` or `lab/`:

```
node lab/build.mjs && node shell/build.mjs
```

## Player counter

The game can count players anonymously on [GoatCounter](https://www.goatcounter.com). It stays off until `counterCode` in `index.html` holds the account's code. After changing it, run `node lab/build.mjs && node 3d/build.mjs && node shell/build.mjs`.

- Counted once per browser: `open`, `one-minute`, `cleared-01` to `cleared-20`, `flick`, `share`, `next-day`.
- `roly/` is the main game, `pan/` is Pan and spin, `pan3d/` is the 3D version, `shell/` is the AYN shell.
- End a link with `?from=clip-a` (or `&from=clip-a` after another `?`) to see which clip brought the player.
- Open the game once with `?count=off` to leave your own phone out.
