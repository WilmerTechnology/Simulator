---
title: Remotion production pipeline (bake → render)
area: production-guidelines
last_verified: 2026-11-28
review_by: 2027-11-28
confidence: verified      # official docs (excerpts) + our PoC measurements
sources: [S030, S031, S032, S034, S035, S038, S039, S057, S059]
related_research: [2026-11-28-physics-remotion-production]
---

# Remotion production pipeline

## Why we bake physics first
- [FACT][S031] Remotion renders in multiple browser tabs in parallel; tabs share no state and
  frames must not depend on render order. Randomness must use `random(seed)`, never
  `Math.random()`.
- [FACT][S030] In `<ThreeCanvas>` animations must be driven declaratively by
  `useCurrentFrame()` — not React Three Fiber's `useFrame()`; during rendering `frameloop`
  is forced to `'never'`.
- [INTERP] A physics engine stepped during rendering would therefore produce a different
  race per tab. → **Simulate the whole race first, store per-frame state ("bake"), render
  from the bake.** Confirmed working in our PoC [S057].

## Pipeline (as built in `sim/`)
1. `scripts/sim-core.mjs` — builds the world (fixed order), simulates with fixed timestep
   (120 Hz physics, 30 fps recorded = 4 steps/frame), records per ball per frame
   position + quaternion (rounded to 4 decimals), kinematic obstacle rotations, contact
   events, finish order, leader per frame.
2. `scripts/seed-search.mjs` — scores many seeds without recording (≈54 ms/seed for an
   8-ball race, PoC) [S057].
3. `scripts/bake.mjs <seed>` — writes `public/race.json` (≈0.2–0.3 MB for 8 balls × 14 s).
4. `src/Root.tsx` — `calculateMetadata` fetches the bake, sets duration from it and passes
   it as props [FACT][S034]. Props must be JSON-serialisable; the hard limit is 256 MB but
   errors can occur earlier — for big bakes, pass slim props and load the file inside the
   component with `delayRender` [FACT][S035].
5. `src/BallRace.tsx` — every visual is a pure function of `frame` (camera smoothing is a
   windowed average over past frames, never stored state).
6. `npx remotion render` → H.264 MP4 with AAC audio.

## Render settings (default for Shorts/Reels)
- 1080×1920, 30 fps, H.264, CRF 18 (Remotion default) [FACT][S038]; jpeg frames.
- `--concurrency` defaults to half the CPU threads; can be raised to all threads [FACT][S038].
- YouTube recommends MP4, H.264 High Profile, AAC-LC 48 kHz, ~8 Mbps for 1080p at 24–30 fps
  [FACT][S053]. PoC output: H.264 1080×1920 30 fps, AAC 48 kHz stereo, ≈2.4–3.3 Mbps [S057].
- Facebook Reels publishing spec: 9:16, 1080×1920 recommended, 24–60 fps [FACT][S050].

## Audio components
- [FACT][S039] Newer Remotion versions ship `<Audio>` in `@remotion/media`; `remotion` still
  exports `Audio`/`Html5Audio` (seen in installed 4.0.547 typings [S059]). Prefer numeric
  volume computed from `useCurrentFrame()` over volume callbacks.
- [INTERP] Each sound effect = `<Sequence from={eventFrame}>` + `<Audio>`; PoC used 60 SFX
  triggers + 1 finish sting without render problems.

## Versions used (2026-11-28)
remotion / @remotion/cli / @remotion/three 4.0.547, three 0.187.0, @react-three/fiber 9.8.2,
react 19.2.0, @dimforge/rapier3d-compat 0.21.0 [S059]. Pin exact versions; all `@remotion/*`
packages must share one version.

## Licence
- [FACT][S032] Remotion is free for individuals, for-profit organisations with up to 3
  employees, and qualifying non-profits; larger companies need a paid licence (Creators
  seat $25/month, per current pricing page). Collaborations count combined headcount.
  → The owner (individual creator) qualifies for the free licence; re-check if a team grows
  beyond 3 people. (Excerpt-level — re-read the licence page before scaling.)

## Gotchas found in the PoC [S057]
- Remotion needs a `tsconfig.json` in the project root.
- In containers without Remotion's own browser download, pass
  `--browser-executable=<chrome-headless-shell path>`.
- Never let the camera follow finished balls — they leave the track.

## Superseded
_None yet._
