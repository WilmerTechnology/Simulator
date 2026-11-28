# data/

Structured, append-only records.

| File | Purpose |
|---|---|
| `content-registry.csv` | One row per video (V####). Status lifecycle in `CLAUDE.md` § 6. `hypotheses` = semicolon-separated H### IDs. |
| `competitors.csv` | One row per public observation. `observed_on` is mandatory. Use `not visible` when a metric is not public — never estimates. |
| `performance/raw/` | Owner's analytics exports, untouched. Name files `YYYY-MM-DD_<platform>_<report>.csv`. |

How to export (to be refined after research R1):
- **YouTube:** YouTube Studio → Analytics → Advanced mode → export the table (CSV).
- **Facebook:** Meta Business Suite / Professional Dashboard → Insights → export (CSV).
