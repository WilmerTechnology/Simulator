---
name: kb-audit
description: Audit the 3D Ball Simulator knowledge base for stale facts past their review date, unsourced facts, duplicates, orphan sources, open hypotheses and registry inconsistencies. Read-only unless the owner asks for fixes.
---

# /kb-audit — Knowledge-base health check

Read-only. Report findings; fix only what the owner approves.

## Checks
1. **Stale:** every `knowledge/` file whose `review_by` is before today. Monetization and
   policy files first.
2. **Missing frontmatter** or missing fields (per `CLAUDE.md` § 5).
3. **Unsourced facts:** `[FACT]` tags without an `[S###]` ID; `S###` IDs not present in
   `knowledge/sources.md`.
4. **Orphan sources:** IDs in `sources.md` not referenced anywhere.
5. **Duplicates:** the same topic covered in two files; near-identical statements.
6. **Hypotheses:** open hypotheses with no linked video/experiment; hypotheses tested by
   published videos that have no verdict yet.
7. **INDEX drift:** files missing from `INDEX.md` or listed but absent.
8. **Registry:** rows in `data/content-registry.csv` whose paths don't exist, or videos stuck
   in one status for more than 30 days.
9. **Research plans:** plans in `awaiting-approval` or `in-progress` older than 14 days.

## Output
A prioritised list in chat (High / Medium / Low) with file paths and a proposed fix for each.
Suggest `/research` topics for stale areas that need re-verification.
