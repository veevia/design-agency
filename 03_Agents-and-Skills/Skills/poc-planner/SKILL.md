---
name: poc-planner
title: Plan a proof-of-concept that proves one technical capability
status: stable
description: Plan a proof-of-concept (throwaway spike) that proves or disproves one technical capability against a clear pass bar, scoped to the feasibility risk only and feeding a go/no-go. Use when the open risk is "can we technically build this?" and must be settled cheaply, or a capability claim needs proving before it is committed in a PRD; when someone asks to de-risk the hardest technical unknown, set a pass bar and go/no-go for a feasibility spike, or prove a capability over real data with no UI or polish — even phrased as "can we even build it?" or "will this scale?" without naming a PoC. Load in Execute.
metadata:
  phase: Execute
  duration: 0.5-2 days
  title: Plan a proof-of-concept that proves one technical capability
  status: stable
  kind: module
  single_responsibility: Plan a proof-of-concept that proves one technical capability against a pass bar.
  when_to_load:
  - The open risk is "can we technically build this?" and must be settled cheaply
  - A capability claim needs proving before it is committed in a PRD
  done_when:
  - The PoC proves or disproves ONE technical capability against a clear pass bar
  - It is scoped to the feasibility risk only and is explicitly throwaway
  - The result feeds a go/no-go decision, not a half-built product
  applies-to: proof-of-concept, technical feasibility, spike
  subagent:
    dispatch_as: poc-planner-subagent
    reads: the capability to prove + the pass bar
    emits: a PoC plan + go/no-go criteria
    handoff_to: deployment-readiness-assist
---

# Proof-of-Concept Planner

**TL;DR:** Plan a throwaway spike that proves or disproves one technical capability against a clear pass
bar — scoped to the feasibility risk only — so a go/no-go is settled by evidence, not optimism.

## Overview

Plans a throwaway spike that proves or disproves one technical capability against a clear pass bar, scoped
to the feasibility risk only. It matters because a go/no-go settled by optimism instead of a number over
real data commits the team to an unproven capability.

## When to use

- The open risk is "can we technically build this?" and must be settled cheaply.
- A capability claim needs proving before it is committed in a PRD.

## When NOT to use

- The risk is desirability/usability — that is `mve-mvp-planner`.
- You are hardening a proven capability for production — that is `deployment-readiness-assist`.
- The capability is already proven — skip the PoC.

## Method (steps)

1. **Name the one capability (H6).** The single technical thing in doubt (e.g. "can the ontology resolve
   blast radius in <2s over real data?").
2. **Set the pass bar (H11).** The clear, measurable threshold that counts as proven.
3. **Scope to the risk.** Build only what proves/disproves the capability — no UI, no polish.
4. **Mark it throwaway.** The PoC is a spike; its code is not the product (resist promoting it).
5. **Run + measure (H15).** Produce the number against the pass bar over real data.
6. **Grade and quantify (H17 evidence-tagging `[GATE]`).** Tag every material feasibility claim
   `observed` / `reported` / `assumed` — at least **3** tags across the plan, each assumption named as
   an assumption rather than asserted as fact — and carry at least **3** concrete numbers (pass-bar %,
   latency/recall thresholds, timebox in days, sample size) so the go/no-go rests on graded evidence,
   not optimism.
7. **Feed the go/no-go (H18).** The result drives a decision; hand off to `deployment-readiness-assist`
   (if go) or kill (if no-go).

## Heuristics

- **H15 data-reality `[GATE]`** — the PoC runs against real (or realistically representative) data.
- **H11 eval-as-spec** — the pass bar is set before the spike runs.
- **H6 simplest-pattern** — the spike builds only what proves the capability.
- **H18 traffic-light `[GATE]`** — the go/no-go closes with one light.

## HITL configuration

- **Human role:** the eng lead. **Decides:** the pass bar and the go/no-go on the result. **Agent role:**
  plans and **recommends** the spike + bar; the human decides go/no-go. **Override / default autonomy:**
  default = plan-and-run-spike (level 1); promoting PoC code to production is blocked — that requires a
  separate hardening pass. The go/no-go is a human call against the pre-set bar.

## Worked example

Capability (de-identified CPG/beverage operator): can the knowledge graph compute a spec change's blast
radius (Specification → Material → Facility → Supplier → Batch) in **<2s over the real graph size**?
Pass bar: median <2s, p95 <5s on representative data. Scope: query layer only, no UI. Throwaway spike.
Result: median 1.3s, p95 3.8s → **pass**. 🟢 Go — handed to `deployment-readiness-assist`; the spike code
is NOT promoted (hardening is a separate pass).

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "Toy data is fine to prove it works" | Proving feasibility on toy data proves nothing; run against real or representative data. |
| "We'll know it's good when we see it" | A spike with no threshold can't conclude; set the measurable pass bar before running. |
| "Let's polish the spike into something usable" | Polishing a spike into a half-product wastes time; keep it explicitly throwaway. |
| "The spike works, just ship it" | Shipping unhardened spike code carries hidden risk; require a separate hardening pass. |

## Red Flags

- A PoC run against toy data instead of real/representative data
- No measurable pass bar set before the spike runs
- A spike being polished toward a shippable product
- Spike code promoted to production with no hardening pass

## Verification

- [ ] Exactly 1 technical capability is tested, not a product
- [ ] A measurable pass bar (a number) is set before the run
- [ ] The spike runs against real or representative data, not toy data
- [ ] The result drives a go/no-go and the code stays throwaway — confirm no promotion
- [ ] Every material feasibility claim is evidence-tagged `observed`/`reported`/`assumed` — at least 3 tags in the plan
- [ ] At least 3 concrete numbers (pass-bar %, latency/recall thresholds, timebox days, sample size) appear — grep the plan

## Failure modes

- **PoC over fake data.** Proving feasibility on toy data proves nothing — run against real/representative
  data.
- **No pass bar.** A spike with no threshold can't conclude — set the measurable bar before running.
- **Scope creep into a product.** Polishing a spike into a half-product wastes time — keep it throwaway.
- **Promoting spike code.** Shipping unhardened spike code carries hidden risk — require a separate
  hardening pass.

## Eval signals

How you know it worked: (1) exactly one capability is tested; (2) a measurable pass bar is set before the
run; (3) it runs on real/representative data; (4) the result drives a go/no-go and the spike stays
throwaway. A PoC on toy data or with no pass bar **fails** — re-run against real data with a bar.

## Output format

```markdown
## PoC Plan — <capability>
- Capability in doubt: <one thing>
- Pass bar: <median <2s, p95 <5s>  ·  Data: real/representative
- Scope: <query layer only, throwaway>
- Result: <median 1.3s, p95 3.8s>  ·  Go/no-go: 🟢/🟡/🔴
```

## Micro-decisions

The small judgment calls that serve the PoC schema:

- **The PoC proves one risky thing**, not a product. `[observed]`
- **The success bar is set before the build** so the PoC can fail honestly. `[reported]`
- **Throwaway code is labelled throwaway** — no silent promotion to production. `[assumed: method]`

## Related skills

- mve-mvp-planner — when the risk is desirability, not feasibility
- ontology-graph-designer · data-integration-designer — the capability the PoC proves
- deployment-readiness-assist — hardens a proven capability for production
- agent-harness-eval-assist — the eval the proven capability must keep passing
- Template: `../../references/templates/3-1-Build_test-plan.template.md` — frames the pass-bar test
- Framework: long-horizon-execution — pass-bar before the spike (eval-as-spec)
- Library: `optional companion skill: webapp-testing` — measure the capability honestly
