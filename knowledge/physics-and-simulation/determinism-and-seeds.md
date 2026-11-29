---
title: Determinism, seeds and outcome selection
area: physics-and-simulation
last_verified: 2026-11-28
review_by: 2027-11-28
confidence: verified     # PoC measurements + Rapier docs
sources: [S031, S040, S057]
related_research: [2026-11-28-physics-remotion-production]
---

# Determinism, seeds and outcome selection

## Rules (all implemented in `sim/scripts/sim-core.mjs`)
- [FACT][S040] Rapier determinism requires deterministic inputs: same creation order of
  bodies/colliders; avoid platform-dependent math (`Math.sin`/`Math.cos`) in initial
  conditions. → Rotation constants are literals; kinematic rotation uses engine-integrated
  angular velocity.
- [FACT][S031] Never `Math.random()`; use a seeded PRNG (we use mulberry32, integer-only).
- Fixed timestep (1/120 s), fixed steps per recorded frame (4 at 30 fps).
- Round recorded values (4 decimals) before serialising.
- Verify: `npm run verify` (two runs, same seed → same SHA-256 + same Rapier snapshot MD5)
  and `node scripts/verify-browser.mjs` (Node vs Chromium).

## PoC results [S057]
- [FACT] Same seed → identical bake hash and snapshot hash across repeated runs; different
  seeds differ.
- [FACT] Same seed → identical bake in Node 22 and headless Chromium 158 (seeds 33 and 7).
- Not yet tested: a second physical machine (owner's PC).

## Seed search & drama score
- Score (PoC): lead changes (cap 12) + finish-margin bonus (≤2 frames +6, ≤6 +3, ≤15 +1)
  + late lead change in last third (+4) − 20 if any ball fails to finish.
- [FACT][S057] Cost ≈54–67 ms per 8-ball seed without recording → 1,000 seeds ≈1 min.
- [FACT][S057] 89% of seeds (arcade preset, 100 seeds) had all 8 balls finish → seed
  search doubles as a **stuck-ball filter**.
- [HYPOTHESIS] H003 (close finishes / late lead changes improve retention) — now testable:
  publish selected vs. median-score seeds and compare retention.

## Stalls and the anti-stall nudge (v3, 2026-11-29) [S057]
- [FACT][S057] On a long 5-section course with drag (linear damping 0.7), balls stalled
  dead-centre against round pegs and jammed in dense peg rows: only 50% of seeds finished
  with all 12 balls; thinner pegs (r 0.15) and gaps ≥ 2× ball diameter raised it to 72%.
- [FACT][S057] A deterministic anti-stall nudge (ball with < 5 cm progress in 1.5 s gets a
  small sideways impulse, direction from the seeded PRNG) → 100% of 80 seeds finished.
- [REC] Prefer seeds with **zero nudges** (seed search penalises them) so no visible push
  appears in published videos; fix geometry where nudges cluster.

## Fairness & honesty
- [FACT][S057] With a fixed start grid, back-row slots won **153 of 200** races (76%); one
  front slot won 2. Start position dominates outcomes.
- [REC] Assign balls to start slots by a seeded random draw shown on screen (or rotate slots
  per episode) so no ball/team has a built-in advantage — essential for recurring rosters
  (H001) and team/colour competitions.
- [REC] Selecting exciting seeds is curation, like choosing the best take. "Pick your
  winner" prompts are fine (the viewer doesn't know the result), but don't claim a curated
  race is live or unedited, and never attach prizes, bets or giveaways to outcomes we
  pre-selected. (Links to R1 authenticity rules.)

## Superseded
_None yet._
