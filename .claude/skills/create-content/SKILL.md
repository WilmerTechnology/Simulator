---
name: create-content
description: Develop original 3D ball-simulation videos for YouTube Shorts and Facebook Reels from the knowledge base — concept options, then (after the owner picks) script, Remotion-ready simulation spec and production checklist, tracked in the content registry. Use when the owner asks for video ideas, a script, a series, or a simulation prompt.
argument-hint: <idea, format, series name, or "new ideas">
---

# /create-content — Content development (Phase 6)

Request: **$ARGUMENTS**

## Step 0 — Load context (never start from zero)
Read: `knowledge/INDEX.md`, the relevant files in `content-formats/`,
`hooks-and-storytelling/`, `physics-and-simulation/`, `track-and-obstacle-design/`,
`platform-strategies/`, `production-guidelines/`; `brand/channel-identity.md`,
`brand/ball-roster.md`, `brand/series/`; `knowledge/hypotheses.md`;
`knowledge/lessons-learned.md`; `data/content-registry.csv` (to avoid repeating recent videos).

If the KB has no research yet for something the concept depends on, say so and mark that
choice **[HYPOTHESIS]**. Suggest a `/research` topic if the gap is significant.

## Step 1 — Concepts
1. Propose 3 distinct concepts (unless the owner asked for a specific one), each 5–8 lines:
   format, premise, participants, track/obstacles, the hook in the first second, the
   dramatic beat, the ending, series potential, hypothesis tested, production effort (S/M/L).
2. **Wait for the owner to pick / adjust.**
3. Assign the next video ID in `data/content-registry.csv` (status `approved-concept`).
   Save the full concept to `projects/concepts/V####-<slug>.md` from
   `templates/video-concept.md`.

## Step 2 — Script
Fill `templates/video-script.md` → `projects/scripts/V####-<slug>.md`: second-by-second beat
sheet (hook, setup, progression, twist, finish, end/loop), on-screen text, sound cues,
engagement prompt. Registry status → `scripted`.

## Step 3 — Simulation spec (Remotion)
Fill `templates/simulation-prompt.md` → `projects/production/V####/simulation-prompt.md`.
It must be precise enough to implement in `sim/`: seed strategy, physics mode
(realistic vs arcade) with parameter values, ball table, track geometry by segment,
obstacles and their timing, beat timeline in seconds, camera plan, lighting/materials, VFX,
audio cues, and determinism/QA checks. Follow `CLAUDE.md` § 7. Registry status → `sim-spec`.

## Step 4 — Production checklist
Fill `templates/production-checklist.md` → `projects/production/V####/production-checklist.md`.

## Step 5 — Brand continuity
If the video uses recurring balls or a series, update `brand/ball-roster.md` (planned
appearances) and the series bible. Results/stats are only updated after the race is
actually rendered.

## Step 6 — Deliver
Commit on a branch `content/V####-<slug>`, open a PR, and summarise in chat. Suggest running
`/adapt-platform V####` once the video is rendered.
