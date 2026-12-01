---
title: "Product PRD — Relay Exception Triage Slice (v1)"
type: prd
status: accepted
light: green
project: synthetic-field-ops
tenant: internal
synthetic-reference: true
loop-phase: design
owner: Example Product Owner
created: 2026-10-10
informed-by:
  - 2-2-design-brief.md
references-personas:
  - ../01_understand/1-2-lead-dispatcher-persona.md
references-wiki:
  - ../_wiki/entities/triage-console.md
  - ../_wiki/syntheses/morning-triage-bottleneck.md
informs:
  - 2-4-design-handoff.md
  - ../03_build/3-1-test-plan.md
---

# Product PRD — Relay Exception Triage Slice (v1)

**TL;DR:** Dispatchers can filter overnight requests by confirmation state, inspect timestamped contract and parts provenance inline, and confirm or reroute a crew in one keyboard-accessible view.

*Synthetic AI-output reference demonstrating `2-3-Design_PRD.template.md`.*

## Functional requirements

| ID | Requirement | Acceptance check |
|---|---|---|
| `REQ-01` | Render overnight queue with explicit review-state filter (`All`, `Unconfirmed`, `Confirmed`, `Rerouted`) and live count status | Selecting a filter updates visible rows and `role="status"` count deterministically |
| `REQ-02` | Reserve semantic warning/error color strictly for conflicting or unconfirmed exception rows; keep confirmed rows neutral | `0` colored status badges on normal/confirmed rows (`ui-design-laws`) |
| `REQ-03` | Display inline 3-source provenance (`Intake call`, `Service contract`, `Depot parts + sync timestamp`) for each unconfirmed ticket | All 3 sources + sync age visible without opening a second browser tab |
| `REQ-04` | Support complete unhappy paths (`empty` queue, `no-results` filter with one-click reset, `error` banner with fallback manual export) | Reset action restores full queue in 1 click; `Escape` closes detail drawer |

## Guardrails & rollback trigger

- **Primary target:** Time to triage 8 conflicting tickets ≤ 6 minutes in moderated testing (vs. 28-minute baseline, [research report](../01_understand/1-1-dispatch-research-report.md)).
- **Counter-metric (guardrail):** Misrouted parts dispatches must not exceed baseline; `0` unattended dispatches permitted.
- **Rollback trigger:** Revert to manual queue view immediately if dispatcher parts-conflict detection accuracy drops below 90% in pilot testing or if `last_synced_at` timestamps fail to parse.

## Non-goals (explicit scope-out)

- Unattended auto-dispatch without human confirmation.
- Multi-depot route-optimization solver or live GPS fleet telemetry.
- Editing contract SLA terms inside the dispatch console.
