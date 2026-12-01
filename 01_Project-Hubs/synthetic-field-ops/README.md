---
title: "Relay Field Dispatch (Synthetic Reference Hub)"
type: project
status: active
tenant: internal
synthetic-reference: true
loop-phase: learn
project: synthetic-field-ops
owner: Example FDE Lead
created: 2026-11-30
tags: [type/project, project/synthetic-field-ops, tenant/internal, status/active, loop/learn, synthetic/reference]
---

# Relay Field Dispatch (Synthetic AI-Output Reference Hub)

**TL;DR:** Fictional end-to-end FDE reference hub demonstrating canonical AI outputs across W1–W5 with zero real customer data.

> **Owner:** Example FDE Lead
> **Goal:** Cut morning equipment-request triage from 42 minutes to under 15 minutes per shift without increasing misrouted site dispatches.
> **Current phase:** Learn

> [!IMPORTANT]
> **Synthetic provenance:** Every person, site, metric, quote, and fixture in `synthetic-field-ops` is newly invented as a formatting and contract reference for AI agents. Do not cite these numbers as real benchmark evidence; start a fresh hub (`agency.py hub new <slug>`) for real engagements.

## Reference artifact map

| Loop phase | Canonical AI-output references in this hub |
|---|---|
| **Intake & Wiki** | [`00_context_intake/`](00_context_intake/README.md) (`call`, `doc`, `channel` samples) → [`_wiki/`](_wiki/index.md) (`sources`, `entities`, `concepts`, `syntheses`) |
| **W1 — Understand** | [`1-0-dispatch-problem-frame.md`](01_understand/1-0-dispatch-problem-frame.md) · [`1-1-dispatch-research-report.md`](01_understand/1-1-dispatch-research-report.md) · [`1-2-lead-dispatcher-persona.md`](01_understand/1-2-lead-dispatcher-persona.md) · [`1-3-morning-triage-jtbd.md`](01_understand/1-3-morning-triage-jtbd.md) · [`1-4-morning-triage-journey.md`](01_understand/1-4-morning-triage-journey.md) · [`decisions/0001-local-synthetic-fixtures.md`](01_understand/decisions/0001-local-synthetic-fixtures.md) |
| **W2 — Design** | [`2-1-design-pov.md`](02_design/2-1-design-pov.md) · [`2-2-design-brief.md`](02_design/2-2-design-brief.md) · [`2-3-product-prd.md`](02_design/2-3-product-prd.md) · [`2-4-design-handoff.md`](02_design/2-4-design-handoff.md) · [`decisions/0002-single-queue-pilot-scope.md`](02_design/decisions/0002-single-queue-pilot-scope.md) |
| **W3 — Build** | [`3-1-test-plan.md`](03_build/3-1-test-plan.md) · [`DESIGN.md`](03_build/DESIGN.md) · [`triage-slice-receipt.json`](03_build/triage-slice-receipt.json) |
| **W4 — Learn** | [`4-1-evidence-brief.md`](04_learn/4-1-evidence-brief.md) · [`4-2-sprint-retro.md`](04_learn/4-2-sprint-retro.md) |
| **Stakeholders** | [`stakeholders/dispatch-operations-lead.md`](stakeholders/dispatch-operations-lead.md) · [`stakeholders/platform-engineering-lead.md`](stakeholders/platform-engineering-lead.md) |

## Phase gates

| Gate | Question | Light | Owner | Evidence |
|---|---|---|---|---|
| Understand → Design | Problem space understood well enough to design against? | 🟢 | Example FDE Lead | [`1-1-dispatch-research-report.md`](01_understand/1-1-dispatch-research-report.md) |
| Design → Build | PRD reviewed, scope and non-goals locked, rollback trigger named? | 🟢 | Example Product Owner | [`2-3-product-prd.md`](02_design/2-3-product-prd.md) |
| Build → Learn | Shippable to a representative test audience, with a test plan? | 🟢 | Example QA Lead | [`3-1-test-plan.md`](03_build/3-1-test-plan.md), [`triage-slice-receipt.json`](03_build/triage-slice-receipt.json) |
| Learn → Next | Forward path chosen with evidence: iterate, ship wider, pivot or stop? | 🟡 | Example Product Owner | [`4-1-evidence-brief.md`](04_learn/4-1-evidence-brief.md) — Trigger: 5-participant moderated comprehension check; Expiry: 2027-03-31 |
