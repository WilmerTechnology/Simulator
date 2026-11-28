---
name: analyze-competitors
description: Analyze competing 3D ball-race / marble-race / physics-simulation channels on YouTube Shorts and Facebook Reels using only verifiable public data, recorded with observation dates. Produces competitor profiles in the knowledge base and a dated competitor report.
argument-hint: [channel URLs/names, or a topic such as "elimination races"]
---

# /analyze-competitors — Competitor & trend analysis

Input: **$ARGUMENTS**

## Step 0 — Scope gate
- If the owner named 1–3 specific channels → proceed (confirm the analysis dimensions in one
  message if unclear).
- If the scope is broad ("find the top channels in the niche", a whole format/trend) →
  this is research: follow `/research` (plan + explicit approval) first.

## Step 1 — Reuse
Check `knowledge/competitor-analysis/` and `data/competitors.csv` for existing profiles and
observations. Only refresh what is older than 180 days or missing.

## Step 2 — Collect (public data only)
For each channel, using public channel pages, video pages and search results:
- Channel: name, URL, platform, visible follower/subscriber count, visible total videos,
  first visible upload date if available.
- A sample of recent Shorts/Reels (state the sample size and how it was chosen): title,
  URL, upload date, visible views/likes/comments, duration.
- Observable presentation: number of participants, track design, mechanics, on-screen text,
  thumbnail/first-frame hook, recurring series names, upload cadence (from dates).
- Every observation → one row in `data/competitors.csv` with `observed_on` = today.
- If a value is not publicly visible, record `not visible`. **Never estimate or infer a
  metric and present it as observed.**
- State the limitation: Claude cannot watch videos; visual/editing analysis comes from
  titles, descriptions, thumbnails, transcripts and the owner's viewing notes. Invite the
  owner to add notes to the profile's "Owner viewing notes" section.

## Step 3 — Profiles
For each channel, create or update `knowledge/competitor-analysis/<channel-slug>.md` from
`templates/competitor-profile.md`. Use claim tags: observations are [FACT] with source IDs
(add channel/video URLs to `knowledge/sources.md`); patterns are [INTERP]; ideas for us are
[REC] or [HYPOTHESIS].

## Step 4 — Report
Write `output/competitor-reports/YYYY-MM-DD-<slug>.md` (check it doesn't exist):
summary, channels compared (table), patterns, content gaps / differentiation opportunities,
what to test (hypotheses), limitations, references. Then run the `/kb-update` procedure for
cross-channel insights (formats, hooks, audience).

## Step 5 — Deliver
Commit on a branch, open a PR, summarise top findings and the report path in chat.
