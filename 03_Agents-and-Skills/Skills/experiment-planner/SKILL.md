---
name: experiment-planner
title: Route an experiment need to the right atomic module
status: stable
description: Thin router for the Execute-phase experiment modules. Picks exactly one of mve-mvp-planner (scope the smallest experiment that tests the riskiest assumption) or poc-planner (prove a technical capability) — not a 2-in-1 bundle. Use when a risky bet must become a scoped experiment and you must choose which kind; when the riskiest assumption is human desirability or trust versus technical feasibility and the right module is not yet picked; when an assumption must be turned into the smallest experiment that tests it; or when a subagent must be dispatched to exactly one experiment-planning capability — even if they never say "MVE" or "PoC."
metadata:
  phase: Execute
  duration: minutes (a routing decision)
  title: Route an experiment need to the right atomic module
  status: stable
  kind: router
  routes_to:
  - mve-mvp-planner
  - poc-planner
  contract-exempt: Router — selects an atomic experiment module; produces a routing decision.
  when_to_load:
  - An experiment need arrives and the right module (MVE/MVP vs PoC) is not yet chosen
  - A subagent must be dispatched to exactly one experiment capability
  applies-to: experiment routing, module selection
---

# Experiment Router

**TL;DR:** Pick the one experiment module the moment needs — `mve-mvp-planner` to scope the smallest
experiment that tests the riskiest assumption, `poc-planner` to prove a technical capability — so a
caller loads one atomic job, not a 2-in-1 bundle.

## Overview

Routes an experiment need to exactly one module — `mve-mvp-planner` for a desirability/usability risk or
`poc-planner` for a technical feasibility risk. It matters because picking a PoC for a human-trust risk
proves you *can* build it while leaving *should you* untested.

## When to use

- A bet must become a scoped experiment and you must choose which kind.
- A subagent must be dispatched to exactly one experiment capability.

## When NOT to use

- You already know the module — load it directly.
- You need the eval, not the experiment scope — that is `agent-harness-eval-assist`.
- You need a full validation plan — that is `validation-planner` (Learn).

## Method (steps)

1. **Name the question the experiment answers.** A desirability/usability risk (MVE/MVP) or a technical
   feasibility risk (PoC)?
2. **Route** to the owning module: smallest-test-of-riskiest-assumption → `mve-mvp-planner`;
   can-we-build-it → `poc-planner`.
3. **Pass the complete input contract** (the riskiest assumption or capability, success measure,
  representative population/data, constraints, owner, and kill criterion).
4. **Do not bundle.** Route to one module per question.
5. **Record every in-scope route** with one valid traffic-light. A full Learn-plan route-away abstains
  from both experiment modules, names `validation-planner`, and carries no experiment light.
6. **Name the ordered next handoff without loading it.** MVE/MVP or PoC scope hands to
  `validation-planner` for the full Learn plan after its success/kill criterion is approved.
6. **Close the go/no-go with a NUMERIC kill-criterion — or carry no bare light.** *If the route closes
   with a light (🟢/🟡/🔴), it MUST carry all four fields per the workspace traffic-light-decisions
   framework: an **owner** (the experiment DRI); a **numeric** kill-criterion (the measurable line that
   stops the bet — e.g. "kill if <7/10 act on the card unaided" or "stop if p95 ≥ 2.0s"); an
   **expiry/revisit** (a date or vN/sprint); and a **captured dissent/tradeoff** (the experiment type set
   aside, with names). An experiment with no numeric kill-line can't conclude — never emit a bare light.*

## Heuristics

- **H6 simplest-pattern** — the smallest experiment that retires the risk is chosen.
- **H11 eval-as-spec** — the experiment carries a success measure (define good first).
- **H18 traffic-light `[GATE]`** — the route closes with one light.
- **H21 handoff sufficiency** — the chosen module gets its full input contract.

## Worked example

Need: *"Will reviewers act on a stated card action without re-checking?"* (de-identified CPG/beverage
operator). This is a desirability/usability risk → route to **`mve-mvp-planner`** (a wizard-of-oz Action
Card on 10 cases). A PoC is **not** chosen — the technical build is trivial; the risk is human trust. 🟢
Route logged: experiment track, owner = product lead.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "Just load both experiment modules" | Loading the whole set defeats atomicity; route to one module per question. |
| "Prove we can build it and we're done" | Proving you can build it doesn't answer whether you should; route human-trust risks to the MVE. |
| "We'll define success once we see results" | An experiment with no success measure can't conclude; pass the success measure into the module up front. |
| "The riskiest assumption is obvious enough" | An unnamed assumption hides what the test must retire; state the one riskiest assumption first. |

## Red Flags

- Both experiment modules loaded for one question
- A PoC chosen for a desirability or human-trust risk
- An experiment routed with no success measure attached
- The route closes without a traffic-light

## Verification

- [ ] Exactly 1 module is selected per question — count the modules routed
- [ ] The module received a success measure in its input contract — grep for the measure
- [ ] Risk type (desirability vs feasibility) matches the chosen module
- [ ] The route decision carries one traffic-light
- [ ] If the route closes with a light, it is provenance-valid: owner + a NUMERIC kill-criterion + an expiry/revisit + a captured dissent/tradeoff (an experiment with no numeric kill-line can't conclude — emit no bare light)
- [ ] An in-scope route has one valid light; a full Learn-plan route-away has none and names validation-planner
- [ ] The next handoff to validation-planner is named but not loaded in the current step

## Failure modes

- **Bundling both.** Loading the whole set defeats atomicity — route to one per question.
- **PoC for a desirability risk.** Proving you *can* build it doesn't answer *should you* — route human-
  risk questions to the MVE.
- **Experiment with no success measure.** A test that can't conclude wastes the cycle — pass the success
  measure into the module.

## Eval signals

How you know it worked: (1) exactly 1 module selected per question; (2) the module got its full input
contract incl. a success measure; (3) the route carries one light. A route that picks a PoC for a human-
trust risk **fails** — re-route to the MVE.

## Output format

```markdown
## Experiment Route — <need>
- Risk: desirability/usability | technical feasibility
- Module: mve-mvp-planner | poc-planner  ·  Input contract passed: <assumption/capability + success measure>
- Decision: 🟢/🟡/🔴
```

## Micro-decisions

The small judgment calls that serve the experiment schema (structure from the SFO synthetic-field-ops eval spec):

- **Good is defined before the build** — golden cases + thresholds + guardrails up front. `[observed]`
- **Every upside threshold has a paired guardrail** — a win can't breach a counter-metric. `[reported]`
- **A kill condition is numeric** — falsification is pre-agreed. `[assumed: method]`

## Related skills

- mve-mvp-planner · poc-planner — the modules
- agent-harness-eval-assist — the success measure the experiment carries
- validation-planner — the deeper Learn-phase validation plan
- **Framework:** long-horizon-execution — the experiment carries its eval/success measure up front.
- **Template / Library:** [`../../references/templates/3-1-Build_test-plan.template.md`] · `optional companion skill: webapp-testing`
