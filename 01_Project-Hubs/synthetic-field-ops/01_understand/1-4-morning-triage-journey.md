---
title: "User Journey Map — 06:30 Morning Triage Queue"
type: journey
status: accepted
project: synthetic-field-ops
tenant: internal
synthetic-reference: true
loop-phase: understand
owner: Example Design Lead
created: 2026-10-07
informed-by:
  - 1-3-morning-triage-jtbd.md
references-personas:
  - 1-2-lead-dispatcher-persona.md
references-wiki:
  - ../_wiki/syntheses/morning-triage-bottleneck.md
informs:
  - ../02_design/2-1-design-pov.md
---

# User Journey Map — 06:30 Morning Triage Queue

**TL;DR:** Adoption breaks at Stage 3 ("Verify Parts & Contract"), where hidden 4-hour sync lag turns an AI priority score into a 3.5-minute manual scavenger hunt per ticket.

*Synthetic AI-output reference demonstrating `1-4-Understand_journey-map.template.md`.*

## Scenario

At 06:30 on Tuesday, the [Lead Dispatcher](1-2-lead-dispatcher-persona.md) opens 38 overnight fault tickets and must lock crew routes before the 07:15 departure bell.

## Journey stages

| Stage | 1. Scan Overnight Queue | 2. Isolate Exceptions | 3. Verify Parts & SLA (Moment of Truth) | 4. Assign or Reroute Crew |
|---|---|---|---|---|
| **Doing** | Opens queue; scans 38 rows | Filters to 8 unconfirmed fault tickets | Alt-tabs across Ticket, Contract DB, and Depot Parts sheet (6–9 switches) | Selects depot crew or reroutes to backup site |
| **Thinking** | "How many outage faults hit overnight?" | "Score says 78, but why?" | "Did night shift use the last E9 valve after the 04:00 sync?" | "Site C has 2 in stock; safe to roll." |
| **Feeling** | Focused | Skeptical | Frustrated / pressured by 07:15 clock | Relieved once verified |
| **Pain** | Healthy and exception rows look visually similar [observed \| 2026-10-01-dispatch-interview-call] | 71% score override rate ([telemetry](../_wiki/sources/2026-10-02-queue-telemetry-doc.md)) | ~3.5 min per ticket × 8 tickets = 28 min lost ([synthesis](../_wiki/syntheses/morning-triage-bottleneck.md)) | Manual note copying into crew assignment |
| **Opportunity** | Reserve color strictly for unconfirmed/conflicting rows | Show matched record count inline | Render 3-source evidence card + sync-age conflict banner inline | One-click confirm with pre-filled provenance ref |

## Open assumptions to validate

- Showing `last_synced_at` + night-shift checkout deltas inline lets dispatchers resolve a parts conflict in ≤ 25 seconds `[assumed]` (test in W3 usability plan).

## Non-goals

- Post-dispatch GPS turn-by-turn van navigation.
