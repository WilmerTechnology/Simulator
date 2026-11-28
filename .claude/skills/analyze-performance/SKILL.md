---
name: analyze-performance
description: Analyze real performance data for published 3D ball-simulation videos from YouTube Studio or Meta Professional Dashboard exports, produce a performance report, give verdicts on hypotheses and update lessons learned. Use when the owner provides analytics exports or asks how videos performed.
argument-hint: <export file in data/performance/raw/, or a video ID / date range>
---

# /analyze-performance — Feedback loop (Phase 7)

Input: **$ARGUMENTS**

## Step 0 — Data
- Read the export(s) from `data/performance/raw/` (CSV/XLSX). Never invent or fill in
  missing numbers. If no export exists, tell the owner exactly which report to export
  (platform, metrics, date range) and stop.
- Map rows to video IDs via publish URLs in `data/content-registry.csv`. List unmatched rows.
- Note each platform's metric definitions as documented in `knowledge/platform-strategies/`
  and `knowledge/monetization/`; don't compare YouTube and Facebook metrics as if they were
  the same metric.

## Step 1 — Analyse
- Per video: views, retention/average watch metrics, engagement, subscriber/follower change,
  and monetization metrics where the export provides them.
- Compare videos by format, hook type, duration, series, participants, and hypothesis tested.
- Be explicit about sample size. With fewer than ~10 comparable videos, findings are
  directional **[INTERP]**, not conclusions.
- Separate YouTube and Facebook findings.

## Step 2 — Report
Fill `templates/performance-review.md` → `output/performance-reports/YYYY-MM-DD-<scope>.md`
(check it doesn't exist).

## Step 3 — Close the loop
- Update verdicts in `knowledge/hypotheses.md` (supported / not supported / inconclusive +
  evidence and sample size).
- Add dated entries to `knowledge/lessons-learned.md`.
- Registry status → `analysed`, link the report.
- Recommend 3–5 concrete changes for the next `/create-content` batch.
- Commit + PR.
