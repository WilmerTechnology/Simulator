# sim/ — deterministic ball-race engine (Rapier + Remotion)

Proof-of-concept built in research R3 (`output/research-reports/2026-11-28-physics-remotion-production.md`).

## How it works
1. **Simulate & bake** (Node): `scripts/sim-core.mjs` builds a seeded track and runs Rapier at
   120 Hz, recording every ball's position/rotation at 30 fps plus contact events → `public/race.json`.
2. **Render** (Remotion): `src/BallRace.tsx` draws each frame purely from the bake with
   `@remotion/three` — safe for Remotion's parallel, out-of-order rendering.

## Commands
```bash
npm install
node scripts/seed-search.mjs 200 1      # score 200 seeds for drama (lead changes, photo finish)
node scripts/bake.mjs 33                # bake chosen seed -> public/race.json
node scripts/make-sfx.mjs               # synthesise original SFX -> public/sfx/
npm run verify                          # same seed twice -> identical hashes
node scripts/verify-browser.mjs 33      # Node vs Chromium determinism (needs playwright)
npx remotion studio src/index.ts        # preview
npx remotion render src/index.ts BallRace out/race.mp4 --gl=angle   # GPU; use --gl=swangle without GPU
```
In containers without Remotion's own browser, add
`--browser-executable=<path to chrome-headless-shell>`.

## v2 race: start gate, countdown, 8 ball types, multi-camera (9:16)
`public/race-v2.json` (seed 60) is committed, so your render uses exactly the race we selected,
even if your PC's physics would differ slightly.
```bash
npm install
npx remotion studio src/index.ts                     # preview, pick composition "RaceV2"
npx remotion render src/index.ts RaceV2 out/race-v2.mp4 --gl=angle     # GPU
npx remotion render src/index.ts RaceV2 out/race-v2.mp4 --gl=swangle   # no GPU
```
Try other races: `node scripts/v2-tools.mjs search 150 1` then `node scripts/v2-tools.mjs bake <seed>`.

## Benchmark on your PC (please report back)
```bash
node scripts/verify-determinism.mjs 33   # compare the hash with the one in the R3 report
time npx remotion render src/index.ts BallRace out/race.mp4 --gl=angle
```

## Layout
- `scripts/sim-core.mjs` — world, presets (arcade/realistic), PRNG, scoring
- `scripts/bake.mjs`, `seed-search.mjs`, `verify-determinism.mjs`, `verify-browser.mjs`, `make-sfx.mjs`
- `src/` — Remotion composition (camera rig, track, balls, overlay, sounds)
- `public/` — bake + SFX (generated; `race.json` is git-ignored)
