# TIDE CLASH — a two-player storm fighting game

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/JACKETAGENT-ID/fight29-zech/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/JACKETAGENT-ID/fight29-zech/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

Two stormcallers duel on a rain-lashed pier while the sea rages behind them.
**STORMCALLER** (violet, quick lightning bolt, long jab) faces **TIDEWARDEN**
(teal, heavy rolling wave, harder heavy strike). Best of 3 rounds, 60 seconds
a round — first to 2 round wins takes the pier.

## How it plays

- **Jab** — fast, short reach. **Heavy** — slower, further, harder, big knockback.
- **Wave / Bolt** — a projectile that crosses the pier. Jump it or block it.
- **Block** — hold down to shrug off almost all damage (only while facing your rival).
- **Dash** — burst forward through a slow attack to punish it.
- **Super meter** — landing hits (and taking them) builds meter. At full meter,
  unleash a super: **TEMPEST STRIKE** / **TIDAL SURGE**, 22 damage with a
  lightning flash and a screen-shaking impact.
- **Feel** — hit-stop freezes the action on every clean hit, sparks fly,
  the pier shakes, and the storm flashes behind the fighters.

## Controls

| | P1 — STORMCALLER | P2 — TIDEWARDEN |
|---|---|---|
| Move | A / D | ← / → |
| Jump | W | ↑ |
| Block | S | ↓ |
| Jab | F | , |
| Heavy | G | . |
| Wave / Bolt | H | / |
| Dash | Q | Right Shift |
| Super (full meter) | R | Enter |

Mouse: click START MATCH / HOW TO PLAY / REMATCH on the menus. M mutes the sound.

## Run it

Static files, no build step, no network:

```sh
node serve.ts        # or: python3 -m http.server -d game
```

then open http://localhost:8080 — or open `game/index.html` from any static
server. All art is drawn in code and all sound is synthesized with WebAudio;
the game loads nothing from the network.

## Layout

- `game/index.html` — page + canvas
- `game/src/config.js` — tuning, frame data, fighter definitions
- `game/src/fighter.js` — fighter state machine (idle/walk/jump/dash/attack/block/hitstun/KO)
- `game/src/combat.js` — hit resolution, projectiles, hit-stop
- `game/src/stage.js` — storm pier background (sky, sea, rain, lightning)
- `game/src/effects.js` — sparks, rings, floating damage text, screen shake
- `game/src/render.js` — fighters, HUD, banners, menus, winner screen
- `game/src/input.js` — keyboard + mouse intents
- `game/src/audio.js` — synthesized WebAudio sound effects
- `game/src/main.js` — game loop, rounds, match flow
- `main.ts` — entry program: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — 4 real renders of the game in a browser (cover first)

## Entry

Built for the make.fun bounty
[best-two-player-fighting-game-20261129-1200](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200).
Original game, art, sounds and names — no commercial game was copied.
