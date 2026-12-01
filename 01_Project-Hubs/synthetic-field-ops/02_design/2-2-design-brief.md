---
title: "Design Brief — Exception-First Triage Queue & Provenance Drawer"
type: brief
status: accepted
project: synthetic-field-ops
tenant: internal
synthetic-reference: true
loop-phase: design
owner: Example Design Lead
created: 2026-10-09
informed-by:
  - 2-1-design-pov.md
references-wiki:
  - ../_wiki/syntheses/morning-triage-bottleneck.md
informs:
  - 2-3-product-prd.md
---

# Design Brief — Exception-First Triage Queue & Provenance Drawer

**TL;DR:** Build an exception-first triage queue that isolates unconfirmed tickets and shows contract, intake, and sync-stamped parts evidence inline to cut morning triage under 15 minutes.

*Synthetic AI-output reference demonstrating `2-2-Design_brief.template.md`.*

## 1-Liner Why Statement

> **We believe** morning shift dispatchers deserve transparent, timestamped parts and contract evidence beside every suggested priority so they can commit crews in seconds without risking an empty-van trip.

## Hypothesis & target outcomes

- **If** we filter the queue to unconfirmed exceptions by default, keep normal rows neutral (`ui-design-laws`), and display the 3 backing records (`intake`, `contract`, `parts sync age`) inline,
- **Then** median triage time for 38 overnight tickets will drop from 42 minutes to ≤ 15 minutes while keeping parts-related reassignments ≤ 2.0/week (`[assumed]` — tested via [`3-1-test-plan.md`](../03_build/3-1-test-plan.md)).

## Disagreement on the record

- Operations Director initially favored unattended auto-dispatch above score 75; after reviewing the 4-hour batch lag evidence with [Platform Engineering](../stakeholders/platform-engineering-lead.md) and [Dispatch Operations](../stakeholders/dispatch-operations-lead.md), pilot scope is human-confirmed one-click dispatch ([PDR `synthetic-field-ops-0002`](decisions/0002-single-queue-pilot-scope.md)).

## Non-goals

- Real-time ERP warehouse streaming integration in Sprint 1.
- Mobile technician field-completion forms.
