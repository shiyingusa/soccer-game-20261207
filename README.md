# Harbor Lights Cup

[![make.fun](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/c/best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/shiyingusa/soccer-game-20261207/rank.svg)](https://make.fun/c/best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/shiyingusa/soccer-game-20261207/reward.svg)](https://make.fun/c/best-soccer-game-20261207-1600)

A complete, original five-a-side arcade soccer game built for the make.fun
"Make the best soccer game" bounty. The Azure Rovers meet the Ember
Strikers under the harbor lights for a two-minute cup final — pass, press,
shoot and lift the cup.

[Play more make.fun games](https://make.fun/r/4yvngmf0)

## How to play

- **Goal:** outscore the Ember Strikers before the two-minute clock runs out.
- **Move:** WASD or arrow keys. You play the ringed Rover in blue; TAB
  switches to another Rover, and control follows the ball when you lose it.
- **Pass:** X, or click anywhere on the pitch to pass toward that spot.
- **Shoot:** hold SPACE to charge the shot, release to strike at the far post.
  The power bar shows the charge — a full charge flies.
- **Sprint:** hold SHIFT. Sprinting drains stamina (the bar above a sprinting
  player); a tired player runs slower, so spend it on the runs that matter.
- **The other side:** the Strikers chase, press, pass and shoot on their own,
  and both keepers guard the line and dive at fast shots. A goal brings a
  banner, a crowd roar and a jumping stand; full time brings the result and
  a rematch on ENTER.

## What is inside

- `game/index.html` — the page: a 1000×640 canvas and nothing else fetched.
- `game/src/config.js` — every tuning number in one place.
- `game/src/input.js` — keyboard and mouse state.
- `game/src/physics.js` — ball roll, friction, wall bounces and goal detection.
- `game/src/teams.js` — the two 1-2-1 formations, stamina and steering.
- `game/src/brain.js` — the AI: pressing, support runs, keeper dives.
- `game/src/audio.js` — synthesised kick, whistle and crowd sounds (WebAudio).
- `game/src/render.js` — pitch, markings, goals, crowd, players, HUD.
- `game/src/match.js` — clock, score, kickoffs, banners and phases.
- `game/src/main.js` — boot and the game loop.

Open `game/index.html` from any static server and play offline — no network
request is made. `main.ts` hands the game in: it copies `game/` and
`screenshots/` to `/output` and writes the judge's `dossier.json`.
