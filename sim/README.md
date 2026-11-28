# sim/ — Remotion simulation engine

Planned for after research R3 (physics, simulation & Remotion production tooling).

Working design (see `CLAUDE.md` § 7, to be verified in R3):
- Simulate ahead of rendering with a fixed timestep and seeded RNG ("bake" per-frame state).
- Remotion frames read baked state, so rendering is deterministic and parallel-safe.
- Specs come from `projects/production/V####/simulation-prompt.md`.
