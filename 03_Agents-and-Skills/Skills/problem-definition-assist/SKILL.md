---
name: problem-definition-assist
title: Route a framing need to the right atomic module
status: stable
description: Thin router for the Identify-phase framing modules — given a framing need, picks exactly one of problem-statement-builder, pain-point-mapper, hmw-opportunity-generator, or hypothesis-creator, never a 4-in-1 bundle. Use when a team must move from evidence to a framed, testable bet and the owning step is not yet chosen, or a subagent must be dispatched to exactly one framing capability; when someone is unsure whether they need a problem statement, a pain map, an HMW, or a hypothesis, asks which framing step owns where they are, or wants to sequence statement → pains → HMW → hypothesis — even phrased as "we have findings and JTBDs, what's next?" without naming a router. Load in Identify before loading any one module.
metadata:
  phase: Identify
  duration: minutes (a routing decision)
  title: Route a framing need to the right atomic module
  status: stable
  kind: router
  routes_to:
  - problem-statement-builder
  - pain-point-mapper
  - hmw-opportunity-generator
  - hypothesis-creator
  contract-exempt: Router — selects an atomic framing module; produces a routing decision, not a file artifact.
  when_to_load:
  - A framing need arrives and the right step (statement / pains / HMW / hypothesis) is not yet chosen
  - A subagent must be dispatched to exactly one framing capability
  applies-to: framing step selection, module routing
---

# Problem-Definition Router

**TL;DR:** Pick the one framing module the current step needs — `problem-statement-builder`,
`pain-point-mapper`, `hmw-opportunity-generator`, or `hypothesis-creator` — so a caller loads one
atomic job, not a 4-in-1 bundle.

## Overview

Routes a framing need to exactly one of the four atomic Identify modules — statement, pains, HMW, or hypothesis —
instead of loading a 4-in-1 bundle. It matters because atomicity keeps each step's context clean and the bet
converging; bundling all four scatters the team and breaks the statement → pains → HMW → hypothesis sequence.

## When to use

- A framing need is stated and you must choose the owning module before doing work.
- A subagent needs to be dispatched to exactly one framing capability.

## When NOT to use

- You already know the step — load the module directly.
- Evidence does not exist yet — go back to Understand (`survey-analytics`, `jtbd-creator`).
- You need to scope the whole engagement — that is `engagement-scoping-assist`.

## Method (steps)

1. **Confirm the inputs exist.** Framing needs evidence — point at the findings/JTBDs upstream.
2. **Classify the step:** state the problem, map the pains, open the opportunity, or form the hypothesis.
3. **Route** to the single owning module and pass its input contract.
4. **Sequence, do not bundle.** The natural order is statement → pains → HMW → hypothesis; route to one
   at a time.
5. **Record every in-scope route with one valid Traffic Light.** Tag ≥3
  `observed`/`reported`/`assumed` claims, name the **owner**, and **set aside** the modules you did not
  route to. The light carries owner + numeric trigger + expiry/revisit + captured dissent. A true
  route-away near miss abstains from the framing cluster and carries no framing light.
6. **Name the next framing handoff without loading it.** Statement → `pain-point-mapper`; pains →
  `hmw-opportunity-generator`; HMW → `hypothesis-creator`; a prioritization near miss routes to
  `prioritization-alignment-assist` or `pathfinder-prioritizer`.

## Heuristics

- **H1 understand-before-solution** — framing follows evidence, never precedes it.
- **H3 convergence** — the chain converges to one bet, not a list.
- **H18 traffic-light `[GATE]`** — the route closes with one light (yellow → trigger + expiry).
- **H21 handoff sufficiency** — the chosen module gets its full input contract.

## Worked example

Need: *"We have n=9 survey findings; turn them into a bet."* (de-identified CPG/beverage operator).
Route order: **`problem-statement-builder`** (the signal-to-action gap) → **`pain-point-mapper`** (per
role) → **`hmw-opportunity-generator`** → **`hypothesis-creator`**. 🟢 Route logged: framing track,
owner = design lead; one module at a time.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "Just load all four framing modules at once" | Loading the whole set defeats atomicity and bloats context; route to one module per step. |
| "We can frame the problem before the research lands" | A statement built off no findings is a guess; send the caller back to Understand until evidence exists. |
| "Let's jump straight to the hypothesis" | Skipping to a bet before a single problem statement scatters the team; enforce statement → pains → HMW → hypothesis order. |
| "Routing is overhead, the team knows the step" | An unrecorded route lets two people work different steps; log the route with one light so the sequence is explicit. |

## Red Flags

- More than one framing module loaded for a single step
- A framing module dispatched with no upstream findings cited
- The hypothesis step started before a problem statement exists
- No traffic-light recorded on the routing decision

## Verification

- [ ] Exactly 1 module is selected per step (count the route output)
- [ ] The chosen module received its full input contract
- [ ] Upstream evidence is present before routing (grep for finding IDs / JTBDs)
- [ ] ≥3 evidence tags are present; every in-scope route has one valid light and every route-away has none
- [ ] The immediate next handoff is named but not loaded in the current step

## Failure modes

- **Bundling all four.** Loading the whole set defeats atomicity — route to one module per step.
- **Framing with no evidence.** A statement off no findings is a guess — send back to Understand first.
- **Skipping convergence.** Jumping to hypotheses before a single problem statement scatters the bet —
  enforce statement → pains → HMW → hypothesis order.

## Eval signals

How you know it worked: (1) exactly 1 module selected per step; (2) the module received its full input
contract; (3) the route carries one light. A route with no upstream evidence, or that loads >1 module,
**fails** — re-route from the evidence.

## Output format

```markdown
## Framing Route — <need>
- Step: statement | pains | HMW | hypothesis
- Module: <slug>  ·  Input contract passed: <what it reads>
- Decision: 🟢/🟡/🔴 <rationale>
```

## Micro-decisions

The small judgment calls that serve the problem-frame schema (people-problem-context model from the canonical Brief template):

- **The frame names people + problem + context before any solution** — Understand before solve. `[observed]`
- **Scope-in and scope-out are both filled** — an empty scope-out is scope creep on day 1. `[reported]`
- **The frame is falsifiable** — it states what evidence would change it. `[assumed: method]`

## Related skills

- problem-statement-builder · pain-point-mapper · hmw-opportunity-generator · hypothesis-creator — the modules
- engagement-scoping-assist — when the need is to scope the whole engagement
- jtbd-creator — the upstream job model framing consumes
- **Framework:** evidence-tagging + house-principles (#2 solve the right problem first) — framing follows evidence.
- **Template / Library:** [`../../references/templates/1-0-Understand_problem-frame.template.md`] · `optional companion skill: how-might-we`
