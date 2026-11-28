---
name: research
description: Start a new research task for the 3D Ball Simulator project (Phases 1–2). Checks existing knowledge, asks clarifying questions, writes a research plan and STOPS for the owner's explicit approval. Use whenever the owner gives a new topic, idea or research direction.
argument-hint: <topic or research direction>
---

# /research — Topic discovery & research planning (Phases 1–2)

Topic: **$ARGUMENTS**

This command never performs full research. It ends with a plan awaiting approval.
Follow `CLAUDE.md` sections 4 (approval protocol) and 8 (operating rules).

## Step 1 — Check what is already known
1. Read `knowledge/INDEX.md`, `knowledge/hypotheses.md` and `CLAUDE.md` § 1 (project facts).
2. Grep `knowledge/` and `output/research-reports/` for the topic's key terms.
3. List `projects/research/` for related plans (any status).
4. Summarise for the owner in 3–6 bullets: what we already know (with file paths),
   what is stale (`review_by` passed), and what is missing.

## Step 2 — Clarify (Phase 1)
Ask only questions whose answers are not already clear from the request, `CLAUDE.md` or the
knowledge base. Choose from, as relevant:
- **Scope** — what is in / out.
- **Depth** — quick scan (~1 hr equivalent, 5–10 sources) · standard (10–25 sources) ·
  deep (25+ sources, cross-checked, competitor samples).
- **Specific areas of interest.**
- **Intended output** — report, strategy, concept list, checklist, decision memo…
- **Target audience** and **platform objectives** (YouTube, Facebook, both).
- **Technical / production constraints** (Remotion, budget, time per video).

Keep it to at most 5 focused questions; offer sensible default answers so the owner can
reply quickly. Use the AskUserQuestion tool when available. If nothing is unclear, say so
and go straight to Step 3. Otherwise **end the turn and wait**.

## Step 3 — Write the plan (Phase 2)
1. Research ID: `YYYY-MM-DD-<short-slug>` (today's date). If
   `projects/research/<id>/` already exists, stop and ask.
2. Create `projects/research/<id>/brief.md`: the topic as given, the owner's clarification
   answers (faithful summary), and the Step 1 "already known" summary.
3. Copy `templates/research-plan.md` to `projects/research/<id>/plan.md` and fill every
   section. Frontmatter: `status: awaiting-approval`, `version: 1`.
4. Present the plan in chat (objectives, scope, key questions, methods, deliverables, and how
   findings feed production) with the file path.
5. End with exactly this prompt:
   > Reply **approve** to start the research, or **revise: …** with changes.

Then **end the turn**. Do not research.

## Step 4 — Handle the owner's reply
- **Explicit approval** ("approve", "approved", "plan approved", "yes, start the research"):
  set `status: approved`, `approved_on: <date>`, `approval_quote: "<owner's exact words>"`.
  Then follow `.claude/skills/research-execute/SKILL.md` for this ID.
- **Revision request**: apply the changes, increment `version`, add a Revision log row,
  re-present the changed parts, ask for approval again.
- **Anything else** (questions, partial agreement, silence on approval): answer it, keep
  `status: awaiting-approval`, and ask again. Never infer approval.
