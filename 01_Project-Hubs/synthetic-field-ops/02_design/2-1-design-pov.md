---
title: "Design POV — Human-Confirmed Inline Provenance Over Auto-Dispatch"
type: pov
status: accepted
project: synthetic-field-ops
tenant: internal
synthetic-reference: true
loop-phase: design
owner: Example Design Lead
created: 2026-10-08
informed-by:
  - ../01_understand/1-3-morning-triage-jtbd.md
  - ../01_understand/1-4-morning-triage-journey.md
references-personas:
  - ../01_understand/1-2-lead-dispatcher-persona.md
references-wiki:
  - ../_wiki/syntheses/morning-triage-bottleneck.md
  - ../_wiki/concepts/handoff-confidence-gap.md
informs:
  - 2-2-design-brief.md
---

# Design POV — Human-Confirmed Inline Provenance Over Auto-Dispatch

**TL;DR:** Replace opaque urgency integers with an inline 3-source provenance drawer and explicit human confirmation — never auto-dispatch crews against a 4-hour stale parts batch.

*Synthetic AI-output reference demonstrating `2-1-Design_POV.template.md`.*

## Our position

- **User:** [Lead Shift Dispatcher](../01_understand/1-2-lead-dispatcher-persona.md) clearing 38 overnight tickets before the 07:15 rollout.
- **Need:** Verify contract SLA coverage and depot parts stock in one glance without 6–9 cross-tool tab switches ([JTBD](../01_understand/1-3-morning-triage-jtbd.md)).
- **Insight:** Dispatchers override 71% of legacy urgency scores not out of resistance to AI, but because 4-hour inventory batch lag causes 64% of weekly reassignments — hiding the underlying records forces manual verification anyway ([bottleneck synthesis](../_wiki/syntheses/morning-triage-bottleneck.md)).

## What we reject (and why)

- **Rejected direction:** Unattended auto-dispatch for scores > 75 ([stakeholder thread](../_wiki/sources/2026-10-03-ops-handoff-channel.md)). Under a 4-hour ERP batch window, automating dispatch automates 90-minute empty-parts van runs.

## Non-goals

- Predicting multi-week spare-parts procurement reorder quantities.
- Removing human sign-off on high-severity outage dispatches.
