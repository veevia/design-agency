---
type: decision
schema_version: decision-record/v2
record_type: adr
id: synthetic-field-ops-0001
status: accepted
light: green
canonical: false
owner: Example FDE Lead
decided_by: Example FDE Lead
consultation: solo
created: 2026-10-07
updated: 2026-10-07
---
# synthetic-field-ops-0001 — Bundle offline synthetic fixtures with zero external runtime calls

**TL;DR:** Bundle all reference data and fonts locally and enforce zero external requests in browser verification.

## Context

Reference prototypes in `design-agency` are cloned and evaluated across air-gapped developer machines and CI environments where external APIs, fonts, or live customer endpoints are unavailable and prohibited by privacy rules.

## Alternatives

| Option | Benefit | Cost / risk |
|---|---|---|
| A — Live mock API or hosted CDN tiles/fonts | Realistic network latency | Breaks offline builds, leaks viewer telemetry, risks credential drift |
| B — Local JSON/GeoJSON/PMTiles fixtures + system fonts | Deterministic offline verification, zero network egress | Requires explicit simulated loading/error state toggles for testing |

## Decision

We will bundle all reference data as local `"provenance": "synthetic"` fixtures with system/vendored fonts and assert `external_requests == 0` in browser QA checks.

## Consequences

- Easier: deterministic Playwright verification anywhere with zero credentials.
- Harder: latency and network-failure states must be exercised via explicit local state controls.

## Consultation

- Solo architectural baseline for the synthetic reference hub (`Example FDE Lead`).
- Material dissent: none recorded.

## Reversal condition

Reopen this ADR only inside a private fork when an authorized staging backend is provisioned under customer-approved security controls. Roll back by restoring local fixture imports.
