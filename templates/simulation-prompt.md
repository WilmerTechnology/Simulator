---
video_id: V0000
title:
script: projects/scripts/V0000-slug.md
status: sim-spec
physics_mode: arcade     # realistic | arcade | hybrid
created_on:
---

# Simulation spec — V0000 <title>

Implementation target: `sim/` (Remotion + baked deterministic physics, see `CLAUDE.md` § 7).

## 1. Composition
| Setting | Value |
|---|---|
| Resolution | 1080 × 1920 (9:16) |
| FPS | |
| Duration (s / frames) | |
| Physics timestep | |
| Seed strategy | fixed seed `____` / search N seeds for outcome criteria below |

## 2. World physics
| Parameter | Value | Realistic or exaggerated? | Why |
|---|---|---|---|
| Gravity | | | |
| Global friction | | | |
| Rolling resistance / damping | | | |
| Restitution (default) | | | |
| Air drag | | | |

## 3. Balls
| ID | Name (roster) | Colour / material | Radius | Mass / density | Restitution | Friction | Start position | Special trait |
|---|---|---|---|---|---|---|---|---|

## 4. Track geometry (by segment)
| # | Segment | Shape / dimensions | Slope / banking | Surface | Purpose in story |
|---|---|---|---|---|---|

## 5. Obstacles, traps and moving parts
| Obstacle | Location | Motion (period, amplitude) | Physics behaviour | Intended effect |
|---|---|---|---|---|

## 6. Event timeline (must-happen beats)
| Time (s) | Event | Acceptance criterion for seed selection |
|---|---|---|

## 7. Camera plan
| Time (s) | Shot type | Target / follow logic | Movement | Lens / FOV |
|---|---|---|---|---|

## 8. Lighting, materials, environment
Environment, sky/background, lighting setup, materials, colour palette (match `brand/channel-identity.md`).

## 9. Visual effects and overlays
Trails, impact flashes, slow-motion moments, leaderboard UI, elimination markers, text overlays.

## 10. Audio cues
Collision sounds, music sections, stingers — and their trigger events.

## 11. Determinism and QA checks
- [ ] Same seed renders identical result twice
- [ ] No ball escapes the track / tunnels through geometry
- [ ] All must-happen beats occur within tolerance
- [ ] Every frame readable at phone size; key text in safe zones
- [ ] Final result unambiguous

## 12. Implementation notes
Modules to reuse / build in `sim/`, open technical questions.
