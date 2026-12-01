---
name: uxr-assist
title: Route a UX-research need to the right atomic module
status: stable
description: Choose exactly one Understand module for an ambiguous research need. Trigger when the caller is not sure which research method owns the question, asks for the lightest or cheapest approach, wants a single capability instead of the whole research bundle, or asks to classify and dispatch "we need research" or "figure out the users." Return one routing decision and the selected module input contract. This is method selection under uncertainty; when the method is already known, invoke that capability directly. De-identified.
metadata:
  phase: Understand
  duration: minutes (a routing decision)
  title: Route a UX-research need to the right atomic module
  status: stable
  kind: router
  routes_to:
  - survey-creator
  - survey-analytics
  - design-sprint-planner
  contract-exempt: Router — selects an atomic module; produces a routing decision, not a file artifact.
  when_to_load:
  - A UX-research need arrives and the right instrument/analysis/decision-format is not yet chosen
  - A caller wants ONE research capability, not the whole bundle, and needs to know which module owns it
  applies-to: research method selection, module routing
---

# UX Research Router

**TL;DR:** Pick the lightest UX-research module that answers the question — `survey-creator` for an
instrument, `survey-analytics` for findings, `design-sprint-planner` for a time-boxed decision — so a
caller loads one atomic job, not a 3-in-1 bundle.

## Overview

Thin router that, given a research need, selects exactly one of `survey-creator`, `survey-analytics`, or
`design-sprint-planner` — the lightest module that answers the question — instead of loading a 3-in-1
bundle. It matters because picking a method before the question, or pulling the whole bundle, defeats
atomicity and burns the time-box.

## When to use

- A research need is stated and you must choose the module that owns it before doing any work.
- A subagent needs to be dispatched to exactly one research capability.

## When NOT to use

- You already know the module — load it directly; the router is overhead.
- The job is post-build reaction-gathering — that is `uxr-feedback-assist` (Learn), not this.
- You need to model an already-evidenced job — go to `jtbd-creator` / `persona-archetype-creator`.

## Method (steps)

1. **Name the research question** in one sentence. Method follows question, never the reverse.
2. **Classify the need** by its dominant signal: *"we don't know X across many people"* → instrument
   (breadth); *"responses already exist"* → analytics (synthesis); *"we must pick one option by a
   deadline"* → sprint (decision). If two seem to fit, pick the lighter one and escalate only if it
   cannot retire the risk (H6).
3. **Route** to the single owning module: instrument → `survey-creator`; responses-to-findings →
   `survey-analytics`; decision → `design-sprint-planner`.
4. **Pass the complete contract** the chosen module reads: survey creation gets the question,
  participant profile, target sample size, and decision-critical concern; analytics gets the raw
  responses, response count, source fields, and decision-critical finding candidates; sprint planning
  gets the decision, participants, time box, and constraints. Do not also load sibling modules.
5. **Record an in-scope route** with exactly one valid traffic-light so the choice is auditable. A true
  route-away near miss names the downstream owner and ordered handoff, abstains from all three modules,
  and carries no UXR light.
6. **Make the research-direction call provenance-valid, or carry no bare light.** *If the route closes
   with a light (🟢/🟡/🔴) or a go/no-go, it MUST carry all four fields per the workspace
   traffic-light-decisions framework: an **owner** (the research DRI); a **numeric** kill/redirect trigger
   (a measurable abort condition — e.g. "redirect if pilot completion <60% on the first 10 invites"); an
   **expiry/revisit** (a date or vN/sprint); and a **captured dissent/tradeoff** (the heavier method set
   aside, with names). A research direction without a measurable kill-line is a hope, not a decision —
   never emit a bare light.*

## Heuristics

- **H1 understand-before-solution** — routing still precedes any solution artifact.
- **H6 simplest-pattern** — pick the lightest module that retires the risk; a sprint when a survey
  answers it is the wrong tool.
- **H18 traffic-light `[GATE]`** — the routing choice closes with one light (yellow → trigger+expiry).
- **H21 handoff sufficiency** — the chosen module receives its full input contract, nothing implicit.

## Worked example

Need: *"Do the people who receive automated spec-change alerts know what to do when one arrives?"*
(de-identified CPG/beverage operator). This is breadth across roles → route to **`survey-creator`**
(build the instrument), then **`survey-analytics`** (synthesize the n=9 responses). A sprint is **not**
chosen — there is no single decision to force yet, only a knowledge gap. 🟢 Route logged: survey track,
owner = research lead.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "A sprint is the thorough choice for any research need" | An over-heavy method burns the time-box when a survey would answer it; default to the lightest module that retires the risk. |
| "Just load all three modules to be safe" | Pulling the whole bundle defeats atomicity and the single-job split; route to exactly one and pass only its contract. |
| "We can route first and sharpen the question later" | A method picked before the question is a guess; force the one-sentence question, then route. |
| "The chosen module can infer the rest of the input" | An implicit handoff leaves the module under-specified; pass its full input contract, nothing implied. |
| "The route doesn't need a recorded decision" | An unaudited route can't be revisited when it proves wrong; close the choice with one traffic-light. |

## Red Flags

- A sprint is chosen when no single decision needs forcing
- More than one module is loaded for a single need
- A method is selected before the one-sentence question exists
- The chosen module receives a partial input contract
- The routing decision carries no traffic-light

## Verification

- [ ] Exactly 1 module is selected per need (count = 1, 0 bundle-loads)
- [ ] The one-sentence research question is stated before the route (`grep` for the question line)
- [ ] The chosen module receives 100% of its input contract (field check)
- [ ] Survey creation names a target sample size; downstream route-away names the research lead who owns evidence fidelity
- [ ] The routing decision carries one traffic-light (🟢/🟡/🔴, yellow → trigger + expiry)
- [ ] No sibling module is loaded alongside the chosen one (count of loaded modules = 1)
- [ ] If the route closes with a light or go/no-go, it is provenance-valid: owner + a numeric kill/redirect trigger + an expiry/revisit + a captured dissent/tradeoff (no bare light — a research direction without a measurable kill-line is invalid)

## Failure modes

- **Routing to a sprint when a survey answers it.** Over-heavy method burns the time-box — default to
  the lightest module and escalate only if it cannot retire the risk.
- **Loading the whole bundle.** Pulling all three modules defeats atomicity — route to exactly one and
  pass only its input contract.
- **Routing with no question.** A method picked before the question is a guess — force the one-sentence
  question first, then route.

## Eval signals

How you know the router worked: (1) exactly 1 module selected per need (0 bundle-loads); (2) the chosen
module received 100% of its input contract; (3) the routing decision carries one traffic-light. A route
with no stated question, or that loads >1 module, **fails** — re-route from the question.

## Output format

```markdown
## UXR Route — <need>
- Question: <one sentence>
- Module: survey-creator | survey-analytics | design-sprint-planner
- Input contract passed: <what the module reads>
- Decision: 🟢/🟡/🔴 <rationale> (yellow → trigger + expiry)
```

## Micro-decisions

The small judgment calls that serve the research-plan schema:

- **The research question is framed before the method** — method serves the question, not the reverse. `[reported]`
- **Sample size is stated with its confidence caveat** — 5 users is discovery, not proof. `[observed]`
- **Every plan names how a finding could falsify the hypothesis**, not only confirm it. `[assumed: method]`

## Related skills

- survey-creator — build the instrument
- survey-analytics — analyze responses into evidence-tagged findings
- design-sprint-planner — time-box a decision
- jtbd-creator · persona-archetype-creator — model an already-evidenced job (downstream)
- Framework: design-thinking-loop — the Understand phase this router opens
- Library: `optional companion skill: research-review` — review existing research before choosing a method
