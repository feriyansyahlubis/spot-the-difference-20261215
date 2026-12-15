# The Night Train — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/feriyansyahlubis/spot-the-difference-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/feriyansyahlubis/spot-the-difference-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

**Six carriages · Sixty small lies · One very observant passenger.**

A spot-the-difference game aboard a night train. Every carriage is shown
twice, side by side — the right-hand picture hides **10 small changes**.
Find them all to unlock the next carriage, from the Dining Car (mind the
stowaway cat) through the Sleeper, Library, Kitchen and Greenhouse cars to
the Engine & Mail Car at the end of the line.

## Features

- **6 hand-built scenes, 60 fair differences** — every carriage is painted
  procedurally on canvas (windows, lamps, luggage, diners, a chef, a
  telescope, a very calm snail…); each difference is data-driven and clearly
  visible once you know where to look. No pixel-hunting cruelty.
- **Magnifier lens** — toggle a 2.3× brass-rimmed lens that follows your
  pointer or the keyboard crosshair, markers and all.
- **Full keyboard play** — arrows/WASD move a gold crosshair (with a mirror
  ghost on the other panel), Enter/Space guesses, Tab switches panel,
  Shift for fine movement; 1–6 + Enter picks a carriage, so the whole
  journey is playable without a mouse.
- **Hints, streaks, stars** — 3 pulsing-ring hints per carriage (−50 pts each), streak
  bonuses that climb 100 → 125 → 150…, wrong-click penalties (−50, +5s),
  par times and a 1–3 star rating per carriage.
- **Journey progression** — carriages unlock as you clear them; best scores,
  stars and total persist in `localStorage`. Clear all six for the grand
  finale (the conductor salutes you).
- **Juice everywhere** — animated found-markers mirrored on both panels,
  particle bursts, floating score text, screen shake and a red flash on a
  miss, hit-stop, tweened buttons and star reveals, confetti finale.
- **Synthesised sound** — WebAudio chimes that rise with your streak, hint
  sparkles, a win fanfare, a two-tone train whistle, and gentle carriage
  ambience (low hum + rail clacks). Mute toggle included.
- **Offline & dependency-free** — static files only, no libraries, no
  network requests, no build step. Mouse, touch and keyboard all work.

## How to play

1. Click **ALL ABOARD — PLAY**, then pick a carriage.
2. Compare **ORIGINAL** (left) with **CHANGED** (right). Click a difference
   in either picture — or drive the crosshair with the keyboard and press
   Enter.
3. Stuck? Press **H** for a hint ring, **M** for the magnifier, **P** to
   pause, **R** to restart the carriage.
4. Find all 10 before par time, with as few wrong clicks as you can, to earn
   three stars.

## Run it

```sh
node serve.ts          # serves game/ on http://localhost:8080
```

Or open `game/index.html` in any desktop browser — it plays from static
files with no network. `main.ts` (Node 22) is the make.fun hand-in program:
it copies `game/` and `screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR`)
and writes `dossier.json` with the vendored `vendor/makefun-game.ts`.

## Layout

- `game/index.html` — the page (canvas + screen-reader status line)
- `game/src/paint.js` — procedural carriage artwork + the 60-difference registry
- `game/src/main.js` — game state, screens, HUD, magnifier, keyboard, juice
- `game/src/audio.js` — WebAudio sound effects and train ambience
- `screenshots/` — real renders of the game (cover first)
- `shots.json` — the deterministic `?shot=` states used for those renders

MIT licensed. All artwork, names and sounds are original.
