# Turkey Run — The Great Escape

[![Turkey Run](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/embongtuyul/makefun-turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/embongtuyul/makefun-turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

A complete turkey escape game for the [turkey-run-game-01 bounty](https://make.fun/bounty/turkey-run-game-01): Thanksgiving is coming, and one turkey refuses to be dinner. Run 1000 metres from the farmyard, through the barn, past the glowing oven and the swinging carving knife — and live.

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and open http://localhost:8080). No network, no build step.

| Input | Action |
| --- | --- |
| Space / ↑ / W / click | Jump (twice in the air) |
| Shift / X | Dash — bursts forward and pushes the farmer back |
| Hold ↓ / S | Slide under low knives — or duck into a haystack to hide |
| P | Pause |
| M | Mute |
| R | Restart after being caught or escaping |

## The game

- **Five systems with feedback.** Run + double-jump + dash + slide; a farmer AI that chases, searches haystacks and corners you in the kitchen; hazards that grow harder across three stages (Farmyard → Barn → Kitchen); corn, golden feathers and haystack hides; a distance goal with score, lives and a progress bar.
- **The farmer is a position, not a timer.** He gains ground on every stumble and falls back on every dash and corn cob. Let him reach you and dinner is served.
- **Three stages.** Farmyard (hay bales, fences, rolling pumpkins) → Barn (crates, pitchforks, faster) → Kitchen (the oven, swinging carving knives, hot pans).
- **Win or lose, honestly.** Reach 1000m and you escape with a fanfare; lose all three lives or let the farmer catch you and it's game over — press R and run again.
- **Sound, all synthesised.** WebAudio bleeps for jumps, corn, hits and fanfares; no audio files.

## Screenshots

Four real renders of the game's own code: the title screen, a farmyard run with the farmer closing in, the kitchen stage with the oven and carving knife, and the escaped end screen.

## Files

- `game/` — the playable game (static files: `index.html` + `src/*.js`)
- `game/src/config.js` — tuning, stages, palette
- `game/src/turkey.js` — the player: physics and art
- `game/src/farmer.js` — the chaser AI
- `game/src/hazards.js` — hay bales, fences, pumpkins, crates, pitchforks, oven, knives, pans
- `game/src/pickups.js` — corn, golden feathers, haystack hides
- `game/src/world.js` — parallax autumn scenery per stage
- `game/src/game.js` — state machine, loop, HUD, scoring
- `game/src/shots.js` — deterministic screenshot scenes
- `game/src/audio.js` — synthesised sound effects
- `game/src/input.js` — keyboard + mouse
- `main.ts` — hands the game and screenshots in and writes `dossier.json`

## License

MIT — see [LICENSE](LICENSE).
