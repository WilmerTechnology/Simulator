---
title: Where to render — local PC vs cloud session vs Remotion Lambda
area: production-guidelines
last_verified: 2026-11-28
review_by: 2027-11-28
confidence: mixed        # PoC measured in cloud container only; Lambda figures from docs
sources: [S033, S036, S037, S038, S057]
related_research: [2026-11-28-physics-remotion-production]
---

# Render infrastructure

## WebGL backend (`--gl`)
- [FACT][S033] Remotion 4.x: `angle-egl` recommended on cloud machines with a GPU;
  `swangle` (software) on machines without a GPU ("might be slow"); `vulkan` may be needed
  for headless Linux with a native GPU. `npx remotion gpu` reports GPU support per backend.
  The docs say `angle` becomes the default in Remotion 5.0 (uses GPU if present, falls back to
  SwiftShader). Known issue: memory leaks with `angle` → split very long renders.

## Measured (PoC, 2026-11-28) [S057]
Machine: cloud session container, 4 vCPU Intel Xeon @ 2.30 GHz, 15 GB RAM, **no GPU**,
`--gl=swangle`, concurrency 4.

| Render | Frames | Wall time | Output |
|---|---|---|---|
| 8-ball race, 1080×1920, 30 fps, simple scene, 60 SFX | 421 (14.0 s) | **36 s** incl. bundling | 4.3 MB |
| Same, trimmed to 9.3 s | 279 | **34 s** incl. bundling | 3.8 MB |

[INTERP] ≈2.6× slower than real time including bundling, for a simple low-poly scene with no
shadows or post-processing. Heavier scenes (shadows, many meshes, post effects) will be slower;
a GPU should be faster — **measure on the owner's PC** before deciding.

## Options compared
| Option | Setup | Speed | Cost | Best for |
|---|---|---|---|---|
| Owner's PC | Node 18+ and `npm install` in `sim/`; GPU → try `--gl=angle` | Unknown until measured; GPU likely helps 3D | Electricity only | Daily production, previews in Remotion Studio |
| This cloud session | Already working (PoC) | Measured above | Included in session; container is ephemeral | Bakes, seed search, test renders, CI-style batch renders |
| Remotion Lambda (AWS) | AWS account, IAM setup, deploy function/site | Highly parallel (≤200 Lambdas per render; new accounts may be limited to ~10 concurrent) [S037] | Docs examples: ~$0.017 for a 1-min video, ~$0.10–0.11 for 10-min HD (AWS us-east-1, Remotion 4.0.381 era) [FACT][S036] — plus Remotion licence terms | Long-form (H004) or big batches when local is too slow |

## Recommendation [REC]
1. Start with **local PC + this cloud session**: bake/seed-search anywhere (deterministic,
   cheap), render finals where it is fastest.
2. Owner runs the benchmark: `cd sim && npm install && node scripts/bake.mjs 33 && npx remotion render src/index.ts BallRace out/race.mp4 --gl=angle`
   (fallback `--gl=swangle`) and reports wall time + GPU model.
3. Consider Lambda only when long-form or volume makes local rendering a bottleneck.

## Superseded
_None yet._
