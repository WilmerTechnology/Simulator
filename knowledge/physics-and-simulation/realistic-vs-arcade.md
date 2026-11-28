---
title: Realistic vs arcade physics tuning
area: physics-and-simulation
last_verified: 2026-11-28
review_by: 2027-11-28
confidence: mixed        # PoC measurements; "satisfying" is hypothesis
sources: [S048, S057]
related_research: [2026-11-28-physics-remotion-production]
---

# Realistic vs arcade physics

## Presets used in the PoC (`sim/scripts/sim-core.mjs`)
| Parameter | Realistic | Arcade |
|---|---|---|
| Gravity | 9.81 m/s² | 1.6 × 9.81 |
| Ball restitution / friction | 0.30 / 0.60 | 0.55 / 0.35 |
| Peg restitution | 0.4 | 0.9 |
| Linear / angular damping | 0.05 / 0.40 | 0.02 / 0.15 |

## Measured (18° ramp, pegs, spinner, 8 balls, 100 seeds each) [FACT][S057]
| Metric | Realistic | Arcade |
|---|---|---|
| Races where all 8 balls finish | 46% | 89% |
| Median winning time | 7.43 s | 5.97 s |
| Mean lead changes | 2.74 | 3.37 |

## Guidance
- [INTERP] Realistic settings on a short-form track cause stalls and slow pace; arcade
  settings keep flow and create more lead changes.
- [REC] Default to **arcade**: stronger gravity, bouncier obstacles, lower damping — but keep
  ball-to-ball collisions and rolling believable (no floaty motion, no balls passing through
  each other), because credibility is what makes the race feel "real".
- [REC] Use **realistic** settings for "physics experiment" formats where the point is the
  real behaviour (e.g. mass/density comparisons), and say so on screen.
- [HYPOTHESIS] H007: arcade-tuned races retain viewers better than realistic-tuned races of
  the same track.

## Superseded
_None yet._
