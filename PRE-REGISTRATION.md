# Pre-registration — Lantern Row （灯笼巷找不同）

Competition: best-spot-the-difference-game-20261215-0400 (opened 2026-12-15 12:00 CST, deadline 2026-12-16 12:00 CST, pot $100, top 50 paid, free entry).
Written 2026-12-15 ~14:45 CST, BEFORE any build or result is seen. All decisions below are fixed in advance; deviations during build must be recorded with a concrete quality reason (as in the tactics build).

## Game
**Lantern Row （灯笼巷）** — a spot-the-difference game. Three hand-drawn-with-code scenes, 7 planted differences each. Two near-identical panels side by side; click a difference to mark it; counter shows how many remain; timer counts up; win screen after all three scenes.

## Scenes (all procedurally drawn with canvas 2D, zero external assets)
1. **Lantern Row （灯笼街）** — evening street: paper lanterns strung across, shop awning, cat on a crate, bicycle, warm-lit window, stone lantern, koi flag.
2. **Garden Pond （荷塘）** — lotus pond: koi, frog on a lily pad, arched bridge, willow, dragonfly, stepping stones.
3. **Study Desk （书桌）** — desk lamp, steaming teacup, stack of books, potted plant, moon in window, cat asleep on papers, ink brush.

## Differences (7 per scene, planted by code — semantic object-level changes, never pixel tweaks)
Each difference is a named object change with a defined hit radius (~28 px): e.g. lantern colour/count, an object present/absent, a sign character changed, cat tail up/down, window light on/off, flower count, cup steam present/absent. Differences are fair but not obvious: hidden by design (colour-matched, tucked into busy areas), never in the same spot twice across scenes.

## Mechanics
- Click a difference → gold ring marker on BOTH panels + chime; counter decrements; found list ticks.
- Wrong click → soft shake + miss counted (accuracy tracked, no hard fail).
- Hint (H key or button, 3 per scene) → the region of one unfound difference pulses briefly.
- Timer counts up per scene and total; accuracy shown; scene complete → next scene; all 3 → win screen (total time, accuracy, best time in localStorage).
- Keyboard: H hint, R restart scene, M mute. Mouse: click to mark. No network requests; static files only.

## Rendering
- Single canvas 1280×800: two 560×640 panels side by side, centre divider, HUD on top (scene name, found/total counter, timer, accuracy, hints left), hint bar at bottom.
- Deterministic given seed: same seed → identical panels (left panel = base scene, right panel = base + planted diffs).

## Screenshots (4, 1280×800 JPEG q88, each ≤256 KiB, real renders of the game's own code)
- 1-play (cover): Lantern Row mid-hunt — 3 differences found (gold rings on both panels), 4 still unfound, counter "4 remaining".
- 2-play2: Garden Pond mid-hunt — 2 found, 5 remaining.
- 3-end: win screen after all three scenes (time + accuracy).
- 4-start: title screen.

## Submission gates (same as maze/tactics; any gate failing = do not submit)
1. kit check passes except the items that need the repo/bundle (transcripts_present, repo_*, duplicate_snapshot at-submission).
2. main.ts run twice → byte-identical dossier.json (determinism).
3. Node logic test: scripted clicks hit all 7 diffs per scene → scene win; wrong clicks counted as misses.
4. Cloud-PC Edge real-browser selftest PASS (?selftest=1: auto-plays all 3 scenes to win, results identical to Node).
5. Screenshots are real renders, 1280×800, each ≤256 KiB, viewed by the builder.
6. Repo m668689/lantern-row: public, MIT, created AFTER the competition opened (main session creates it in Env 2 browser; PAT has no repo-create permission).
7. Bundle: main session only, --redact-secret-file for github-pat.txt + makefun-keypair.json, verify 0 occurrences before submit; signed submit; status stage checked.

## What the build subagent does NOT do
No git commands in the build dir, no repo creation, no push, no bundle, no submit. Main session does repo/push/bundle/submit after the build is verified.

## Targets
- v1 submitted before the 18:00 CST blind-round cutoff if gates pass; otherwise as soon as they do.
- After v1: auxiliary-model reviews (Claude/ChatGPT) → fix round → v2 only if a P0/substantive improvement emerges (red line: no version spam).
