---
name: research-execute
description: Execute an APPROVED research plan for the 3D Ball Simulator project (Phases 3–5) — deep research, research report in output/research-reports/, then knowledge-base integration. Refuses to run unless the plan's frontmatter says status approved.
argument-hint: <research-id>
---

# /research-execute — Deep research, report, knowledge integration (Phases 3–5)

Research ID: **$ARGUMENTS**

## Step 0 — Gate check (mandatory)
1. Read `projects/research/<id>/plan.md`. If it does not exist, list available plans and stop.
2. If frontmatter `status` is not `approved` (or `in-progress` when resuming), **stop** and
   tell the owner the plan needs explicit approval via `/research`. Do not research.
3. Set `status: in-progress`, `started_on: <date>`.
4. Create branch `research/<id>` from an up-to-date `main` (see CLAUDE.md § 8 rule 15).

## Step 1 — Reuse before searching
Read the KB files the plan lists as related, plus `knowledge/sources.md`. Do not re-research
facts that are verified and within `review_by`; cite them. Re-verify anything stale.

## Step 2 — Research (Phase 3)
- Work through every key research question in the plan. For deep plans, independent
  subtopics may be delegated to research sub-agents in parallel; give each one the exact
  questions, source rules below, and the required notes format.
- **Source priority:** official documentation (YouTube Help Center, YouTube Official Blog,
  Creator Insider, Meta Help Center, Meta for Creators, Remotion docs, physics-engine docs)
  → reputable industry analysis → creator/community sources (clearly labelled).
- Open every source you cite. Record in `projects/research/<id>/notes.md`:
  claim · source URL · publisher · publication/updated date · accessed date · quote or
  precise paraphrase.
- Cross-check important claims (thresholds, policies, revenue mechanics, metrics) with an
  official source or two independent credible sources. Record conflicts.
- Flag outdated information (policy changes, renamed programs, retired features) with the
  date it changed.
- Competitor data: only what is publicly visible, with the date observed. Append to
  `data/competitors.csv`. Never estimate missing numbers.
- If the research reveals the plan's scope is wrong, pause and tell the owner rather than
  silently expanding it.

## Step 3 — Report (Phase 4)
1. Target: `output/research-reports/<id>.md`. If it exists, stop and ask (or write `-v2`).
2. Fill `templates/research-report.md` — all 14 sections. Use claim tags
   ([FACT][S###], [INTERP], [REC], [HYPOTHESIS]) throughout.
3. References section: every source with publication date and access date.
4. Set plan `status: completed`, `completed_on: <date>`, `report: <path>`.

## Step 4 — Knowledge integration (Phase 5)
Follow `.claude/skills/kb-update/SKILL.md` with the new report. Then set plan
`status: integrated`.

## Step 5 — Deliver
1. Commit (report, notes, plan, KB changes, data) with message
   `research(<id>): <one-line summary>` and open a PR describing: key findings, KB files
   changed, new hypotheses, and anything superseded.
2. Tell the owner in chat: 5–8 headline findings, the report path, the PR link, and the
   top 3 recommended next steps.
