---
title: "Design Handoff — Exception Triage Queue & Map View"
type: handoff
status: accepted
project: synthetic-field-ops
tenant: internal
synthetic-reference: true
loop-phase: design
owner: Example Experience Designer
created: 2026-10-11
informed-by:
  - 2-3-product-prd.md
informs:
  - ../03_build/3-1-test-plan.md
---

# Design Handoff — Exception Triage Queue & Map View

**TL;DR:** Build on [`03_build/DESIGN.md`](../03_build/DESIGN.md) and `@design-agency/component-library/field-ops` with neutral confirmed rows, explicit conflict provenance, keyboard/Escape unwind, and four verified unhappy-path states.

*Synthetic AI-output reference demonstrating `2-4-Design_handoff.template.md`.*

## Visual authority & shared components

- **Governing `DESIGN.md`:** [`01_Project-Hubs/synthetic-field-ops/03_build/DESIGN.md`](../03_build/DESIGN.md) (verified via `resolve_design_authority.py`).
- **Component library:** `@design-agency/component-library` (`QueueToolbar`, `ResponsiveTable`, `EvidenceTag`, `HumanReviewGate`, `EmptyState`, `StateNotice`) + system profile `field-ops`.
- **Geospatial companion:** `05_Library/_starters/fde-map-vite/` (`MapEngine` + mobile `vaul` drawer + non-WebGL list fallback).

## Screen state matrix

| State | Trigger | Exact UI copy (`content-writing`) | Recovery / primary action |
|---|---|---|---|
| **Default (`Unconfirmed`)** | Initial load | `"38 requests · 8 unconfirmed"` · `"Parts sync: 04:00 (2h 30m ago)"` | `"Confirm Site C Crew"` or `"Reroute to Backup Depot"` |
| **No-results filter** | Filter returns 0 rows | `"No requests match this review state."` | `"Show all requests"` button |
| **Empty queue** | All 38 items confirmed | `"All 38 overnight requests confirmed. Next batch arrives at 14:00."` | `"Export morning manifest"` |
| **Sync error** | Parts feed stale > 8h | `"Depot parts feed is 8h+ old. Confirm stock by radio before rolling crew."` | `"Copy depot radio checklist"` |

## Accessibility & viewport contract

- Zero horizontal overflow at `320px`, `1366×768`, and `1440×900`.
- Visible `2px` focus ring (`--color-focus-ring`), `44×44px` minimum touch targets, `Escape` closes open detail drawer and returns focus to the triggering row button.

## Non-goals

- Custom inline hex colors or unbundled CDN fonts/workers.
