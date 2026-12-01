# synthetic-field-ops — wiki index

Auto-derived from `index.jsonl` by `06_Engine/retrieval/build-wiki-index.py`. Edit the source pages, not this file.

**Pages:** 7  |  **Last built:** 2026-11-30

## Current loop phase

**Phase:** Learn
Source: [hub overview](../README.md); phase is not inferred from page counts.

## concept (1)

| Page | TL;DR | Updated |
|---|---|---|
| [`concepts/handoff-confidence-gap.md`](concepts/handoff-confidence-gap.md) — Handoff Confidence Gap | An AI recommendation saves zero time when the human accountable for a 90-minute crew roll must still open three tools to verify its hidden inputs. | 2026-11-30 |

## entity (2)

| Page | TL;DR | Updated |
|---|---|---|
| [`entities/lead-dispatcher.md`](entities/lead-dispatcher.md) — Lead Dispatcher (Synthetic Entity) | Accountable shift coordinator who triages ~38 overnight equipment requests each morning and owns the go/no-go crew assignment decision. | 2026-11-30 |
| [`entities/triage-console.md`](entities/triage-console.md) — Relay Triage Console (Synthetic Entity) | Existing dispatch queue interface whose opaque urgency score suffers a 71% manual override rate due to 4-hour depot inventory lag. | 2026-11-30 |

## source (3)

| Page | TL;DR | Updated |
|---|---|---|
| [`sources/2026-10-01-dispatch-interview-call.md`](sources/2026-10-01-dispatch-interview-call.md) — Dispatch Lead Interviews (Synthetic Source) | Dispatchers spend 42 minutes triaging 38 overnight tickets because opaque urgency scores force 6–9 tab switches per unconfirmed item. | 2026-10-04 |
| [`sources/2026-10-02-queue-telemetry-doc.md`](sources/2026-10-02-queue-telemetry-doc.md) — Queue Telemetry Extract (Synthetic Source) | Across 14 synthetic shifts, dispatchers override 71% of opaque urgency scores and 64% of weekly reassignments stem from parts-stock mismatches. | 2026-10-04 |
| [`sources/2026-10-03-ops-handoff-channel.md`](sources/2026-10-03-ops-handoff-channel.md) — Auto-Dispatch Stakeholder Thread (Synthetic Source) | Operations leadership initially requested full auto-dispatch above score 75, while engineering and dispatch surfaced a 4-hour parts-sync lag that makes unattended dispatch unsafe. | 2026-10-04 |

## synthesis (1)

| Page | TL;DR | Updated |
|---|---|---|
| [`syntheses/morning-triage-bottleneck.md`](syntheses/morning-triage-bottleneck.md) — Morning Triage Bottleneck Synthesis | Triage takes 42 minutes not because prioritization math lags (>2 s), but because opaque scores hide 4-hour parts-sync conflicts across 3 tools. | 2026-11-30 |
