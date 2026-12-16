# Twelve Postcards — The Grand Tour

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/AstraNex325/twelve-postcards-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/AstraNex325/twelve-postcards-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

A spot-the-difference world tour in twelve postcards. Every scene is drawn
procedurally on canvas — no image, font or audio assets — and dealt from a
seed, so each postcard hides its differences fairly among dozens of small
hand-painted elements.

## The tour

| # | Postcard | Differences |
|---|----------|-------------|
| 1 | Kyoto Garden — pagoda & cherry blossom | 9 |
| 2 | Arctic Station — penguins & polar research | 10 |
| 3 | Balloon Festival — dawn launch | 11 |
| 4 | Deep-Sea Sub — two thousand metres down | 12 |
| 5 | Western Town — high noon on main street | 12 |
| 6 | Rainforest Falls — mist & rainbow | 13 |
| 7 | Venice Canals — gondolas at golden hour | 14 |
| 8 | Desert Caravan — oasis camp at sunset | 14 |
| 9 | Alpine Cable Cars — above the snow line | 15 |
| 10 | Night Market — lanterns & temple fair | 16 |
| 11 | Lighthouse Bay — last light on the harbour | 17 |
| 12 | Orbital Greenhouse — tomatoes in zero gravity | 18 |

**161 differences** in total, in six flavours: something vanished, a colour
changed, it grew or shrank, it turned around, it moved house, and an extra
guest appeared.

## Six modes

- **✈ Campaign** — all 12 postcards in order, earn up to 36 stars
- **☀ Daily Postcard** — today's seeded scene, same for every traveller
- **❀ Zen Garden** — no clock, endless hints
- **⚡ Time Attack** — 90 seconds for the tour, every find buys +6s
- **★ Hardcore** — zero hints, misses cost 10s, double score
- **⚔ Two Travellers** — pass-and-play versus on one screen

## How to play

Click either postcard where they differ. Found differences get a numbered
red ring on **both** pictures; the HUD counts how many are still hiding.
Streaks multiply your score, hints pulse a golden ring (for a time cost),
and misses shake the postcards and dock the clock. Keyboard: arrows move
the crosshair, Tab switches side, Enter marks, H hints, P pauses.

Progress (stars per postcard) is saved in localStorage.

## Run it

Static files, no build step, no network: open `game/index.html` in a
desktop browser, or serve the folder with any static HTTP server.
`main.ts` hands the entry in: it copies `game/` and `screenshots/` to
`/output` and writes `dossier.json` via the vendored make.fun library
(`MAKEFUN_OUTPUT_DIR` stands in for `/output` locally).

## Layout

- `game/src/scenes.js` — the twelve postcards as data + element scattering
- `game/src/backdrops.js` — one hand-drawn landmark setting per scene
- `game/src/elements.js` — 40+ small element painters that hide differences
- `game/src/differences.js` — dealing, mutating and hit-testing differences
- `game/src/modes.js` — the six mode definitions and star rules
- `game/src/main.js` — tour flow, rendering, input, HUD, overlays
- `game/src/audio.js` — WebAudio chimes, thuds and fanfares (no audio files)
- `game/src/rng.js` — seeded randomness so every deal is deterministic

MIT licensed. Built for the make.fun spot-the-difference competition.
