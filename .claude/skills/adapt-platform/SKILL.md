---
name: adapt-platform
description: Build separate publishing packages for one video — a YouTube Shorts package and a Facebook Reels (Professional Mode) package — using the platform-strategy and monetization knowledge base. Use when a video is ready to publish or the owner asks for titles, captions, or platform versions.
argument-hint: <video-id e.g. V0001>
---

# /adapt-platform — Platform packaging (Phase 7)

Video: **$ARGUMENTS**

## Step 0 — Load
- Registry row in `data/content-registry.csv`, the concept, script and simulation spec.
- `knowledge/platform-strategies/` (YouTube and Facebook files separately),
  `knowledge/monetization/`, `knowledge/hooks-and-storytelling/`,
  `knowledge/lessons-learned.md`, relevant hypotheses.
- If platform-strategy files are empty or past `review_by`, warn the owner that the package
  relies on unverified assumptions and mark those parts [HYPOTHESIS].

## Step 1 — Build the package
Fill `templates/platform-package.md` → `projects/production/V####/platform-package.md` with
two **separate** sections. Do not copy one into the other — adapt to each platform's
behaviour and rules as documented in the KB:
- **YouTube Shorts:** title options (3), description, hashtags, first-frame/first-second
  check, duration/loop notes, pinned-comment prompt, series/playlist placement, upload
  timing hypothesis.
- **Facebook Reels:** caption options (3), hashtags, first-frame check, duration notes,
  originality checklist (no watermarks, own content), engagement prompt, posting timing
  hypothesis, which monetization metrics to watch (from KB).
- Optional variant differences (alternate hook, alternate end card) and what each tests.

## Step 2 — Registry & deliver
Registry status → `packaged`. Remind the owner to fill in the publish URLs and dates in the
registry after publishing (or give them to Claude to record). Commit + PR.
