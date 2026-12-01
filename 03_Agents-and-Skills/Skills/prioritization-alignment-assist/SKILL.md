---
name: prioritization-alignment-assist
title: Route a prioritization/alignment need to the right module
status: stable
description: Thin router for the Identify-phase prioritization and alignment modules — picks exactly one of traffic-light-decider, pathfinder-prioritizer, design-pov-author, or prd-author, never a 4-in-1 bundle. Use when a framed opportunity set must become a ranked, aligned, documented plan of record and the owning artifact is not yet chosen, or a subagent must be dispatched to exactly one prioritization/alignment capability; when someone is unsure whether they need a ranking, a POV, a decision, or a PRD, asks which module owns this alignment moment, or wants to sequence prioritize → POV → decision → PRD — even phrased as "what's the right next step here?" without naming a router. Load in Identify before loading any one module.
metadata:
  phase: Identify
  duration: minutes (a routing decision)
  title: Route a prioritization/alignment need to the right module
  status: stable
  kind: router
  routes_to:
  - traffic-light-decider
  - pathfinder-prioritizer
  - design-pov-author
  - prd-author
  contract-exempt: Router — selects an atomic prioritization/alignment module; produces a routing decision.
  when_to_load:
  - A prioritization/alignment need arrives and the right artifact is not yet chosen
  - A subagent must be dispatched to exactly one prioritization/alignment capability
  applies-to: prioritization routing, alignment artifact selection
---

# Prioritization & Alignment Router

**TL;DR:** Pick the one module the alignment moment needs — `traffic-light-decider` for a decision,
`pathfinder-prioritizer` for a ranking, `design-pov-author` for the POV, `prd-author` for the spec — so
a caller loads one atomic job, not a 4-in-1 bundle.

## Overview

Routes a prioritization or alignment moment to exactly one module — decision, ranking, POV, or PRD — instead of
bundling all four. It matters because each alignment moment owns one artifact; loading the bundle locks the wrong
bet (a PRD before a ranking) and breaks the prioritize → POV → decision → PRD sequence.

## When to use

- A framed opportunity set must become a ranked, aligned, or documented plan and you must choose how.
- A subagent must be dispatched to exactly one prioritization/alignment artifact.

## When NOT to use

- You already know the artifact — load the module directly.
- Opportunities are not framed yet — go to the `problem-definition-assist` cluster.
- You need to scope the whole engagement — that is `engagement-scoping-assist`.

## Method (steps)

1. **Name the alignment moment.** A decision? a ranking? a shared POV? a build spec?
2. **Route** to the owning module: decision → `traffic-light-decider`; ranking →
   `pathfinder-prioritizer`; POV → `design-pov-author`; spec → `prd-author`.
3. **Pass the input contract** the chosen module reads.
4. **Sequence, do not bundle.** Typical order: prioritize → POV → decision → PRD.
5. **Record every in-scope route as one VALID, evidence-backed Traffic-Light decision.** Tag ≥3
  `observed`/`reported`/`assumed` claims, name the **owner**, and **set aside** unchosen modules with a
  reason. The light carries owner + numeric trigger + expiry/revisit + captured dissent; never emit a
  bare light. A true route-away near miss abstains from this cluster and carries no alignment light.
6. **Name the ordered next handoff without loading it now.** Ranking hands to `design-pov-author`; an
  approved POV/decision hands to `prd-author`; an approved PRD hands to `/build`.

## Heuristics

- **H3 convergence** — alignment converges on one ranked plan, not a wishlist.
- **H18 traffic-light `[GATE]`** — the route (and every decision it points to) closes with one light.
- **H22 business-outcome linkage** — the chosen artifact ties to a business outcome + owner.
- **H21 handoff sufficiency** — the chosen module gets its full input contract.

## Worked example

Need: *"We have HMW clusters; which do we build first and how do we align?"* (de-identified CPG/beverage
operator). Route: **`pathfinder-prioritizer`** (rank the clusters) → **`design-pov-author`** (the bet) →
**`traffic-light-decider`** (the go call) → **`prd-author`** (the spec). 🟢 Route logged: alignment
track, owner = product lead; one module at a time.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "Load the whole prioritization set at once" | Loading all four defeats atomicity and bloats context; route to one module per alignment moment. |
| "Let's write the PRD first to save time" | Writing the spec before the ranking locks the wrong bet; enforce prioritize → POV → decision → PRD order. |
| "We can align before opportunities are framed" | Aligning on nothing is theater; send the caller back to the framing cluster first. |
| "The route doesn't need recording" | An unrecorded route lets two people align on different artifacts; close it with one light. |

## Red Flags

- More than one prioritization/alignment module loaded for one moment
- A PRD started before the ranking exists
- A routing decision made with no framed opportunities upstream
- No traffic-light on the route

## Verification

- [ ] Exactly 1 module is selected per moment (count the route output)
- [ ] The chosen module received its full input contract
- [ ] Framed opportunities are confirmed present (grep for HMW/opportunity IDs)
- [ ] ≥3 evidence tags present; modules not picked are set aside with a reason and a named owner
- [ ] Every in-scope route has one valid light; a route-away has no alignment light
- [ ] The immediate next handoff is named but not loaded in the current step

## Failure modes

- **Bundling all four.** Loading the whole set defeats atomicity — route to one per moment.
- **PRD before priority.** Writing the spec before the ranking locks the wrong bet — enforce
  prioritize → POV → decision → PRD order.
- **Routing with no opportunities.** Aligning on nothing is theater — send back to framing first.

## Eval signals

How you know it worked: (1) exactly 1 module selected per moment; (2) the module got its full input
contract; (3) the route carries one light. A route that loads >1 module, or aligns with no framed
opportunities, **fails** — re-route.

## Output format

```markdown
## Alignment Route — <need>
- Moment: decision | ranking | POV | PRD
- Module: <slug>  ·  Input contract passed: <what it reads>
- Decision: 🟢/🟡/🔴 <rationale>
```

## Micro-decisions

The small judgment calls that serve the alignment schema (surface-disagreement model from the alignment playbook):

- **Disagreement is surfaced with names before a decision closes** — silence is not consent. `[observed]`
- **Each position is captured with its reason**, so the trade-off is visible. `[reported]`
- **The decision closes with a Traffic Light + owner** — alignment is decided, not assumed. `[assumed: method]`

## Related skills

- traffic-light-decider · pathfinder-prioritizer · design-pov-author · prd-author — the modules
- problem-definition-assist — the upstream framing cluster
- engagement-scoping-assist — when the need is to scope the engagement
