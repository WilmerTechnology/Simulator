---
name: kb-update
description: Merge new findings (from a research report, competitor report or performance report) into the 3D Ball Simulator knowledge base without duplication, preserving superseded facts and source references.
argument-hint: <path to report>
---

# /kb-update — Knowledge-base integration (Phase 5)

Input: **$ARGUMENTS** (a report in `output/`).

Follow `CLAUDE.md` § 5 exactly.

## Steps
1. Read the report and `knowledge/INDEX.md`.
2. Extract durable findings — things that will still be useful in future sessions. Skip
   one-off details that only matter to this report.
3. For each finding:
   1. Decide the target KB file by area. Grep `knowledge/` for the topic first.
   2. **Exists and agrees** → add the new source ID and refresh `last_verified`.
   3. **Exists and conflicts** → replace the statement; move the old one to the file's
      `## Superseded` section with date, reason and the research ID.
   4. **New** → add to the most specific existing file; create a new file only if no file
      covers the topic (name it `kebab-case.md`, add full frontmatter).
   5. Keep claim tags. A [FACT] without a source ID is not allowed.
4. Sources: add any new source to `knowledge/sources.md` using the next free `S###` ID. Do
   not duplicate a URL that already has an ID.
5. Hypotheses: add new ones to `knowledge/hypotheses.md` with the next `H###` ID; update
   verdicts of existing ones if the report tests them.
6. Update frontmatter (`last_verified`, `review_by` per § 5 review periods, `confidence`,
   `sources`, `related_research`) of every touched file.
7. Update `knowledge/INDEX.md` (one row per file) and append to `knowledge/CHANGELOG.md`:
   date · research/report ID · files added/changed · facts superseded.
8. Show the owner a short summary: files touched, facts added, facts superseded,
   hypotheses added.
