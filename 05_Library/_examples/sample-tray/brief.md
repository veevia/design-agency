---
type: design-brief
status: synthetic-example
owner: Example design lead
loop-phase: design
informed-by: ../../_starters/next-tailwind/src/app/sample-items.json
informs: handoff.md
---

# Sample tray: design brief

**TL;DR:** Let a reviewer find the one item that needs attention without losing the other item in the tray.

This is a fictional AI-output reference. The [fixture](../../_starters/next-tailwind/src/app/sample-items.json)
contains two invented objects. It is not anonymized customer data.

| From the fixture | Design implication |
|---|---|
| One folded card is ready; one blank tile needs review. `[observed: fixture contents only]` | Offer a review-state filter and state the number of matches. |
| No record is released. `[observed: fixture contents only]` | Keep an empty result distinct from an error and offer a way back. |
| A reviewer will understand “Needs review.” `[assumed]` | Cheapest test: invite a participant to find the item without naming the filter. No participants have been recruited. |

## Acceptance and boundaries

From two visible rows, selecting **Needs review** leaves only **Blank tile**. Selecting **Released** shows
zero items; one action restores both. The [handoff](handoff.md) defines how to check these transitions.

Non-goals: changing a review state, tracking a real person, collecting telemetry or deploying a service.
No sponsor has approved this example. In a fork, the design lead owns the decision to request user testing.
