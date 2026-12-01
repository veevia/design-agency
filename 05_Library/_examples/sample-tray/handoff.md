---
type: design-handoff
status: synthetic-example
owner: Example build lead
loop-phase: build
informed-by: brief.md
informs: outcome.md
---

# Sample tray: engineering handoff

**TL;DR:** Render the two local records, keep the filter keyboard-accessible and verify all four transitions before requesting a review.

The [brief](brief.md) defines the task. The [starter](../../_starters/next-tailwind/README.md) implements
it with a labeled native select, a live count and a reset button. Use the same state words in the
control, rows and tests. No network request or loading indicator is needed for two bundled records.

| Step | Action | Expected result |
|---|---|---|
| Open | Load the tray | Folded card and Blank tile; 2 items shown |
| Filter | Select Needs review | Only Blank tile; 1 item shown |
| Empty | Select Released | 0 items shown; explanatory text and Show all items |
| Recover | Activate Show all items | Filter returns to All items; both records reappear |

Non-goals: account access, a live intake feed and saving the selection between visits.
If recovery loses either row, stop the handoff and return it to the build lead. A passing browser
check qualifies this fixture, not a deployment. Record the distinction in the [outcome](outcome.md).
