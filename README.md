# 👀 Double Take — Spot the Difference

[![make.fun bounty](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/badge.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/lmt2026/double-take-spot-the-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/lmt2026/double-take-spot-the-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

Entry for the make.fun bounty **"Make the best spot the difference game"**:
https://make.fun/bounty/best-spot-the-difference-game-20261215-0400

![Double Take cover](screenshots/1-cover.jpg)

## How to play

Two near-identical pictures sit side by side — **ORIGINAL** vs **CHANGED**.
Seven things differ in each scene. Click either picture where they differ:

- ✅ A correct click rings the spot in **both** pictures with a pop animation,
  ticks the progress dots, and scores points (faster finds score more).
- ❌ A wrong click flashes a red ✗, costs **5 seconds** and 25 points.
- 💡 Three **hints** per level pulse a dashed ring around one remaining
  difference (−40 points each).
- ⏱ Three minutes per level; leftover time converts to bonus points.

## Five hand-drawn scenes

Every scene is drawn procedurally on canvas — no image assets — and the
changed twin is generated from the same drawing code with seven deliberate
edits (a colour swap, a missing smile, a vanished cat…):

1. **Sunny Garden** — apples, a purple cat, a smiling sun
2. **Seaside Day** — sail, lighthouse beam, beach umbrella
3. **Little Town** — clock tower, café sign, a runaway balloon
4. **Night Market** — lanterns, moon, fruit stalls
5. **Snowy Peaks** — snowman scarf, sled, footprints in the snow

Clear all five for the trophy screen and your final score.

## Run it

Static files, no build step, no network: serve `game/` with any static
server (or `node serve.ts`) and open it in a desktop browser. Touch works too.

`main.ts` (Node 22) is the make.fun hand-in program: it copies `game/` and
`screenshots/` to `/output` and writes `dossier.json`.
