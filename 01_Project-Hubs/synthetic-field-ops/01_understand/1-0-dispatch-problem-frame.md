---
title: "Problem Frame — Morning Equipment Request Triage"
type: problem-frame
status: accepted
light: green
project: synthetic-field-ops
tenant: internal
synthetic-reference: true
loop-phase: understand
owner: Example FDE Lead
created: 2026-10-04
references-wiki:
  - ../_wiki/syntheses/morning-triage-bottleneck.md
informs:
  - 1-1-dispatch-research-report.md
---

# Problem Frame — Morning Equipment Request Triage

**TL;DR:** Shift dispatchers spend 42 minutes every morning cross-checking 8 ambiguous tickets across 3 tools because opaque scores hide 4-hour parts-stock lag.

*Synthetic AI-output reference demonstrating `problem-framing`.*

## Problem statement (no solution nouns)

Every morning at 06:30, a Lead Dispatcher must assign ~38 overnight equipment fault tickets to depot crews before the 07:15 rollout window ([interview source](../_wiki/sources/2026-10-01-dispatch-interview-call.md)). Around 8 tickets carry conflicting priority signals or uncertain replacement-part availability, forcing 6–9 tab switches each so crews do not drive 90 minutes without the needed valve ([bottleneck synthesis](../_wiki/syntheses/morning-triage-bottleneck.md)).

## Decisions to enable

1. **Assign vs. reroute:** Confirm whether the nearest depot actually holds the required replacement part since its last batch sync, or route the ticket to the backup depot.
2. **Escalate vs. batch:** Distinguish contract-covered outages needing immediate 07:15 rollout from routine maintenance safe for the 14:00 batch.

## Feasibility gap

- **Stakeholder ask:** Operations Director requested unattended automatic crew dispatch for any ticket scoring above 75 ([channel source](../_wiki/sources/2026-10-03-ops-handoff-channel.md)).
- **Technical reality:** Depot parts inventory syncs every 4 hours rather than real-time; 64% of the 5.5 weekly reassignments stem from parts mismatches ([telemetry source](../_wiki/sources/2026-10-02-queue-telemetry-doc.md)). Unattended dispatch would automate empty-van trips.

## Known / unknown data map

| Dimension | Known (`observed` / `reported`) | Unknown (`assumed` + cheapest test) |
|---|---|---|
| Triage time | Median 42 min across 38 tickets (`observed`) | Whether inline 3-source cards cut triage below 15 min (`assumed` → 8-ticket timed prototype task) |
| Override rate | 71% of bare scores overridden (`observed`) | Whether showing sync age reduces unnecessary manual lookups below 20% (`assumed` → click-log count in usability test) |

## Stakeholder alignment

- **Aligned:** Reducing morning triage below 15 minutes without increasing the 5.5/week reassignment baseline.
- **Informed disagreement:** Unattended auto-dispatch (Operations Director) vs. human-confirmed inline triage (Dispatch Lead & Platform Engineering Lead) — resolved toward human-confirmed triage in [`0002-single-queue-pilot-scope.md`](../02_design/decisions/0002-single-queue-pilot-scope.md).

## Readiness verdict

- **Readiness:** 🟢 (`light: green`) — People-problem, system constraint, and stakeholder disagreement are explicitly grounded on the record.

## Non-goals

- Re-architecting the 4-hour warehouse ERP sync pipeline in this cycle.
- Automating crew scheduling across multi-day preventative maintenance calendars.
