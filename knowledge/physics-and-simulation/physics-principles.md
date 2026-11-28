---
title: Physics principles → what viewers see → engine parameters
area: physics-and-simulation
last_verified: 2026-11-28
review_by: 2027-11-28
confidence: mixed        # textbook physics + engine docs + PoC; visual-appeal notes are interpretation
sources: [S042, S043, S048, S049, S057, S058]
related_research: [2026-11-28-physics-remotion-production]
---

# Physics principles for ball-race simulations

Rapier names in `code`. "Arcade" = deliberately exaggerated values (see
`realistic-vs-arcade.md`).

| Principle | On screen | Controls (Rapier) | Notes |
|---|---|---|---|
| **Gravity & acceleration** | Pace of the whole race | `World({x,0,-g,z})` | [FACT][S048] A solid sphere rolling without slipping down an incline accelerates at a = (5/7)·g·sinθ (from a = g sinθ / (1 + I/mr²), I = 2/5 mr²). At 18° that is ≈2.2 m/s² at real g — slow on camera. [REC] Arcade: g × 1.6 [S057]. |
| **Velocity & momentum** | Who keeps speed through obstacles; heavy balls bulldoze | mass via `setDensity`, radius | Momentum p = m·v; heavier balls deflect less in ball-to-ball hits. |
| **Inertia (rotational)** | Visible spinning; need a marker (band/stripe) to see it | sphere inertia automatic | [INTERP] Without a texture/band, rotation is invisible → add a band or pattern [S057]. |
| **Friction (sliding)** | Grip on slopes; sliding vs rolling | `setFriction`, combine rule | [FACT][S043] Default combine = average; precedence Max > Multiply > Min > Average. |
| **Rolling resistance** | Balls slowly losing speed on flats | No dedicated API in 0.21 → `setAngularDamping` (+ small `setLinearDamping`) as proxy | [FACT][S058] no rolling-friction setter in typings; [FACT][S049] physically, rolling resistance comes from deformation/dissipation at the contact, modelled as a resisting torque. |
| **Collision detection** | Clean bounces, no ghosting through walls | `setCcdEnabled(true)`, `setSoftCcdPrediction` | [FACT][S042] CCD prevents tunneling of fast bodies; two CCD bodies can still tunnel each other. |
| **Restitution (elasticity)** | Bounciness — pinball feel vs. dead thuds | `setRestitution`, combine rule | Higher on pegs/bumpers (0.8–0.9 arcade), lower on floor (≈0.2) keeps balls on track. |
| **Mass & density** | Size/weight classes ("heavyweight" balls) | `setDensity`, radius | Same density + bigger radius → more mass and more inertia. |
| **Centripetal force / circular motion** | Banked turns, spirals, funnels, loops | track geometry | Required centripetal force F = m·v²/r: tight turns need banking or walls; ball climbs the outer wall at speed. |
| **Slopes, ramps, loops** | Speed build-up, jumps, loop drama | geometry | [INTERP/derived] Minimum release height for a rolling solid sphere to complete a loop of radius R ≈ 2.7 R (energy incl. rotation; ball radius ≪ R). Build loops with margin and walls. |
| **Momentum conservation** | Newton's-cradle style transfers, chain hits | restitution, mass | Equal-mass head-on elastic hit → velocities swap; looks great in slow motion. |
| **Ball-to-ball interaction** | Pack racing, shoving, blocking | ball restitution/friction | Ball-to-ball "clack" events are distinct sound cues (PoC: `pair` flag). |
| **Obstacles / moving platforms** | Chaos and comebacks | `kinematicVelocityBased` + `setAngvel`/`setLinvel` | [FACT][S042] Kinematic bodies push dynamic bodies but aren't pushed back. |
| **Randomness & consistency** | Unpredictable yet reproducible races | seeded PRNG for start jitter/slot draw | See `determinism-and-seeds.md`. |

## Scale & stability [S057]
- Work in metres with ball radius ≈0.4 m; 120 Hz physics, 4 steps per 30 fps frame.
- Gaps between obstacles ≥1.3× ball diameter; no pockets between obstacles and walls
  (PoC v1 trapped balls where a peg sat 0.53 m from a wall).
- Shallow slopes (10°) let balls stall against round pegs; 18° + arcade gravity flowed.

## Superseded
_None yet._
