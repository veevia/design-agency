---
title: "Build Test Plan — Exception Triage & Offline Map Slice"
type: test-plan
status: accepted
project: synthetic-field-ops
tenant: internal
synthetic-reference: true
loop-phase: build
owner: Example QA Lead
created: 2026-10-12
informed-by:
  - ../02_design/2-3-product-prd.md
  - ../02_design/2-4-design-handoff.md
informs:
  - ../04_learn/4-1-evidence-brief.md
---

# Build Test Plan — Exception Triage & Offline Map Slice

**TL;DR:** Verify deterministic browser filter transitions, zero external network leaks, WebGL-disabled map fallback, and WCAG 2.2 AA compliance before any participant session.

*Synthetic AI-output reference demonstrating `3-1-Build_test-plan.template.md`.*

## Automated browser & build gates

1. **Authority & token gate:** `resolve_design_authority.py 01_Project-Hubs/synthetic-field-ops/03_build` resolves `01_Project-Hubs/synthetic-field-ops/03_build/DESIGN.md`, and `verify-design-tokens.mjs` passes.
2. **Filter & unhappy-path transitions:** `check-sample.py --sample tray` verifies initial rows (`2`), filtered exception (`1`), empty/no-results (`0`), and one-click recovery (`2`) with `external_requests == 0`.
3. **Geospatial & non-WebGL fallback:** `check_map_architecture.py` confirms zero React imports in `map-engine/` and `check-sample.py --sample map` verifies both WebGL rendering and accessible text-list fallback.
4. **SHA-256 outcome receipt:** Bound to [`triage-slice-receipt.json`](triage-slice-receipt.json) via `outcome_receipt.py`.

## Rollback trigger

- Block participant testing if any external request fires, if keyboard/Escape focus traps occur, or if non-WebGL list fallback fails to render all site coordinates.

## Non-goals

- Load-testing backend database throughput (all fixtures are local synthetic files per [`synthetic-field-ops-0001`](../01_understand/decisions/0001-local-synthetic-fixtures.md)).
