---
name: strategy-assist
title: Route a strategy need to the right atomic module
status: stable
description: Thin router for the Identify-phase strategy modules — picks exactly one of flywheel-mapper, known-unknown-mapper, or concept-creator, never a 3-in-1 bundle. Use when a framed, prioritized bet must become a strategic frame — a growth loop, an uncertainty map, or a concept — and the owning module is not yet chosen, or a subagent must be dispatched to exactly one strategy capability; when someone is unsure whether they need a flywheel, a known-unknown map, or a concept, asks which strategy module fits the question, or wants to tell a compounding-loop question from a what-don't-we-know one — even phrased as "what strategic frame comes next?" without naming a router. Load in Identify before loading any one module.
metadata:
  phase: Identify
  duration: minutes (a routing decision)
  title: Route a strategy need to the right atomic module
  status: stable
  kind: router
  routes_to:
  - flywheel-mapper
  - known-unknown-mapper
  - concept-creator
  contract-exempt: Router — selects an atomic strategy module; produces a routing decision.
  when_to_load:
  - A strategy need arrives and the right frame (flywheel / known-unknown / concept) is not yet chosen
  - A subagent must be dispatched to exactly one strategy capability
  applies-to: strategy routing, frame selection
---

# Strategy Router

**TL;DR:** Pick the one strategy module the moment needs — `flywheel-mapper` for the growth loop,
`known-unknown-mapper` for the uncertainty map, `concept-creator` for a concept — so a caller loads one
atomic job, not a 3-in-1 bundle.

## Overview

Routes a strategy question to exactly one frame — flywheel, known-unknown map, or concept — instead of a 3-in-1
bundle. It matters because the wrong frame misleads (a flywheel when the question is "what don't we know"); matching
one frame to the question keeps strategy converging on a single, evidence-grounded bet.

## When to use

- A framed, prioritized bet must become a strategic frame and you must choose which.
- A subagent must be dispatched to exactly one strategy capability.

## When NOT to use

- You already know the frame — load the module directly.
- The bet is not framed/prioritized — go to the framing/prioritization clusters.
- You need a build spec — that is `prd-author`.

## Method (steps)

1. **Name the strategy question.** Compounding loop? what we don't know? or a concrete concept?
2. **Route** to the owning module: loop → `flywheel-mapper`; uncertainty → `known-unknown-mapper`;
   concept → `concept-creator`.
3. **Pass the input contract** the chosen module reads.
4. **Do not bundle.** Route to one module per question.
5. **Record every in-scope route with one valid Traffic Light.** Tag ≥3
  `observed`/`reported`/`assumed` claims, name the **product owner who funds the next learning test**,
  and set aside unchosen modules. The light carries owner + numeric trigger + expiry/revisit + captured
  dissent. A route-away for an unframed/unprioritized bet abstains and carries no strategy light.
6. **Name the ordered next handoff without loading it.** A concept or uncertainty map returns to the
  product owner for the next learning test; a committed strategic frame hands to `prd-author`.

## Heuristics

- **H3 convergence** — strategy converges on one frame at a time.
- **H18 traffic-light `[GATE]`** — the route closes with one light.
- **H22 business-outcome linkage** — the chosen frame ties to an outcome.
- **H21 handoff sufficiency** — the chosen module gets its full input contract.

## Worked example

Need: *"How does the action-bearing alert compound into a broader risk-intelligence advantage?"*
(de-identified CPG/beverage operator). Route: **`flywheel-mapper`** (the detect→act→learn loop). A
known-unknown map is **not** chosen here — the question is about compounding, not uncertainty. 🟢 Route
logged: strategy track, owner = product lead.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "Run all three strategy frames together" | Loading the whole set defeats atomicity; route to one frame per strategy question. |
| "We can map strategy before picking the bet" | Framing strategy off no prioritized bet floats free; send the caller back to prioritization first. |
| "A flywheel fits any strategy question" | A flywheel when the question is "what don't we know" misleads; match the frame to the actual question. |
| "Just pick a frame, it doesn't matter which" | The wrong frame answers the wrong question; classify loop vs uncertainty vs concept before routing. |

## Red Flags

- More than one strategy frame loaded for one question
- A strategy frame built with no prioritized bet upstream
- A flywheel chosen for an uncertainty question (or vice versa)
- No traffic-light recorded on the route

## Verification

- [ ] Exactly 1 frame is selected per question (count the route output)
- [ ] The chosen module received its full input contract
- [ ] A prioritized bet is confirmed present upstream (grep for the bet ID)
- [ ] ≥3 evidence tags are present and the product owner for the next learning test is named
- [ ] Every in-scope route has one valid light; a route-away has no strategy light

## Failure modes

- **Bundling all three.** Loading the whole set defeats atomicity — route to one frame per question.
- **Strategy with no bet.** Framing strategy off no prioritized bet floats — send back to prioritization.
- **Wrong frame for the question.** A flywheel when the question is "what don't we know" misleads —
  match the frame to the question.

## Eval signals

How you know it worked: (1) exactly 1 module selected per question; (2) the module got its full input
contract; (3) the route carries one light. A route that loads >1 module, or frames strategy off no bet,
**fails** — re-route.

## Output format

```markdown
## Strategy Route — <need>
- Question: loop | uncertainty | concept
- Module: <slug>  ·  Input contract passed: <what it reads>
- Decision: 🟢/🟡/🔴 <rationale>
```

## Micro-decisions

The small judgment calls that serve the strategy schema (long-term-goal model from the canonical sprint practice):

- **The long-term goal is optimistic but grounded** — a 2-year north star the work ladders to. `[observed]`
- **Sprint questions convert the goal into the riskiest unknowns** to answer first. `[reported]`
- **Each bet names what would make us abandon it** — a strategy with no kill condition is a wish. `[assumed: method]`

## Related skills

- flywheel-mapper · known-unknown-mapper · concept-creator — the modules
- pathfinder-prioritizer — supplies the prioritized bet
- prd-author — when the need is a build spec
- **Framework:** house-principles (#1 have a POV) + traffic-light — the route closes with one light.
- **Template / Library:** `../../../00_README/_frameworks/house-principles.md` · `optional companion skill: assumption-mapping`
