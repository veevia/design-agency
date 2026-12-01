---
name: uxr-feedback-assist
title: Route a feedback need to the right atomic module
status: stable
description: Choose exactly one Learn-phase feedback module when a prototype has reached users and the caller is not sure which capability owns the reaction-gathering need. Trigger on "which feedback module?", "pick between the feedback skills", "route this feedback task", or requests to dispatch one module without bundling both. Return one routing decision and its input contract. This is feedback method selection under uncertainty after prototype exposure; when the owning module is already obvious, invoke it directly. De-identified.
metadata:
  phase: Learn
  duration: minutes (a routing decision)
  title: Route a feedback need to the right atomic module
  status: stable
  kind: router
  routes_to:
  - focus-group-planner
  - feedback-collector
  contract-exempt: Router — selects an atomic feedback module; produces a routing decision.
  when_to_load:
  - A feedback need arrives and the right module (run a session vs collect reactions) is not yet chosen
  - A subagent must be dispatched to exactly one feedback capability
  applies-to: feedback routing, module selection
---

# UXR Feedback Router

**TL;DR:** Pick the one feedback module the moment needs — `focus-group-planner` to run a moderated
session, `feedback-collector` to gather and structure reactions — so a caller loads one atomic job, not
a 2-in-1 bundle.

## Overview

Thin router that picks the one feedback module a moment needs — `focus-group-planner` to run a moderated
session, `feedback-collector` to structure incoming reactions — instead of loading a 2-in-1 bundle. It
matters because bundling both, or collecting reactions with no structure, turns feedback into noise
instead of tagged signal.

## When to use

- A prototype is in front of users and reactions must be gathered, and you must choose how.
- A subagent must be dispatched to exactly one feedback capability.

## When NOT to use

- You are pre-build researching the problem — that is `uxr-assist` (Understand).
- You need a validation method/plan — that is `validation-planner`.
- You need a structured critique, not user reactions — that is `design-critique-simulator`.

## Method (steps)

1. **Name the feedback need.** Run a moderated group, or collect and structure incoming reactions?
2. **Route** to the owning module: session → `focus-group-planner`; collection → `feedback-collector`.
3. **Pass the input contract** (the prototype + the questions, or the raw reactions). Existing
  reactions routed to `feedback-collector` must be structured with `observed` / `reported` evidence
  classification and source IDs, not generic tags.
4. **Do not bundle.** Route to one module per need.
5. **Record every in-scope route** with one valid traffic-light. A pre-prototype route-away abstains
  from both Learn modules, names `uxr-assist`, and carries no feedback light.
6. **Make the light valid + provenanced + numeric (H17/H18 `[GATE]`).** The route's light is *valid* only with a
   named **Owner**, a **revert trigger** (the numeric condition that flips the route, e.g. *revert to
   `feedback-collector` if ≥1 set of raw notes exists*), a dated **Revisit**, and the **rejected alternative**
   it set aside. Carry ≥3 concrete **numbers** (input-contract completeness, participant/notes count) and a
   **source/audit trail**, so the route is revisitable, not a bare light. *A one-emoji route with no owner,
   no trigger and no numbers is a guess with a colour.*

## Heuristics

- **H1 understand-before-solution** — feedback is gathered before the next iteration is designed.
- **H17 evidence-tagging `[GATE]`** — reactions become tagged signal, not vibes.
- **H18 traffic-light** — the route closes with one light.
- **H21 handoff sufficiency** — the chosen module gets its full input contract.

## Worked example

Need: *"Five reviewers used the Action Card prototype — what did they think?"* (de-identified CPG/
beverage operator). Route: **`feedback-collector`** (structure the five reactions into tagged signal); a
moderated group is **not** needed since the sessions already ran. 🟢 Route logged: feedback track, owner
= research lead.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "Load both modules so we're covered either way" | Loading the whole set defeats atomicity; route to exactly one module per need. |
| "We can gather the reactions and sort them later" | Free-floating reactions become noise without structure; route to `feedback-collector` so they become tagged signal. |
| "We can ask for feedback before the prototype is ready" | Feedback on nothing tangible is opinion; pass the prototype + the questions to the chosen module. |
| "The route is obvious, no need to record it" | An unrecorded route can't be revisited when it proves wrong; close it with one traffic-light. |
| "A moderated group is always the richer choice" | Running a session when the reactions already exist wastes effort; route to `feedback-collector` to structure them. |

## Red Flags

- Both feedback modules are loaded for a single need
- Reactions are collected with no theming or tags
- Feedback is solicited with no prototype in front of users
- The route carries no traffic-light
- A session is planned when the reactions already exist

## Verification

- [ ] Exactly 1 module is selected per need (count = 1)
- [ ] The chosen module receives its full input contract — prototype + questions (field check)
- [ ] The route carries one traffic-light (🟢/🟡/🔴)
- [ ] A prototype exists before feedback is routed (prototype reference present)
- [ ] No sibling module is loaded alongside the chosen one (count of loaded modules = 1)
- [ ] Existing reactions hand to feedback-collector with observed/reported classification and source IDs
- [ ] The light is *valid* — Owner + numeric revert trigger + dated Revisit + rejected alternative `[observed]`
- [ ] The route carries ≥3 concrete numbers and a provenance/audit trail (owner + source + revisit) `[observed]`

## Failure modes

- **Bundling both.** Loading the whole set defeats atomicity — route to one per need.
- **Collecting with no structure.** Free-floating reactions become noise — route to `feedback-collector`
  so they become tagged signal.
- **Routing with no prototype.** Feedback on nothing tangible is opinion — pass the prototype + questions.

## Eval signals

How you know it worked: (1) exactly 1 module selected per need; (2) the module got its full input
contract; (3) the route carries one light. A route that loads >1 module **fails** — re-route.

## Output format

```markdown
## Feedback Route — <need>
- Need: run-session | collect-reactions
- Module: focus-group-planner | feedback-collector  ·  Input contract passed: <prototype + questions>
- Decision: 🟢/🟡/🔴
```

## Micro-decisions

The small judgment calls that serve the iteration schema (structure from the SFO synthetic-field-ops iteration plan):

- **Re-gate on the dual metrics**, not a single score — every upside checked against its guardrail. `[observed]`
- **Promote only what the evidence earned**; hold what no one asked to change. `[reported]`
- **"Iterate + widen" unless a kill condition is hit** — the move is scale, not restart. `[assumed: method]`

## Data structure

The configurable schema — an iteration plan, re-gated on the dual metrics:

```yaml
iteration:
  re_gate: [{metric: <>, type: upside|guardrail, result: <>, bar: <>, verdict: meet|clear}]
  moves: [{action: promote|close-loop|hold, what: <>}]
  kill_check: <no kill condition hit -> iterate + widen, not pivot>
```

## Related skills

- focus-group-planner · feedback-collector — the modules
- validation-planner — the method the feedback serves
- iteration-designer — consumes the tagged feedback to plan the next iteration
- **Framework:** evidence-tagging — reactions become observed/reported/assumed signal.
- **Template / Library:** [`../../references/templates/4-1-Learn_evidence-brief.template.md`] · `optional companion skill: research-synthesis`
