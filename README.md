# Simulator — 3D Ball Simulator Content System

A Claude Code workspace for researching, producing and optimising original 3D ball-racing
and physics-simulation Shorts for **YouTube Shorts** and **Facebook Reels (Pro mode)**,
built with **Remotion**.

The full operating manual for Claude is in [`CLAUDE.md`](CLAUDE.md).

## Commands

| Command | What it does |
|---|---|
| `/research <topic>` | Clarifying questions → written research plan → **waits for your approval** |
| `/research-execute <id>` | Runs an approved plan → report in `output/research-reports/` → updates `knowledge/` |
| `/analyze-competitors [channels or topic]` | Dated, sourced competitor profiles |
| `/create-content <idea or series>` | Concept → script → simulation spec → production checklist |
| `/adapt-platform <video-id>` | Separate YouTube Shorts and Facebook Reels publishing packages |
| `/analyze-performance <export file>` | Turns your analytics exports into insights and hypothesis verdicts |
| `/kb-update <report>` | Merges findings into the knowledge base (normally automatic) |
| `/kb-audit` | Finds stale, duplicated or unsourced knowledge |

## How approval works

`/research` writes `projects/research/<id>/plan.md` and stops. Reply **approve** to start the
research, or **revise: …** to change the plan. Nothing beyond planning happens without an
explicit approval, and the approval is recorded in the plan file.

## Flow

```
/research ─► plan (you approve) ─► /research-execute ─► report ─► knowledge/
                                                                     │
/analyze-competitors ────────────────────────────────────────────────┤
                                                                     ▼
            /create-content ─► /adapt-platform ─► you render & publish
                    ▲                                        │
                    └──── /analyze-performance ◄── analytics exports
```

## Layout

- `knowledge/` reusable sourced knowledge · `brand/` channel identity & ball roster
- `templates/` blank deliverable templates · `projects/` work in progress
- `data/` content registry, competitor observations, analytics exports
- `sim/` Remotion simulation code · `output/` finished reports and deliverables
