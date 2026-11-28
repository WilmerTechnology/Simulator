---
title: Obstacles, traps and moving platforms
area: track-and-obstacle-design
last_verified: 2026-11-28
review_by: 2027-11-28
confidence: interpretation
sources: [S042, S043, S057]
related_research: [2026-11-28-physics-remotion-production]
---

# Obstacles, traps and moving platforms

| Obstacle | Mechanic (Rapier) | Drama it creates [INTERP] | Tuning notes |
|---|---|---|---|
| Bumper (high restitution post) | Fixed collider, restitution 0.8–0.9 with `Max` combine rule [S043] | Pinball bounces, big direction changes | Too many → chaos with no story |
| Rotating bar (spinner) | `kinematicVelocityBased` + constant `setAngvel` [S042] | Knock-backs, comebacks | Speed 1.5–3 rad/s read well in PoC [S057] |
| Sweeper arm | Kinematic, oscillating angular velocity (set per step from a precomputed table) | Eliminations off the edge | Precompute the motion table deterministically (no live `Math.sin`) |
| Moving platform / elevator | Kinematic position-based (`kinematicPositionBased`) | Timing gates, waiting tension | Animate from integer frame counters |
| Gates / doors | Kinematic plate that slides open at frame N | Staggered starts, suspense | Open time is a story beat in the script |
| Trap door | Kinematic plate removed/moved; or sensor collider marks elimination | Elimination / survival formats | Show eliminated ball clearly (marker, sound) |
| Speed booster | Sensor + impulse (`applyImpulse`) when ball enters | Arcade comebacks | Disclose arcade elements visually (glow) |
| Sticky / slow zone | Higher friction or damping region (sensor-triggered damping change) | Leader slowed, pack catches up | Keep deterministic (apply at step boundaries) |
| Narrow bridge | Thin cuboid without walls | Falls / eliminations | Pair with catch net to avoid empty frames |

[REC] All moving obstacles must be driven by values derived from the step counter (or
engine-integrated velocity) so bakes stay deterministic.

## Superseded
_None yet._
