---
title: Track elements — what they do to a race and how to build them
area: track-and-obstacle-design
last_verified: 2026-11-28
review_by: 2027-11-28
confidence: interpretation   # physics-derived design reasoning + PoC lessons; untested on audiences
sources: [S042, S048, S057, S058]
related_research: [2026-11-28-physics-remotion-production]
---

# Track elements

Build method in Rapier: fixed colliders — cuboids/cylinders with rotation for straight
parts (PoC), trimesh colliders for curved/extruded geometry, compound shapes for
multi-part pieces [S042][S058]. Keep the render mesh and collider generated from the same
parameters so they always match.

| Element | Race effect [INTERP] | Build notes | Risks |
|---|---|---|---|
| **Straight ramp** | Builds speed; pack spreads by friction/bounces | Tilted cuboid + side walls (PoC) | <~15° with real gravity → stalls [S057] |
| **Peg field (Plinko)** | Randomises order, many lead changes | Cylinders normal to surface; staggered rows | Gaps < 1.3× ball diameter or peg–wall pockets trap balls [S057] |
| **Spinner / rotating bar** | Sudden reversals, "unlucky" knock-backs | Kinematic body with angular velocity | Must be timed so it never blocks all balls |
| **Funnel** | Bunches the pack → contact chaos, then single-file | Trimesh cone/lofted walls | Jams if exit < ~1.5× diameter |
| **Banked curve / spiral** | Overtakes on the outside, centripetal drama | Trimesh with banking; outer wall | Balls launched over walls if banking too low at speed |
| **Jump / gap** | Airtime + risk; elimination opportunity | Ramp lip + landing ramp | Landing must be wider than spread of trajectories |
| **Loop** | Showpiece; speed check | Trimesh torus section; entry height ≥ ~2.7R (+margin) [S048 derived] | Slow balls fall off → design for it or catch net |
| **Split paths** | Gamble/strategy; different path lengths | Divider wedge | Unequal path times → document as intended |
| **Trap door / elimination hole** | Eliminations, survival formats | Kinematic plate moved away at a scripted frame, or sensor + removal | Make eliminations readable (slow-mo, marker) |
| **Run-out & finish** | Clear winner, photo finish | Flat zone after finish line; catch wall | **Tall walls/lid** — balls bounced out in PoC [S057] |

## Design checklist [REC]
- Every element has a purpose in the story (spread, chaos, comeback, elimination, finish).
- One "signature" element per video (supports the originality rule from R1).
- Run seed search: if >~20% of seeds leave a ball stuck, fix geometry rather than relying on
  seed selection.

## Superseded
_None yet._
