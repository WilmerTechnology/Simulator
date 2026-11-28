---
title: Sound design pipeline (physics-driven, original audio)
area: production-guidelines
last_verified: 2026-11-28
review_by: 2027-11-28
confidence: mixed
sources: [S007, S039, S054, S055, S056, S057]
related_research: [2026-11-28-physics-remotion-production]
---

# Sound design

## Why original audio
- [FACT][S007] In Shorts revenue sharing, licensed music in a Short sends part of its
  revenue to music licensing (see `knowledge/monetization/youtube.md`).
- [FACT][S054][S055] YouTube Audio Library tracks may be used in monetized videos and
  Shorts; some require attribution (Creative Commons) — use the "Attribution not required"
  filter or credit the artist. Creator Music tracks cannot be used in Shorts. Third-party
  "royalty-free" sites may not grant YouTube monetization rights — read their terms.
- [REC] Default: **our own synthesized SFX** + original/Audio-Library music; record every
  audio source in the production checklist.

## Pipeline (PoC) [S057]
1. Simulation enables contact-force events on balls (`CONTACT_FORCE_EVENTS`, threshold 40).
2. Events are thinned to the strongest per ball per 3-frame window; each has frame, ball,
   magnitude, and whether it was ball-to-ball (`pair`).
3. Render: loudest 60 events become `<Sequence from={f}><Audio/></Sequence>`; volume
   ∝ √(magnitude/max), minimum 0.25. Ball-to-ball → "clack", ball-to-track → "tick";
   winner → "ding".
4. SFX are synthesised deterministically by `sim/scripts/make-sfx.mjs` (sine partials +
   seeded noise, exponential decay) — fully original.

## Levels
- [FACT][S057] PoC mix measured −20.3 LUFS integrated, −1.5 dBFS peak (SFX only, no music).
- [FACT][S056, secondary] YouTube is widely reported to normalise playback to about
  −14 LUFS and turn louder uploads down; no official YouTube page confirmed this.
- [REC] Target ≈ −14 LUFS integrated, true peak ≤ −1 dBTP once music is added; measure with
  `ffmpeg -i out.mp4 -af ebur128=peak=true -f null -`.

## Next improvements [REC]
- 3–5 variations per SFX (pitch/timbre) to avoid machine-gun repetition.
- Rolling "rumble" bed scaled by average ball speed.
- Music: one original loop per series (brand), ducked under key moments.

## Superseded
_None yet._
