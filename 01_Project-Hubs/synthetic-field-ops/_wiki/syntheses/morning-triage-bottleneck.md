---
type: synthesis
title: "Morning Triage Bottleneck Synthesis"
slug: morning-triage-bottleneck
evidence-default: observed
sources: [../sources/2026-10-01-dispatch-interview-call.md, ../sources/2026-10-02-queue-telemetry-doc.md, ../sources/2026-10-03-ops-handoff-channel.md]
---

# Morning Triage Bottleneck Synthesis

**TL;DR:** Triage takes 42 minutes not because prioritization math lags (>2 s), but because opaque scores hide 4-hour parts-sync conflicts across 3 tools.

## Point of view

Give dispatchers inline 3-record provenance and parts-sync age beside one confirm/override action on the morning triage queue rather than unattended auto-dispatch [observed | 2026-10-01-dispatch-interview-call].

## Synthesized findings

- **Bottleneck:** 8 unconfirmed tickets per morning account for ~28 of the 42 triage minutes due to 6–9 cross-tool tab switches each [observed | 2026-10-01-dispatch-interview-call]
- **Root cause of 71% override rate:** 64% of weekly reassignments come from depot parts mismatches; dispatchers rationally distrust any score that hides inventory sync age [observed | 2026-10-02-queue-telemetry-doc]

## Informed disagreement & open questions

- **Informed disagreement (`auto-dispatch` vs `human-confirmed provenance`):** Operations Lead Jordan Alvarez asked for unattended auto-dispatch above score 75, whereas Dispatch Lead Maya Patel and Platform Engineering Lead Devon Brooks showed the 4-hour parts-sync batch lag makes unattended crew rolls unsafe [reported | 2026-10-03-ops-handoff-channel]
- **Open question:** Whether real-time depot parts webhooks in Q1 2027 reduce parts-mismatch reassignments below 10% [assumed | test: measure reassignment rate for 14 shifts after webhook cutover]
