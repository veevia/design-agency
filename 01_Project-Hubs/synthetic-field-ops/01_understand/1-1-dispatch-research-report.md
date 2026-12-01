---
title: "UX Research Report — Morning Triage Verification Friction"
type: research-report
status: accepted
project: synthetic-field-ops
tenant: internal
synthetic-reference: true
loop-phase: understand
owner: Example UX Researcher
created: 2026-10-05
informed-by:
  - 1-0-dispatch-problem-frame.md
references-wiki:
  - ../_wiki/syntheses/morning-triage-bottleneck.md
  - ../_wiki/sources/2026-10-01-dispatch-interview-call.md
  - ../_wiki/sources/2026-10-02-queue-telemetry-doc.md
informs:
  - 1-2-lead-dispatcher-persona.md
  - 1-3-morning-triage-jtbd.md
---

# UX Research Report — Morning Triage Verification Friction

**TL;DR:** Dispatchers override 71% of legacy urgency scores because hiding contract tiers and 4-hour parts-sync timestamps forces manual verification across three separate tools.

*Synthetic AI-output reference demonstrating `1-1-Understand_research-report.template.md`.*

## Method & sample

- **Synthetic sample:** 2 fictional contextual ride-alongs (`P1`, `P2`) plus a 14-shift queue telemetry extract ([interview source](../_wiki/sources/2026-10-01-dispatch-interview-call.md), [telemetry source](../_wiki/sources/2026-10-02-queue-telemetry-doc.md)).

## Key findings

1. **Eight ambiguous tickets consume two-thirds of morning triage time:** Reviewing 30 clear tickets takes ~14 minutes, while 8 unconfirmed tickets consume ~28 minutes via 6–9 tab switches each ([bottleneck synthesis](../_wiki/syntheses/morning-triage-bottleneck.md)).
2. **Black-box scores trigger rational distrust:** Because 64% of the 5.5 weekly reassignments trace to parts-stock discrepancies, dispatchers ignore bare integers ("78") and inspect raw records manually ([telemetry source](../_wiki/sources/2026-10-02-queue-telemetry-doc.md)).
3. **Sync-age visibility matters more than predictive scoring:** Dispatchers ask *when* depot stock was last counted and whether night-shift repairs touched the bin [observed | 2026-10-01-dispatch-interview-call].

## Non-goals

- Evaluating mobile in-van technician checklists after a crew has already departed.
