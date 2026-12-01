---
name: prototyping-assist
title: Route a prototyping need to the right atomic module
status: stable
description: Thin router for the Execute-phase prototyping modules. Picks exactly one of ui-creative-technologist, prototype-qa, diff-reviewer, or figma-mcp-harness — not a 4-in-1 bundle — and classifies generate (recoverable) vs merge (irreversible). Use when a prototyping need arrives and the right module is not yet chosen, or a subagent must be dispatched to exactly one prototyping capability; when someone asks which prototyping module a moment needs, to generate a prototype then check it before merge, to route prototype work without bundling the four jobs, or to classify a prototyping step as recoverable vs an irreversible merge — even phrased as "something needs doing with the prototype, which module owns it?" without naming a router.
metadata:
  phase: Execute
  duration: minutes (a routing decision)
  title: Route a prototyping need to the right atomic module
  status: stable
  kind: router
  routes_to:
  - ui-creative-technologist
  - prototype-qa
  - diff-reviewer
  - figma-mcp-harness
  contract-exempt: Router — selects an atomic prototyping module; produces a routing decision.
  when_to_load:
  - A prototyping need arrives and the right module is not yet chosen
  - A subagent must be dispatched to exactly one prototyping capability
  applies-to: prototyping routing, module selection
---

# Prototyping Router

**TL;DR:** Pick the one prototyping module the moment needs — `ui-creative-technologist` to generate,
`prototype-qa` to check, `diff-reviewer` to review changes, `figma-mcp-harness` to sync design tokens —
and always classify generate (recoverable) vs merge-to-main (irreversible) so a caller loads one atomic
job.

## Overview

Routes a prototyping need to exactly one module — generate, QA, review-a-change, or sync-tokens — and
always classifies generate (recoverable) vs merge-to-main (irreversible). It matters because treating a
merge as recoverable lets an un-undoable change slip through unreviewed.

## When to use

- A prototype must be generated, QA'd, diffed, or synced and you must choose which module.
- A subagent must be dispatched to exactly one prototyping capability.

## When NOT to use

- You already know the module — load it directly.
- The IA/structure is the need — that is `information-architecture-designer`.
- You need production hardening — that is `deployment-readiness-assist`.

## Method (steps)

1. **Name the prototyping moment.** Generate, QA, review-a-change, or sync-tokens?
2. **Classify reversibility.** Generating to a scratch branch is recoverable; merging to main is
   irrecoverable and gated.
3. **Route** to the owning module, pass its input contract, and name the ordered next handoff without
  loading it: generate → `prototype-qa` → `diff-reviewer`; token sync → `prototype-qa` →
  `diff-reviewer`; merge remains a separate human gate.
4. **Do not bundle.** Route to one module per moment; named later handoffs are not loaded now.
5. **Record an in-scope route + reversibility class** with one valid traffic-light. A true route-away
  near miss abstains from all prototyping modules and carries no prototyping light.
6. **Ground the route in evidence and numbers `[GATE]`.** Tag the why-this-module call `observed`
   (seen in the brief), `reported` (a stakeholder said it), or `assumed` (a working hypothesis) — carry
   **≥3 evidence-tagged grounds** — and quantify the moment with **≥3 concrete numbers** (modules
   routed, step/depth bounds, branch or gate counts) so the route is defensible, not a guess. A pure
   route-away ("not this phase") closes with a decision verb and **no** bare light.

## Heuristics

- **H13 recoverable-vs-irrecoverable `[GATE]`** — generate (recoverable) vs merge (irreversible, gated).
- **H18 traffic-light `[GATE]`** — the route closes with one light.
- **H9 poka-yoke** — the irreversible merge is structurally gated, not a convention.
- **H21 handoff sufficiency** — the chosen module gets its full input contract.

## Worked example

Need: *"Build the Action Card prototype, then check it before anyone merges."* (de-identified CPG/
beverage operator). Route: **`ui-creative-technologist`** (generate to a scratch branch — recoverable) →
**`prototype-qa`** (check) → **`diff-reviewer`** (review the change; merge-to-main is irreversible →
human gate). 🟢 Route logged: prototyping track, owner = creative technologist; merge gated.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "Just load all four prototyping modules" | Loading the whole set defeats atomicity; route to one module per moment. |
| "Merging is easy to undo if needed" | Auto-merging to main can't be cleanly undone; classify merge as irreversible and gate it. |
| "Generate the UI, we'll structure it after" | Generating UI with no IA produces churn; pass the information architecture as input. |
| "The module is obvious, skip the reversibility call" | An unclassified moment lets a merge slip through ungated; classify generate vs merge every time. |

## Red Flags

- All four prototyping modules loaded for one moment
- A merge-to-main treated as recoverable, not gated
- UI generated with no IA passed as input
- The route closes without a reversibility classification

## Verification

- [ ] Exactly 1 module is selected per moment — count the modules routed
- [ ] Generate vs merge reversibility is classified on the route
- [ ] Merge-to-main is gated, not auto-run — confirm the gate
- [ ] The route decision carries one traffic-light
- [ ] The ordered next handoff is named: generate/sync → prototype-qa → diff-reviewer → human merge gate
- [ ] The route's rationale is evidence-tagged (`observed`/`reported`/`assumed`) — ≥3 grounds — and quantified with ≥3 concrete numbers

## Failure modes

- **Bundling all four.** Loading the whole set defeats atomicity — route to one per moment.
- **Treating merge as recoverable.** Auto-merging can't be cleanly undone — classify merge as
  irreversible and gate it.
- **Routing with no IA.** Generating UI with no structure produces churn — pass the IA as input.

## Eval signals

How you know it worked: (1) exactly 1 module selected per moment; (2) generate vs merge reversibility is
classified; (3) the route carries one light; (4) merge-to-main is gated. A route that treats merge as
recoverable **fails** — reclassify and gate.

## Output format

```markdown
## Prototyping Route — <need>
- Moment: generate | qa | diff | sync
- Reversibility: recoverable (generate) | irrecoverable (merge → gate)
- Module: <slug>  ·  Input contract passed: <…>
- Decision: 🟢/🟡/🔴
```

## Micro-decisions

The small judgment calls that serve the prototype schema:

- **Fidelity is set to the question** — just enough to get an honest reaction, no more. `[observed]`
- **The prototype tests the riskiest assumption**, not the prettiest screen. `[reported]`
- **Placeholder copy is realistic + specific**, so the test isn't about lorem. `[assumed: method]`

## Related skills

- ui-creative-technologist · prototype-qa · diff-reviewer · figma-mcp-harness — the modules
- information-architecture-designer — the structure the prototype renders
- deployment-readiness-assist — hardens the prototype for production
- **Framework:** ai-powered-workflows — prompt→prototype fluency, drift checks against the brief.
- **Template / Library:** [`../../references/templates/2-4-Design_handoff.template.md`] · `optional companion skill: frontend-design`
