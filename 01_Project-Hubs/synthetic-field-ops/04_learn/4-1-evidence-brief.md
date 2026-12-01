---
title: "Evidence Brief — Synthetic Triage Slice Verification"
type: evidence-brief
status: accepted
project: synthetic-field-ops
tenant: internal
synthetic-reference: true
loop-phase: learn
owner: Example FDE Lead
created: 2026-11-30
informed-by:
  - ../03_build/3-1-test-plan.md
informs:
  - 4-2-sprint-retro.md
---

# Evidence Brief — Synthetic Triage Slice Verification

**TL;DR:** Browser checks proved all four filter transitions and zero external requests; human dispatcher comprehension awaits 5 moderated sessions.

*Synthetic AI-output reference demonstrating `4-1-Learn_evidence-brief.template.md` and honest separation between automated QA and human user evidence.*

## What was verified vs. what remains unmeasured

| Check | Target | Measured actual | Verdict |
|---|---|---|---|
| Filter & recovery transitions (`REQ-01`, `REQ-04`) | `2 -> 1 -> 0 -> 2` rows | `2 -> 1 -> 0 -> 2` ([receipt](../03_build/triage-slice-receipt.json)) | Met (`observed` in Chromium) |
| Offline zero-egress guardrail (`synthetic-field-ops-0001`) | `0` external requests | `0` external requests | Met (`observed` in Chromium) |
| Map WebGL + disabled-WebGL text fallback | 2 points + list fallback | Both passed | Met (`observed` in Chromium) |
| Human dispatcher triage duration (`<= 15 min`) | ≤ 15 min across 38 items | Unmeasured (0 real humans tested on synthetic hub) | Pending (`assumed` — gated by [`synthetic-field-ops-0002`](../02_design/decisions/0002-single-queue-pilot-scope.md)) |

## Forward path

- **Recommendation:** 🟡 **Hold at prototype gate** — automated engineering handoff is verified, and in a real engagement the next step is running 5 moderated sessions (`five-act-interview`) before closing `synthetic-field-ops-0002`.

## Non-goals

- Claiming usability or time-savings validation from synthetic Playwright automation.
