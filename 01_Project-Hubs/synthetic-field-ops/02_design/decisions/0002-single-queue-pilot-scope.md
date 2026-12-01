---
type: decision
schema_version: decision-record/v2
record_type: pdr
id: synthetic-field-ops-0002
status: accepted
light: yellow
owner: Example Product Owner
decided_by: Example Product Owner
consultation: invited
created: 2026-10-10
updated: 2026-11-30
trigger: 5-dispatcher moderated usability test confirms >=90% parts-conflict catch rate and <=15 min total queue completion
expiry: 2027-03-31
---
# synthetic-field-ops-0002 — Pilot human-confirmed inline triage at one depot before any auto-dispatch

**TL;DR:** Ship human-confirmed inline triage at one depot first and hold auto-dispatch until 5-user testing passes by 2027-03-31.

## Decision

We will ship human-confirmed one-click triage with inline 3-source provenance for the single-depot pilot and defer unattended auto-dispatch until warehouse inventory sync is real-time and moderated testing meets the trigger.

## Options

| Option | User / business benefit | Cost / risk |
|---|---|---|
| A — Unattended auto-dispatch above score 75 | Zero dispatcher clicks on high-score items | 4-hour batch lag causes 90-minute empty-parts crew trips |
| B — Human-confirmed inline provenance (chosen) | Cuts tab switching from 6–9 to 0 while catching parts conflicts | Keeps a ~20-second human review per exception ticket |

## Evidence

- 71% legacy score override rate and 64% parts-mismatch share of reassignments ([telemetry source](../../_wiki/sources/2026-10-02-queue-telemetry-doc.md)).
- 4-hour ERP parts sync batch constraint ([stakeholder thread](../../_wiki/sources/2026-10-03-ops-handoff-channel.md)).

## Affected outcomes

- Improves: dispatcher trust, exception verification speed, and first-trip fix rate.
- Accepts: human confirmation remains required on every crew assignment in v1.

## Consultation

- Invited: Dispatch Operations Lead, Platform Engineering Lead, Operations Director.
- Material dissent: Operations Director preferred immediate auto-dispatch above score 75, agreed to hold pending the `2027-03-31` pilot trigger.

## Review trigger

Review when 5 moderated dispatcher sessions complete on the v1 prototype or on `2027-03-31`, whichever comes first.
