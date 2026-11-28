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
