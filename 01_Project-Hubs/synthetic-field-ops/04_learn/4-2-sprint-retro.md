---
title: "Sprint Retro — Synthetic Reference Engagement"
type: retro
status: accepted
project: synthetic-field-ops
tenant: internal
synthetic-reference: true
loop-phase: learn
owner: Example FDE Lead
created: 2026-11-30
informed-by:
  - 4-1-evidence-brief.md
---

# Sprint Retro — Synthetic Reference Engagement

**TL;DR:** Resolving visual authority and stakeholder parts-sync constraints upfront prevented building an unsafe auto-dispatch feature and kept build verification deterministic.

*Synthetic AI-output reference demonstrating `4-2-Learn_retro.template.md`.*

## What worked, what hurt, and owned actions

| Signal | Observation | Action & owner |
|---|---|---|
| **Keep** | Surfacing the 4-hour ERP sync lag in `1-0-dispatch-problem-frame.md` stopped an unsafe auto-dispatch build on day 1 | Keep `problem-framing` + `alignment-playbook` mandatory before W2 PRDs (`Example FDE Lead`) |
| **Keep** | `resolve_design_authority.py` bound `03_build/DESIGN.md` cleanly to `@design-agency/component-library/field-ops` | Scaffold every new brand system via `npm run new:system` (`Example Design System Lead`) |
| **Improve** | Simulated loading/error states need explicit UI toggles when fixtures load instantaneously from disk | Include state-preview query params or Storybook stories for every local slice (`Example Prototype Engineer`) |

## Non-goals

- Modifying OS-wide canonical L0–L5 contracts without cross-engagement evidence.
