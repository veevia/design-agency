---
name: content-designer
title: Route a content need to the right atomic module
status: stable
description: Thin router for the Execute-phase content modules. Picks exactly one of terminology-taxonomy-designer or information-architecture-designer — not a 2-in-1 bundle. Use when an agent's language and its information structure both need designing and you must choose which comes first; when a product uses several words for the same work item or its navigation is a mess and the content work must be sequenced; when humans and the agent must share one vocabulary and a navigable shape; or when a subagent must be dispatched to exactly one content capability — even if they never say "terminology" or "information architecture."
metadata:
  phase: Execute
  duration: minutes (a routing decision)
  title: Route a content need to the right atomic module
  status: stable
  kind: router
  routes_to:
  - terminology-taxonomy-designer
  - information-architecture-designer
  contract-exempt: Router — selects an atomic content module; produces a routing decision.
  when_to_load:
  - A content need arrives and the right module (vocabulary vs structure) is not yet chosen
  - A subagent must be dispatched to exactly one content capability
  applies-to: content routing, module selection
---

# Content Designer Router

**TL;DR:** Pick the one content module the moment needs — `terminology-taxonomy-designer` for the shared
vocabulary, `information-architecture-designer` for the navigable structure — so a caller loads one
atomic job, not a 2-in-1 bundle.

## Overview

Routes a content need to exactly one atomic module — `terminology-taxonomy-designer` for the shared
vocabulary or `information-architecture-designer` for the navigable structure. It matters because settling
structure before vocabulary bakes inconsistent terms into every navigation label.

## When to use

- An agent's language or its structure must be designed and you must choose which.
- A subagent must be dispatched to exactly one content capability.

## When NOT to use

- You already know the module — load it directly.
- The need is interaction control, not content — that is `hitl-interaction-designer`.
- The need is the agent's prompt/context — that is the `agent-skills-creator` cluster.

## Method (steps)

1. **Name the content need.** A shared vocabulary, or the structure/navigation of information?
2. **Route** to the owning module: vocabulary → `terminology-taxonomy-designer`; structure →
   `information-architecture-designer`.
3. **Pass the input contract** the chosen module reads (the domain + the user task).
4. **Sequence, don't bundle.** Usually vocabulary first (so IA labels are consistent), then structure.
5. **Record every in-scope route** with exactly one valid traffic-light. A true route-away near miss
  abstains from both content modules and carries no content light.
6. **Stamp provenance + name the next handoff (H17, H18).** The route record names an **owner**, the
  **source** it traces to, a numeric trigger, expiry/revisit, and the set-aside alternative. Vocabulary
  hands to `information-architecture-designer`; approved IA hands to `ui-creative-technologist`.

## Heuristics

- **H5 human-centered** — content serves the user's task, not the model's convenience.
- **H18 traffic-light `[GATE]`** — the route closes with one light.
- **H16 context/state discipline** — a shared vocabulary keeps agent state consistent.
- **H21 handoff sufficiency** — the chosen module gets its full input contract.

## Worked example

Need: *"The risk hub uses 'spec', 'specification', and 'material standard' interchangeably."* (de-identified
CPG/beverage operator). Route: **`terminology-taxonomy-designer`** first (settle the canonical term),
then **`information-architecture-designer`** (organize the hub around it). 🟢 Route logged: content
track, owner = content designer.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "Just load both content modules" | Loading the whole set defeats atomicity; route to one module per need. |
| "Structure first, we'll fix the words later" | Structuring with inconsistent terms bakes confusion into every label; settle the vocabulary first. |
| "We don't need the domain model to route" | Content off no domain model is guesswork; pass the domain and the user task into the module. |
| "Vocabulary and structure are the same job" | They are two atomic jobs with different inputs; one router decision picks exactly one. |

## Red Flags

- Both content modules loaded for a single need
- An IA designed while the vocabulary is still contested
- A route fired with no domain or user task passed
- The route closes without a traffic-light

## Verification

- [ ] Exactly 1 module is selected per need — count the modules routed
- [ ] The chosen module received its full input contract (domain + user task)
- [ ] Vocabulary precedes structure when both are needed — verify the sequence
- [ ] The route decision carries one traffic-light
- [ ] Every in-scope route has one valid light; a route-away has no content light
- [ ] The next handoff is explicit: vocabulary → IA → UI builder, one module loaded per step

## Failure modes

- **Bundling both.** Loading the whole set defeats atomicity — route to one per need.
- **IA before vocabulary.** Structuring with inconsistent terms bakes in confusion — settle vocabulary
  first.
- **Routing with no domain.** Content off no domain model is guesswork — pass the domain + user task.

## Eval signals

How you know it worked: (1) exactly 1 module selected per need; (2) the module got its full input
contract; (3) the route carries one light. A route that loads >1 module **fails** — re-route.

## Output format

```markdown
## Content Route — <need>
- Need: vocabulary | structure
- Module: <slug>  ·  Input contract passed: <domain + user task>
- Decision: 🟢/🟡/🔴 <rationale>
```

## Micro-decisions

The small judgment calls that serve the content schema:

- **Copy tests the real decision the screen asks for**, not lorem — every label carries its job. `[observed]`
- **Microcopy names the action + the consequence** so the user isn't guessing. `[reported]`
- **Voice stays calm and de-identified** — no customer identity, no hype. `[assumed: method]`

## Related skills

- terminology-taxonomy-designer · information-architecture-designer — the modules
- hitl-interaction-designer — when the need is interaction control
- ontology-graph-designer — the formal model the vocabulary aligns to
- **Framework:** extreme-clarity — one term, one meaning; numbers not adjectives.
- **Template / Library:** `../../references/frameworks/extreme-clarity.md` · `optional companion skill: wiki-maintenance`
