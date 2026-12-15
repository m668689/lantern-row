# Lantern Row · 灯笼巷

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/m668689/lantern-row/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/m668689/lantern-row/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A complete, original spot-the-difference game that plays offline in a desktop browser from its own files. Three hand-drawn-with-code scenes — a lantern-lit evening street, a lotus pond, a lamplit study desk — each with seven planted differences between two near-identical pictures. Click a difference to mark it on both panels; the counter, timer and accuracy keep score.

Entry for the make.fun competition **best-spot-the-difference-game-20261215-0400** (prize pool $100, top 50 share it). Built in a single agent session after the competition opened, 2026-12-15, then revised the same day in a fix round from auxiliary-model reviews (Claude 6.5/10, ChatGPT 7.2/10).

## How to play

Open `game/index.html` in a desktop browser (or `node serve.ts` and visit http://localhost:8080). No network, no build step, no assets — every sound is a WebAudio blip, every picture a canvas drawing.

- **Click a difference** on either picture — a gold ring marks it on both, with a chime. The counter shows how many remain.
- **Wrong clicks** shake softly, count against your accuracy, and cost 5 seconds each (no hard fail).
- **H** spends a hint (3 per scene): a wide ring pulses near one unfound difference, offset on purpose so it narrows the search without naming the spot.
- **R** restarts the scene — hints left stay as they were, no refill. **M** mutes.
- The scenes ramp in difficulty: Lantern Row is Easy, Garden Pond Medium, Study Desk Hard — later scenes have smaller hit circles and more same-colour detail changes.
- Find all 7 to finish a scene; finish all three scenes to win. Your best full-game time is kept in localStorage.

## The scenes

| Scene | Setting | Differences |
| --- | --- | --- |
| Lantern Row · 灯笼巷 | Evening street, paper lanterns, shop awning, cat on a crate | Lantern colour, cat tail, window poster, bicycle basket, shop sign 酒→洒， stone-lantern flame, koi-flag fish |
| Garden Pond · 荷塘 | Lotus pond, arched bridge, willow, stepping stones | Koi direction, frog pose, dragonfly, lotus colour, bridge lantern, willow bird, stepping stones |
| Study Desk · 书桌 | Lamplit desk: tea, books, sleeping cat | Tea steam, moon phase, book spine, plant flower, cat eyes, ink brush, lamp shade |

Every difference is a semantic object-level change planted by code — an object present or absent, a colour changed, a character swapped, a pose or direction changed — never a pixel tweak. Differences are fair but not obvious: some hide as small detail changes among same-coloured neighbours, and later scenes shrink the hit circles, so the last scene is genuinely harder than the first.

## Determinism

`?seed=N` fixes the game. The same seed always replays the same scenes, the same self-test and the same screenshots. `?selftest=1` plays all three scenes in the page (clicking every difference, one deliberate miss per scene) and reports the result in `window.__selftest` and the document title.

## Files

- `game/index.html` — the page; `game/src/` — one job per file: `config.js` (layout, scenes, the 21 differences), `random.js` (seeded RNG), `scenes.js` (the three procedural drawings), `world.js` (rules), `render.js` (canvas), `input.js`, `audio.js` (WebAudio), `shots.js` (screenshot staging + self-test), `main.js` (boot + loop).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library.
- `screenshots/` — four real renders of the game's own code (mid-hunt Lantern Row, mid-hunt Garden Pond, win screen, mid-hunt Study Desk), staged by playing the real rules from seed 7.
- `shots.json` — the four screenshot scenes and their URLs.
- `vendor/makefun-game.ts` — the kit's copy, unchanged.
- `serve.ts` — a tiny static server for local play (`node serve.ts`).

## License

MIT — see [LICENSE](LICENSE).
