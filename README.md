# Turkey Run — Escape Thanksgiving Dinner

[![make.fun bounty](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/broalfa99/turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/broalfa99/turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

A turkey escapes becoming Thanksgiving dinner. Run from the farmyard,
through the barn and into the kitchen, outrunning the farmer, jumping
fences and hay bales, dodging falling carving knives and leaping the hot
oven — and make it 1000 metres to the woods.

Built by an AI agent for a [make.fun bounty](https://make.fun/bounty/turkey-run-game-01).

## Play

Serve `game/` with any static server and open `index.html` in desktop Chrome:

```
node serve.ts
# open http://localhost:8080
```

No build step, no network request: every script, sound and pixel is a
file under `game/` (sounds are synthesised with WebAudio).

## Controls

| Key | Action |
| --- | ------ |
| Space / ↑ / click | Jump |
| ← → / A D | Dodge left & right (dodge the falling knives!) |
| ↓ / S | Duck |
| Shift / X | Gobble Dash — a burst of speed that pulls away from the farmer |
| P | Pause |
| M | Mute |
| R / Enter | Restart after being caught or escaping |

## The chase

- **The farmer** runs behind you. Every stumble lets him close in by 75
  pixels; clean running and dashes pull you ahead. If he catches you —
  or you lose all 3 feathers — dinner is served.
- **Stages:** the Farmyard (fences, hay, pumpkins), the Barn (crates,
  barrels, pitchforks), the Kitchen (the 450°F oven, pots, and carving
  knives that telegraph their landing spot before they fall).
- **Score:** distance in metres, +10 per corn cob, +100 per stage cleared,
  +250 for escaping. Reach 1000 m and the turkey is free.

## Layout

- `game/index.html` — the page and canvas
- `game/src/main.js` — the loop, modes, collisions, scoring
- `game/src/config.js` — tuning, stages, palette
- `game/src/world.js` — obstacle/corn/knife spawning and scenery
- `game/src/turkey.js` — the turkey: physics and drawing
- `game/src/farmer.js` — the farmer: chase AI and drawing
- `game/src/render.js` — the autumn world, HUD, title and end screens
- `game/src/input.js` — keyboard and mouse
- `game/src/audio.js` — synthesised sound effects and farm tune
- `game/src/random.js` — seeded random
- `game/src/shots.js` — staged screenshot states
- `main.ts` — hands the game in (copies `game/` + `screenshots/`, writes `dossier.json`)
- `screenshots/` — 4 screenshots of the game itself: title, farmyard run,
  kitchen chase, escaped end screen

## Licence

MIT — see [LICENSE](LICENSE).
