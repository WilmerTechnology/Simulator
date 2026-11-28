# Brief — R3: Physics, simulation & Remotion production tooling

**Research ID:** 2026-11-28-physics-remotion-production
**Requested:** 2026-11-28 ("R3 (physics and Remotion production): needed before the first video.")

## Topic
How to produce original, deterministic, visually satisfying 3D ball-race simulations in code
and render them with Remotion as vertical Shorts/Reels — physics principles, engine choice,
pipeline architecture, track/obstacle design, camera & visual style, sound design, seed
selection, and where to render.

## Owner's clarification answers (2026-11-28)
| Question | Answer |
|---|---|
| Depth | **Deep** |
| Proof-of-concept | **Yes — include a PoC** (short seeded race baked in code, rendered to MP4) |
| Rendering location | **Undecided — compare** local PC, cloud session, Remotion Lambda |
| Extra scope | **All four:** track & obstacle design · camera & visual style · sound design pipeline · seed selection & outcome control |

## Already known (KB check, 2026-11-28)
- `knowledge/physics-and-simulation/`, `track-and-obstacle-design/`: empty.
- `knowledge/production-guidelines/`: only `compliance-checklist.md` (R1) — relevant
  constraints: every video needs a visible "what's new" (not just a new seed); original or
  licensed audio; clearly animated content needs no synthetic disclosure.
- `knowledge/monetization/youtube.md` (R1): licensed music in a Short sends part of its
  Creator Pool revenue to music licensing → favours original sound design.
- `CLAUDE.md` §7 working assumptions (unverified): bake physics ahead of render, seeded
  determinism, 1080×1920, candidate libs three.js/@remotion/three + Rapier/cannon-es.
- Hypotheses touched: H003 (seed selection improves retention), H004 (Shorts + long-form
  hybrid → pipeline should also output 16:9/long-form).
