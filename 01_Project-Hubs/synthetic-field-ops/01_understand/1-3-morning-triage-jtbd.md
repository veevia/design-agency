---
title: "JTBD — Confirm Ambiguous Equipment Dispatches Before Rollout"
type: jtbd
status: accepted
project: synthetic-field-ops
tenant: internal
synthetic-reference: true
loop-phase: understand
owner: Example Design Lead
created: 2026-10-06
informed-by:
  - 1-1-dispatch-research-report.md
references-personas:
  - 1-2-lead-dispatcher-persona.md
references-wiki:
  - ../_wiki/concepts/handoff-confidence-gap.md
informs:
  - 1-4-morning-triage-journey.md
  - ../02_design/2-1-design-pov.md
---

# JTBD — Confirm Ambiguous Equipment Dispatches Before Rollout

**TL;DR:** Help Lead Dispatchers reconcile conflicting contract and parts records in under 30 seconds before 07:15 crew rollout.

*Synthetic AI-output reference demonstrating `1-3-Understand_jtbd.template.md`.*

## Job statement

- **When** 38 overnight equipment requests land in the 06:30 queue and ~8 have unconfirmed contract coverage or stale parts counts ([interview source](../_wiki/sources/2026-10-01-dispatch-interview-call.md)),
- **I want to** see the fault report, active contract tier, and depot parts count with its sync age side by side,
- **So I can** commit or reroute each crew before 07:15 without causing a 90-minute empty-parts trip ([confidence gap](../_wiki/concepts/handoff-confidence-gap.md)).

## Functional, emotional, and social dimensions

| Dimension | Progress sought | Current obstacle |
|---|---|---|
| **Functional** | Reconcile contract SLA + parts availability in ≤ 30 seconds per exception | 6–9 tab switches across 3 disconnected tools |
| **Emotional** | Confidence that clicking "Assign" will not strand a technician on-site | Opaque score ("78") hides 4-hour inventory batch lag |
| **Social** | Credibility with depot supervisors and field crews | 5.5 weekly reassignments erode trust between dispatch and field vans |

## Non-goals

- Replacing dispatcher sign-off with silent background auto-assignment.
