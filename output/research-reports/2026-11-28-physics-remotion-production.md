---
id: 2026-11-28-physics-remotion-production
title: "R3 — Physics, simulation & Remotion production tooling (with proof-of-concept)"
date: 2026-11-28
plan: projects/research/2026-11-28-physics-remotion-production/plan.md
depth: deep
status: final
---

# R3 — Physics, simulation & Remotion production tooling

> **Claim tags:** **[FACT][S###]** sourced · **[INTERP]** analysis · **[REC]** recommendation ·
> **[HYPOTHESIS]** untested. Official documentation was read as **domain-restricted search
> excerpts** (full-page downloads were blocked in this session, as in R1); **S057** is our
> own proof-of-concept (PoC) measurement and **S058/S059** are the installed package
> typings and npm registry metadata, read directly.

---

## 1. Executive summary

1. **The pipeline works end to end.** A seeded 8-ball race is simulated with Rapier,
   saved to a 0.2 MB file ("bake"), and rendered by Remotion to a 1080×1920 H.264 MP4 with
   physics-driven sound. In this CPU-only cloud container (4 cores, no GPU) the 9.3 s video
   rendered in **34 s** [S057].
2. **Baking is required, not optional.** Remotion renders frames in parallel tabs with no
   shared state and in no guaranteed order; Three.js scenes must be driven by
   `useCurrentFrame()` [FACT][S030][S031]. Our renderer is a pure function of the frame.
3. **Rapier is the engine.** WASM build documented as cross-platform deterministic [S040],
   CCD [S042], kinematic obstacles, actively released (2026-09) [S059]; cannon-es has had no
   npm release since 2022 [S059]. Jolt needs a special build flag for cross-platform
   determinism [S045][S046].
4. **Determinism verified** — same seed → identical hashes across runs and between Node 22
   and headless Chromium 158 [S057]. Cross-*machine* (owner's PC) still to be tested; the
   stored bake is always the source of truth.
5. **Arcade tuning beats realism for short-form:** all 8 balls finished in 89% of arcade
   races vs 46% realistic; median winning time 6.0 s vs 7.4 s; more lead changes [S057].
6. **Start position dominates outcomes:** back-row slots won 76% of 200 races [S057] →
   seeded, on-screen start-slot draws are needed for fair recurring rosters/teams.
7. **Seed search is cheap** (≈54–67 ms/seed) and doubles as a quality filter (stuck balls,
   dull races); it makes H003 testable [S057].
8. **Track design lessons:** shallow slopes stall balls against round pegs; gaps must be
   ≥1.3× ball diameter; no obstacle–wall pockets; walls must be tall at high-energy spots
   [S057].
9. **Camera lessons:** never follow finished balls; switch to a wide finish cam; cut ~2.5 s
   after the podium (removed 8 s of dead time) [S057].
10. **Remotion is free for an individual creator** (≤3-employee rule) [S032].

---

## 2. Research objectives
See plan §1: validate pipeline; choose engine; physics knowledge; tracks/camera/sound;
seed selection; render-location comparison; build a PoC.

## 3. Methodology
- **Sources:** 30 new sources (S030–S059): Remotion docs (10), Rapier/Dimforge docs (4),
  Jolt/PlayCanvas/Snyk/Godot-Rapier (4), physics references (2: OpenStax, arXiv),
  platform specs (6: Meta, Google, YouTube), loudness (1 industry), plus our PoC (S057),
  installed typings (S058) and npm metadata (S059). Official docs: excerpt level.
- **Experiment (PoC):** `sim/` on branch `research/2026-11-28-physics-remotion-production`.
  Machine: cloud container, 4 vCPU Intel Xeon @ 2.30 GHz, 15 GB RAM, no GPU, Node 22.23,
  Chromium headless shell 158, `--gl=swangle`.
- **Tests run:** determinism (repeat, cross-runtime), 200-seed slot-bias study, 100-seed
  preset comparison, ball-count scaling (8–250), full renders (3 iterations), loudness.

## 4. Niche overview
Not in scope (→ R2).

## 5. Technical and physics analysis

### 5.1 Remotion rendering model
- [FACT][S031] Parallel tabs, no shared state, no frame order; randomness only via seeded
  `random()`.
- [FACT][S030] `<ThreeCanvas>`: use `useCurrentFrame()`, not `useFrame()`; `frameloop`
  forced to `'never'` during render.
- [FACT][S034][S035] Load the bake via `calculateMetadata` (JSON-serialisable; returns
  duration + props); props limit 256 MB but may fail earlier — for large bakes pass slim
  props and fetch the file inside the component with `delayRender`.
- [FACT][S038] Default codec H.264, CRF 18, concurrency = half of CPU threads.
- [FACT][S033] `--gl`: `angle-egl` for cloud GPUs, `swangle` without GPU, `vulkan` may be
  needed on headless Linux GPU; Remotion 5.0 moves to `angle` default with SwiftShader
  fallback; memory leaks with `angle` on long renders → split.

### 5.2 Engine choice
See `knowledge/physics-and-simulation/engine-selection.md`. Rapier chosen. Notable caveat:
a community report that Rapier's `enhanced-determinism` did not guarantee 3D cross-platform
determinism in the Godot integration [S044] → test on the owner's PC.

### 5.3 Determinism (PoC) [S057]
| Test | Result |
|---|---|
| Same seed, two fresh worlds (seed 42, 33, 7) | Identical bake SHA-256 and Rapier snapshot MD5 |
| Different seed | Different hash |
| Node 22 vs headless Chromium 158 (seeds 33, 7) | Identical bake SHA-256 |
| Reference hash, seed 33 (arcade) | `646d57b0f7cf6396…` (bake), `43f5917b…` (snapshot) |

Techniques: fixed 120 Hz step, 4 steps/frame, mulberry32 PRNG, literal rotation constants (no
`Math.sin/cos` at setup) [S040], engine-integrated kinematic rotation, fixed creation order,
4-decimal rounding.

### 5.4 Physics principles → visuals
Full table in `knowledge/physics-and-simulation/physics-principles.md`. Key numbers:
- [FACT][S048] Rolling solid sphere on incline: a = (5/7) g sinθ → 2.2 m/s² at 18° (slow on
  camera) → arcade gravity ×1.6.
- [FACT][S058] Rapier 0.21 has no rolling-friction setter → angular damping proxy.
- [INTERP, derived] Loop entry height for a rolling sphere ≈ 2.7 R minimum.

### 5.5 Realistic vs arcade (100 seeds each) [FACT][S057]
| Metric | Realistic | Arcade |
|---|---|---|
| All 8 finish | 46% | 89% |
| Median winning time | 7.43 s | 5.97 s |
| Mean lead changes | 2.74 | 3.37 |

### 5.6 Scaling [FACT][S057]
| Balls | Bake time for 10 simulated s (120 Hz) | × real time |
|---|---|---|
| 8 | 9 ms | 1081× |
| 32 | 30 ms | 333× |
| 100 | 196 ms | 51× |
| 250 | 525 ms | 19× |
(Simple box with walls; balls settle and may sleep — busy tracks cost more. Rendering, not
physics, will be the bottleneck for big races.)

### 5.7 PoC iterations [S057]
| Iteration | Change | Result |
|---|---|---|
| v1 track | 10° ramp, pegs 1.8 apart, peg 0.53 m from wall | 4/8 finished; balls stalled on pegs and trapped in peg–wall pockets |
| v2 track | 18°, pegs ≥1.3× diameter gaps, no pockets | still some stalls (realistic g) |
| v3 track | + arcade gravity ×1.6, ball r = 0.4 | 88.5% of seeds all-finish; median race ≈6 s |
| v1 render | chase cam on top-3 incl. finished balls; 14 s | camera ended on empty floor/sky; 8 s dead time; dark winner text unreadable |
| v2 render | unfinished-only chase + finish cam; cut at podium + 2.5 s | finish too close/low |
| v3 render | wider, higher finish cam; white winner text | readable photo finish (Ink beats Mint by 2 frames) |

Final PoC: seed 33, 9.28 s, 279 frames, 3.8 MB, H.264 1080×1920 30 fps + AAC 48 kHz stereo,
render 34 s wall time; audio −20.3 LUFS integrated, −1.5 dBFS peak.
Known remaining issue: a ball bounced over the side wall after the finish → taller walls/lid.

## 6. Content format analysis
Not in scope (→ R4). Technical enablers delivered: seed scoring (close finishes, lead
changes), elimination mechanics catalogue (trap doors, sweepers), roster fairness (slot
draw).

## 7. Competitor analysis
Not in scope (→ R2).

## 8. Audience and engagement insights
Not in scope. Hypotheses created for testing: H006 (on-screen slot draw → prediction
comments), H007 (arcade vs realistic retention); H003 now has a concrete scoring method.

## 9. Platform-specific strategies (technical)
### 9.1 YouTube Shorts
- [FACT][S053] Upload: MP4, H.264 High, AAC-LC 48 kHz; ~8 Mbps for 1080p at 24–30 fps.
- [FACT][S052] Google publishes vertical safe-zone overlays; device UI varies.
### 9.2 Facebook Reels
- [FACT][S050] 9:16, 1080×1920 recommended, 24–60 fps.
- [FACT][S051] Meta Reels **ads** safe zone: ~14% top, ~35% bottom, ~6% sides free of text
  (used as our conservative default for organic Reels).
- [REC] One master render works for both; adapt only packaging (R1, `/adapt-platform`).

## 10. Monetization opportunities
- [INTERP] Original synthesized SFX keep Shorts revenue out of the music-licensing split
  (R1 finding [S007]); Audio Library music is usable with attribution rules [S054][S055].
- [INTERP] Rendering cost is near zero locally/cloud; Lambda costs cents per video [S036] —
  production cost is dominated by creative time, not compute.

## 11. Risks and policy considerations
| Risk | Level | Mitigation |
|---|---|---|
| Inauthentic/repetitive content (R1) — easy to mass-produce re-seeded races | High | Signature element per video; seeds are not novelty; compliance checklist |
| Cross-machine non-determinism | Medium | Render from stored bake; verify hash on owner PC |
| Start-slot bias → unfair, predictable rosters | High for series | Seeded on-screen slot draw / rotation |
| Curated outcomes presented as live/random | Medium (trust) | Never claim live/unedited; no prizes on pre-selected outcomes |
| Remotion licence change / team growth | Low | Free ≤3 people; re-check pricing page if team grows [S032] |
| Headless WebGL quirks (`angle` memory leaks) | Low | Split long renders [S033] |
| Balls leaving the track | Medium | Tall walls/lids; seed filter |

## 12. Recommendations
| # | Recommendation | Basis | Priority |
|---|---|---|---|
| 1 | Adopt **bake → render** with Rapier + `@remotion/three` as the production pipeline | S030, S031, S057 | High |
| 2 | Default to **arcade preset**; realistic only for experiment formats | S057 | High |
| 3 | **Seed search on every video**: reject stuck balls, prefer close finishes/late lead changes (H003) | S057 | High |
| 4 | **Seeded on-screen start-slot draw** for all roster/team races | S057 | High |
| 5 | Track rules: ≥15–18° main slopes, gaps ≥1.3× diameter, no pockets, tall walls/lids | S057 | High |
| 6 | Camera: unfinished-leader chase cam → wide finish cam → cut 2.5 s after podium | S057 | High |
| 7 | Original synthesized SFX + Audio-Library/original music; mix to ≈ −14 LUFS | S007, S054–S057 | Medium |
| 8 | Render locally + in cloud sessions; benchmark owner PC; Lambda only for long-form/volume | S033, S036, S057 | Medium |
| 9 | Build the reusable track library (funnel, spiral, loop, trap door, sweeper) next | KB track files | Medium |

### Proposed template updates (not applied — owner approval needed)
- `templates/simulation-prompt.md`: add fields **preset (arcade/realistic)**, **start-slot
  draw seed**, **seed-search criteria** (min lead changes, max finish margin, all-finish),
  **signature element**, **finish-cam position**, **cut rule**; set physics timestep default
  1/120 s, 30 fps.
- `templates/production-checklist.md`: add **determinism check** (`npm run verify`),
  **seed-search log**, **loudness check (≈ −14 LUFS)**, **walls/lid check**.

## 13. Actionable next steps
1. **Owner:** watch the PoC video; run the PC benchmark in `sim/README.md` and report time,
   GPU, and the seed-33 hash.
2. **Owner:** approve or adjust the template updates above.
3. **Claude:** build the reusable track-element library in `sim/` (funnel, banked curve,
   trap door, sweeper) + slot draw + SFX variations — as a production task, not research.
4. **Next research:** R2 (niche & competitors) and R4 (formats, hooks, retention), which
   decide *what* to build with this pipeline.

## 14. References and sources
Full registry: `knowledge/sources.md` (S030–S059). Read level: excerpt unless stated.

| ID | Title | Publisher | URL | Published | Accessed |
|---|---|---|---|---|---|
| S030 | ThreeCanvas component | Remotion | https://www.remotion.dev/docs/three-canvas | undated | 2026-11-28 |
| S031 | Flickering (parallel rendering, determinism) | Remotion | https://www.remotion.dev/docs/flickering | undated | 2026-11-28 |
| S032 | License & Pricing | Remotion | https://www.remotion.dev/docs/license/pricing | undated | 2026-11-28 |
| S033 | --gl flag | Remotion | https://www.remotion.dev/docs/gl-options | undated | 2026-11-28 |
| S034 | calculateMetadata() | Remotion | https://www.remotion.dev/docs/calculate-metadata | undated | 2026-11-28 |
| S035 | defaultProps too big | Remotion | https://www.remotion.dev/docs/troubleshooting/defaultprops-too-big | undated | 2026-11-28 |
| S036 | How much does Remotion Lambda cost? | Remotion | https://www.remotion.dev/docs/lambda/cost-example | undated (4.0.381 data) | 2026-11-28 |
| S037 | Lambda concurrency | Remotion | https://www.remotion.dev/docs/lambda/concurrency | undated | 2026-11-28 |
| S038 | npx remotion render | Remotion | https://www.remotion.dev/docs/cli/render | undated | 2026-11-28 |
| S039 | `<Audio>` (@remotion/media) | Remotion | https://www.remotion.dev/docs/media/audio | undated | 2026-11-28 |
| S040 | Determinism (JS user guide) | Rapier | https://rapier.rs/docs/user_guides/javascript/determinism/ | undated | 2026-11-28 |
| S041 | Announcing the Rapier physics engine | Dimforge | https://dimforge.com/blog/2020/08/25/announcing-the-rapier-physics-engine/ | 2020-08-25 | 2026-11-28 |
| S042 | Rigid-bodies (JS user guide) | Rapier | https://rapier.rs/docs/user_guides/javascript/rigid_bodies/ | undated | 2026-11-28 |
| S043 | Colliders (user guide) | Rapier | https://rapier.rs/docs/user_guides/rust/colliders/ | undated | 2026-11-28 |
| S044 | Godot Rapier blog | Godot Rapier (community) | https://godot.rapier.rs/blog/ | undated | 2026-11-28 |
| S045 | Jolt Physics release notes | Jolt | https://jrouwe.github.io/JoltPhysics/md__docs_2_release_notes.html | undated | 2026-11-28 |
| S046 | Alternatives to ammo.js | PlayCanvas | https://developer.playcanvas.com/user-manual/physics/ammo-alternatives/ | undated | 2026-11-28 |
| S047 | cannon-es vulnerabilities / maintenance | Snyk | https://security.snyk.io/package/npm/cannon-es | undated | 2026-11-28 |
| S048 | 11.1 Rolling Motion | OpenStax University Physics Vol. 1 | https://openstax.org/books/university-physics-volume-1/pages/11-1-rolling-motion | undated | 2026-11-28 |
| S049 | Rolling friction of a viscous sphere on a hard plane | arXiv | https://arxiv.org/pdf/cond-mat/9802007 | 1998 | 2026-11-28 |
| S050 | Reels Publishing API (specs) | Meta for Developers | https://developers.facebook.com/documentation/video-api/guides/reels-publishing | undated | 2026-11-28 |
| S051 | Reels ad specs (safe zone) | Meta Ads Guide | https://www.facebook.com/business/ads-guide/update/image/instagram-reels | undated | 2026-11-28 |
| S052 | Universal safe zones (YouTube) | Google | https://services.google.com/fh/files/misc/universalsafezones-youtube.pdf | undated | 2026-11-28 |
| S053 | YouTube recommended upload encoding settings | YouTube Help | https://support.google.com/youtube/answer/1722171 | undated | 2026-11-28 |
| S054 | Use music and sound effects from the Audio Library | YouTube Help | https://support.google.com/youtube/answer/3376882 | undated | 2026-11-28 |
| S055 | Music eligibility for YouTube Shorts | YouTube Help | https://support.google.com/youtube/answer/13486873 | undated | 2026-11-28 |
| S056 | YouTube loudness | Production Advice (industry) | https://productionadvice.co.uk/youtube-loudness/ | undated | 2026-11-28 |
| S057 | R3 proof-of-concept measurements | This project (`sim/`) | branch research/2026-11-28-physics-remotion-production | 2026-11-28 | 2026-11-28 |
| S058 | @dimforge/rapier3d-compat 0.21.0 type definitions | Dimforge (installed package) | node_modules/@dimforge/rapier3d-compat/dist/*.d.ts | 2026-09-25 | 2026-11-28 (read in full) |
| S059 | npm registry metadata (versions, publish dates) | npm | https://registry.npmjs.org | 2026-11-28 | 2026-11-28 |

### Outdated information identified
- cannon-es frequently recommended in tutorials — no npm release since 2022-08-12 [S059].
- Remotion `--gl` defaults change in Remotion 5.0 (`angle`) [S033]; our 4.0.547 setup uses
  explicit `swangle`/`angle`.
- Remotion audio: `@remotion/media` `<Audio>` is the newer component [S039].

### Unresolved
- Cross-machine determinism (owner PC) — pending owner test.
- Owner-PC render speed with GPU — pending benchmark.
- Official YouTube loudness target (only secondary source).
