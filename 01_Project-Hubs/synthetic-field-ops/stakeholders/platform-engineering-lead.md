---
title: "Platform Engineering Lead (Synthetic Stakeholder)"
type: stakeholder
project: synthetic-field-ops
tenant: internal
synthetic-reference: true
owner: Example FDE Lead
references-wiki:
  - ../_wiki/entities/triage-console.md
  - ../_wiki/sources/2026-10-03-ops-handoff-channel.md
---

# Platform Engineering Lead (Synthetic Stakeholder)

**TL;DR:** Owns the Relay queue and warehouse sync pipelines and requires human-in-the-loop confirmation while inventory sync runs on a 4-hour batch schedule.

## Verbatim position

> "Depot parts counts sync every 4 hours, not real-time. Auto-dispatching without human confirmation will dispatch vans to depots with 0 replacement parts whenever evening crews use the last unit." [reported | [channel thread](../_wiki/sources/2026-10-03-ops-handoff-channel.md)]

## Constraints surfaced

- Warehouse ERP batch interval remains 4 hours for the next two quarters; exposing `last_synced_at` timestamps inline is feasible in 1 sprint.
