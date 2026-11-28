---
id: 2026-11-28-physics-remotion-production
title: "R3 — Physics, simulation & Remotion production tooling (incl. proof-of-concept)"
status: integrated
version: 1
created_on: 2026-11-28
approved_on: 2026-11-28
approval_quote: "Approve — start R3"
started_on: 2026-11-28
completed_on: 2026-11-28
depth: deep
platforms: [youtube, facebook]
report: output/research-reports/2026-11-28-physics-remotion-production.md
---

# Research plan: R3 — Physics, simulation & Remotion production tooling

## 1. Research objectives
1. Decide and validate the **production architecture**: how physics is simulated, stored
   and rendered by Remotion so every race is deterministic, reproducible and renders
   correctly with parallel/out-of-order frame rendering.
2. **Choose a physics engine** (and rendering stack) with evidence, against criteria that
   matter for ball races: determinism, stability with many balls, tunneling prevention,
   rolling friction, complex track colliders, moving obstacles, performance, maintenance.
3. Build a **practical physics knowledge base**: each principle (gravity, momentum,
   friction, restitution, collisions, centripetal motion, loops, mass/density…) explained
   with how it looks on screen, which engine parameters control it, and realistic vs.
   arcade settings.
4. Create design references for **tracks & obstacles**, **camera & visual style** (9:16,
   phone readability, platform UI safe zones) and **sound design** driven by physics events.
5. Define a **seed selection** method (scoring races for drama, e.g. lead changes, close
   finishes) and its fairness/transparency limits — the test bed for H003.
6. **Compare render locations** (owner's PC, cloud session, Remotion Lambda) on speed,
   cost, setup and reliability.
7. **Prove it**: a proof-of-concept that bakes a short seeded race and renders it to MP4.

## 2. Research scope
**In scope**
- Remotion: rendering model & determinism rules, `@remotion/three`, data loading
  (`calculateMetadata`, static files), compositions/fps/resolution, audio & sequencing, CLI
  render options (codec, quality, concurrency, OpenGL backend for WebGL in headless Chrome),
  Remotion Lambda, **Remotion licensing terms** for an individual creator.
- Physics engines (JS/WASM): Rapier, cannon-es, Jolt (WASM), Ammo.js, plus "custom minimal
  engine" option. three.js for rendering.
- Physics principles listed in the project brief (gravity → randomness/consistency).
- Determinism: fixed timestep, seeded PRNG, floating-point/WASM determinism, bake format and
  size, verification (hashing two bakes).
- Seed search: scoring metrics, compute cost, fairness and audience-trust considerations
  (no misleading claims about randomness — links to R1 originality/authenticity).
- Tracks & obstacles: geometry patterns, building colliders in code (splines, trimeshes,
  compound shapes), moving/kinematic parts, traps, their effect on race drama.
- Camera & visual style: leader-follow cameras, smoothing, shot variety, 9:16 composition,
  Shorts/Reels UI overlay safe zones, lighting/materials, colour identity per ball,
  readability at phone size, performance cost of effects.
- Sound design: deriving collision/roll events from the simulation, SFX triggering and
  variation, CC0/licensed sample sources, original music options, loudness/levels.
- Render infrastructure comparison (local PC / this cloud container / Remotion Lambda);
  CPU vs GPU for WebGL rendering; 16:9 long-form outputs (H004) as a requirement.
- **Proof-of-concept** in `sim/` (see §7).

**Out of scope**
- Content formats, hooks, pacing strategy → R4 (only technical support for them here).
- Competitors → R2. Monetization → done in R1.
- Blender/Unity/other DCC tools (owner chose Remotion) — mentioned only if a component
  (e.g. asset modelling) clearly needs it.
- Final brand look (M5) — R3 delivers options and constraints, not the brand decision.

**Existing knowledge reused:** R1 compliance checklist, music/revenue finding, synthetic
disclosure finding.

## 3. Key research questions
**Pipeline (Remotion)**
1. How does Remotion render frames (parallelism, order, per-frame isolation), and what
   exactly must be deterministic? Is baking physics before render required, and what is
   the recommended way to load large precomputed data?
2. How well does `@remotion/three` render three.js scenes in headless rendering — which
   OpenGL/WebGL backend settings are needed (CPU-only vs GPU), and what are known pitfalls?
3. What fps, codec and quality settings fit Shorts/Reels (and 16:9 long-form) output?
4. What does the Remotion license require for an individual creator monetizing videos?

**Physics engine**
5. Which engine best meets: deterministic replay, CCD/anti-tunneling, rolling friction /
   angular damping, trimesh/convex track colliders, kinematic moving obstacles, 10–100+ balls
   at real-time-or-better bake speed in Node, active maintenance, TypeScript support?
6. Is cross-machine determinism achievable (e.g. bake on PC, re-bake in cloud = identical)?
   If not, what does that imply (always render from the stored bake)?

**Physics → visuals**
7. For each principle (gravity, acceleration, velocity, momentum, inertia, friction, rolling
   resistance, collisions, restitution, mass/density, centripetal force, slopes/ramps/loops,
   momentum conservation, ball-to-ball interactions, moving platforms, randomness), what is
   the visible effect, which parameters control it, and what values read as "satisfying"?
8. Where should we deliberately exaggerate (arcade physics) and where must we stay realistic
   for credibility? What are typical scale/timestep choices that avoid instability?

**Seeds & outcomes**
9. How to score a baked race (lead changes, finish margin, position spread, elimination
   timing, "near misses") and search N seeds efficiently?
10. What are the honest-presentation limits of selecting seeds (e.g. not claiming a live/
    random result when it was curated)?

**Tracks, camera, sound**
11. What track elements and obstacles produce overtakes, chaos and comebacks, and how are
    they built as colliders in code?
12. What camera behaviours keep the leader and the action readable in 9:16, and which screen
    areas are covered by Shorts/Reels UI?
13. How do we derive sound events from the simulation (contact impulses) and build an
    original, varied, well-levelled soundtrack without licensing issues?

**Infrastructure**
14. How do local PC, this cloud container and Remotion Lambda compare for a ~30–60 s 1080×1920
    3D render and a 5–10 min 16:9 render (setup, speed, cost, limits)?

## 4. Topics and subtopics
| Topic | Subtopics | Priority |
|---|---|---|
| Remotion pipeline | render model, determinism, data loading, @remotion/three, CLI/GL options, audio, Lambda, licence | High |
| Physics engine selection | Rapier, cannon-es, Jolt, Ammo.js, custom; criteria matrix; determinism | High |
| Determinism & baking | fixed step, seeded PRNG, bake format, hashing, cross-machine | High |
| Physics principles → visuals | 15 principles × effect/parameters/realistic vs arcade | High |
| Track & obstacle design | element catalogue, collider construction, drama effects | High |
| Camera & visual style | follow cams, shot grammar, 9:16 safe zones, lighting/materials, readability | Medium |
| Sound design | event extraction, SFX variation, sources/licences, music, levels | Medium |
| Seed selection | scoring metrics, search cost, fairness | Medium |
| Render infrastructure | local vs cloud vs Lambda; GPU/CPU; long-form | Medium |
| Proof-of-concept | build, bake, render, measure | High |

## 5. Research methods and sources
- **Official documentation:** remotion.dev (docs, @remotion/three, rendering, Lambda,
  licence), Rapier docs (rapier.rs), cannon-es / Jolt / Ammo.js project docs, three.js
  docs, Chrome/ANGLE notes where Remotion refers to them; YouTube/Meta help for Shorts/Reels
  specs and UI safe zones where published.
- **Package documentation in place:** READMEs, type definitions and changelogs of installed
  npm packages (installed for the PoC) — primary evidence of current APIs and versions.
- **Physics:** university/open textbook material (e.g. OpenStax physics) for principles;
  engine docs for parameters.
- **Technical community:** GitHub issues/discussions of the engines and Remotion for known
  pitfalls (determinism, WebGL in headless) — labelled as community sources.
- **Experiment:** the PoC itself (measured bake time, render time, file size, determinism
  hash) — reported as our own measurements with machine specs.
- **Access note:** in this session, full-page downloads were blocked earlier; R1 relied on
  domain-restricted search excerpts. For R3 I'll use those plus installed package docs and
  the PoC. If an important site is blocked by the network policy (e.g. threejs.org,
  github.com, openstax.org), I'll propose adding it — you approve that on a card.
- Cross-check: engine claims (determinism, CCD) against official docs + at least one
  independent source or our own PoC test.

## 6. Expected findings (hypotheses, not conclusions)
- Remotion requires frame-pure rendering; baking physics ahead of time will be the
  recommended pattern.
- Rapier will likely score best (WASM, deterministic mode, CCD, active maintenance);
  cannon-es simpler but less robust. To be tested.
- WebGL rendering in a CPU-only container works but is slow; a local GPU or Lambda changes
  economics. Exact numbers come only from measurement.
- Arcade tuning (higher restitution on bumpers, lower friction, stronger gravity for pace)
  will read better than strict realism for short-form; realism matters for credibility of
  collisions and rolling.
- Seed search scored on lead changes + finish margin is cheap compared with rendering.

## 7. Deliverables
1. `output/research-reports/2026-11-28-physics-remotion-production.md` — 14-section report.
2. **Proof-of-concept** in `sim/` (on the research branch):
   - ~10 s race, ~6–10 balls, simple track with a ramp + one obstacle, seeded.
   - Node bake script → baked JSON (positions/rotations per frame + contact events).
   - Remotion composition (1080×1920) that renders from the bake with `@remotion/three`.
   - Determinism check (bake twice → identical hash), a small seed search (score N seeds).
   - Measurements: bake time, render time, output size, machine spec — in the report.
   - Rendered MP4 shared with you (not committed if large).
3. Knowledge base (via `/kb-update`):
   - `physics-and-simulation/physics-principles.md` (principle → visual → parameters)
   - `physics-and-simulation/realistic-vs-arcade.md`
   - `physics-and-simulation/engine-selection.md`
   - `physics-and-simulation/determinism-and-seeds.md`
   - `track-and-obstacle-design/track-elements.md`, `obstacles-and-traps.md`
   - `production-guidelines/remotion-pipeline.md`, `camera-and-visual-style.md`,
     `sound-design.md`, `render-infrastructure.md`
   - sources, INDEX, CHANGELOG, hypotheses (H003 method, new ones if any).
4. Update `CLAUDE.md` §7 from "working assumptions" to verified decisions (with sources).
5. Proposed (not auto-applied) updates to `templates/simulation-prompt.md` and
   `templates/production-checklist.md` to match the verified pipeline.

## 8. How findings feed future production
- `sim/` becomes the production engine; `/create-content` simulation specs map directly to
  its parameters.
- Physics and track references let concepts promise only what the engine can deliver.
- Seed scoring turns H003 into a measurable experiment.
- Render-location decision sets cost and throughput → upload cadence planning (R4).
- Sound pipeline supports the original-audio advantage found in R1.

## Risks and limitations
- PoC is rendered in this cloud container (CPU-only); speed numbers won't represent a GPU
  PC — the report will say so, and give you a short script to measure on your PC.
- Headless WebGL may need specific flags; if rendering fails in this container, that is
  itself a finding and I'll document the workaround or blocker.
- Remotion licence terms must be confirmed from the official page; if only excerpts are
  available, the report will say so.
- Physics "satisfying" values are partly subjective — marked [INTERP]/[HYPOTHESIS] and later
  tested with performance data.

## Revision log
| Version | Date | Change | Requested by |
|---|---|---|---|
| 1 | 2026-11-28 | Initial plan | — |
