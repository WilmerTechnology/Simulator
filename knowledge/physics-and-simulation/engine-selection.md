---
title: Physics engine selection
area: physics-and-simulation
last_verified: 2026-11-28
review_by: 2027-11-28
confidence: mixed        # official docs (excerpts) + PoC tests + registry metadata
sources: [S040, S041, S042, S043, S044, S045, S046, S047, S057, S058, S059]
related_research: [2026-11-28-physics-remotion-production]
---

# Physics engine selection

**Decision [REC]: Rapier (`@dimforge/rapier3d-compat`, WASM) is the production engine.**

## Comparison
| Criterion | Rapier 0.21 | cannon-es 0.20 | Jolt (jolt-physics 1.1) | Ammo.js |
|---|---|---|---|---|
| Determinism | [FACT][S040] WASM build documented as cross-platform deterministic; verify via `takeSnapshot()` hash. PoC: identical across repeated runs and Node vs Chromium [S057] | Not documented as deterministic (not tested) | [FACT][S045] deterministic on same binary; cross-platform needs `CROSS_PLATFORM_DETERMINISTIC` build flag; prebuilt JS packages may not set it [S046] | Not evaluated |
| Tunneling prevention | [FACT][S042] CCD per body; plus soft-CCD prediction [S058]; two CCD bodies can still tunnel each other | Not evaluated | Not evaluated | Not evaluated |
| Rolling resistance | [FACT][S058] no dedicated rolling-friction API in 0.21 typings → use angular damping as proxy [INTERP] | — | — | — |
| Kinematic obstacles | [FACT][S042] velocity- and position-based kinematic bodies | yes | yes | yes |
| Material combine rules | [FACT][S043] average (default), min, multiply, max; precedence Max > Multiply > Min > Average | — | — | — |
| Maintenance | npm release 2026-09-25 [S059] | last npm publish 2022-08-12 [S059]; "inactive" per Snyk [S047] | npm release 2026-11-21 [S059] | not evaluated |
| Performance (PoC) | 8 balls ≈1000× real time; 100 balls ≈51×; 250 balls ≈19× (10 s, 120 Hz, single core) [S057] | — | — | — |

- ⚠️ Community signal [S044]: the Godot Rapier integration reported that the
  `enhanced-determinism` feature did not guarantee cross-platform determinism in 3D (their
  build). → Treat cross-**machine** determinism as *unverified* until tested on the owner's PC
  (`node scripts/verify-determinism.mjs` + compare hash with the cloud).
- [REC] Regardless of determinism, **the stored bake is the source of truth**: render from
  the bake file, never re-simulate on another machine and assume equality.

## Superseded
_None yet._
