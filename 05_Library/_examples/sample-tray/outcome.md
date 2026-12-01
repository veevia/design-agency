---
type: evidence-brief
status: synthetic-example
owner: Example verification lead
loop-phase: learn
informed-by: handoff.md
---

# Sample tray: outcome receipt

**TL;DR:** A browser can prove the four filter transitions; it cannot tell you whether the labels help a person finish a review.

| Receipt field | Worked example |
|---|---|
| Artifact and scope | [Sample tray](../../_starters/next-tailwind/README.md), two invented records only |
| Input and expected result | [Handoff](handoff.md), initial list → one matching row → empty → restored list |
| Checker | [Local browser check](../../../06_Engine/workbench/check-sample.py); it returns its measured counts or exits with an error |
| Observed fixture result | [Browser receipt](verified.json): `initial: 2, needs_review: 1, released: 0, restored: 2`; zero external requests. This measures the synthetic fixture, not a person. |
| Not measured | Task time, user comprehension, accessibility with assistive technology and production reliability |
| Human decision | Pending. The verification lead may request a moderated session; the agent cannot grant approval. |

In a private workspace, attach the actual checker output to the artifact that was tested. If a
transition fails, record the failed step and return the slice to Build. Do not retain a passing
example as substitute evidence. No customer research, quotes or release sign-off underlie this example.
