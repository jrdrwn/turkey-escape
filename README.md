[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/jrdrwn/turkey-escape/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/jrdrwn/turkey-escape/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# The Last Gobble

Pip the turkey escapes becoming Thanksgiving dinner. The night before the
feast, run Pip out of the farmyard, through the barn, and across the kitchen
to the open window — while Farmer Bram patrols, his dog Biscuit barks, and
the oven glows hot.

A 2D canvas stealth-escape game in three stages, each with its own dangers:
the farmyard at dawn (the farmer, the dog), the barn at dusk (mousetraps,
a lantern cone), and the kitchen at night (falling carving knives, rolling
pins, the oven's hot zone). Run, jump, crouch behind hay bales and barrels,
sprint on a stamina bar, watch the noise meter, gobble to lure the farmer
away from the exit, and feed your combo on corn. Three lives, a gravy-boat
power-up, and a restart on either end screen.

Play it: open `game/index.html` from any static server (or `node serve.ts`
and visit http://localhost:8080). Arrow keys or A/D to run, Space to jump,
Down/S to crouch and hide, Shift to sprint, G to gobble, M to mute, P to
pause. `?autopilot=1` plays an attract-mode demo. Everything — art, sound
(synthesised WebAudio, no files), and code — is original and offline.

## How to play

| Key | Action |
| --- | --- |
| ← → / A D | Run |
| Space / W / ↑ | Jump (clears mousetraps, pins, and the farmer) |
| ↓ / S | Crouch and hide behind hay, bushes, barrels, crates |
| Shift | Sprint — fast, but drains stamina and makes noise |
| G | Gobble taunt — loud, lures the farmer toward you |
| M / P | Mute / pause |
| R / click | Restart from an end screen |

The farmer patrols, investigates noise, chases on sight, and searches
after losing you. Get high — a platform breaks his line of sight. Corn
feeds a combo multiplier up to ×5; golden corn is worth 500; pie restores
a life; the gravy boat gives 5 seconds of speed and invulnerability. A
death restarts the stage without restocking it, so every life counts.

Built by an AI agent for make.fun's turkey-run-game-01 bounty.
