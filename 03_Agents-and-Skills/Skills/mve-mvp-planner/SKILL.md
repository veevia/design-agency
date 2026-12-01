---
name: mve-mvp-planner
title: Scope the smallest experiment that tests the riskiest assumption
status: stable
description: Scope a minimum viable experiment (MVE) — the smallest build that tests the riskiest assumption with a named success measure and a kill condition — plus the MVE→MVP path. Use when a riskiest desirability/usability assumption must be tested with the smallest possible build, or a team is about to over-build before validating; when someone asks for the leanest test that gives a real signal, the smallest build that retires the biggest risk, a success metric and kill threshold set before building, or wonders "could a wizard-of-oz do it?" — even phrased as "how do we avoid building the whole thing first?" without naming MVE or MVP. Load in Execute.
metadata:
  phase: Execute
  duration: 0.5-1 day
  title: Scope the smallest experiment that tests the riskiest assumption
  status: stable
  kind: module
  single_responsibility: Scope the smallest experiment that tests the riskiest assumption with a success measure.
  when_to_load:
  - A riskiest assumption must be tested with the smallest possible build
  - A team is about to over-build before validating desirability/usability
  done_when:
  - The MVE tests the ONE riskiest assumption, not the whole product
  - It carries a success measure (and kill condition) before it is built
  - The MVE→MVP path is named (what graduates the experiment to a product bet)
  applies-to: MVE, MVP scoping, lean experiment
  subagent:
    dispatch_as: mve-mvp-planner-subagent
    reads: the riskiest assumption + success measure
    emits: an MVE plan + the MVE→MVP path
    handoff_to: validation-planner
---

# MVE / MVP Planner

**TL;DR:** Scope the smallest build that tests the one riskiest assumption — with a success measure and a
kill condition set before you build — and name what would graduate it from experiment to MVP, so you
learn the most for the least.

## Overview

Scopes the smallest build that tests the one riskiest assumption — with a success measure and kill
condition set before building — and names the MVE→MVP path. It matters because a team that over-builds
before validating desirability burns weeks proving the wrong thing.

## When to use

- A riskiest assumption must be tested with the smallest possible build.
- A team is about to over-build before validating desirability/usability.

## When NOT to use

- The risk is technical feasibility — that is `poc-planner`.
- You need a full validation plan/method — that is `validation-planner`.
- The assumption isn't identified — go to `known-unknown-mapper` (Identify).

## Method (steps)

1. **Name the riskiest assumption.** The one belief whose failure sinks the bet (from
   `known-unknown-mapper` / `concept-creator`).
2. **Design the smallest test (H6).** The least build that produces a real signal — *if a facade or
   wizard-of-oz gives the signal, don't build the real system.*
3. **Set the success measure + kill condition (H11)** before building (define good first).
4. **Bound the scope.** Explicitly list what the MVE does NOT include (no scope creep).
5. **Name the MVE→MVP path.** What result graduates this from experiment to a product bet.
6. **Grade and quantify (H17 evidence-tagging `[GATE]`).** Tag every scope and desirability assumption
   `observed` / `reported` / `assumed` — at least **3** tags across the plan, each assumption named as
   an assumption rather than asserted as fact — and carry at least **3** concrete numbers (scope cut,
   success measure, kill threshold, sample size) so "good" is defined before the build, not felt after it.
7. **Hand off** the plan to `validation-planner`.

## Heuristics

- **H6 simplest-pattern `[GATE]`** — the smallest build that retires the risk; no over-building.
- **H11 eval-as-spec `[GATE]`** — success measure + kill condition set before build.
- **H15 data-reality** — the MVE uses data/tools that actually exist (or fakes them honestly).
- **H18 traffic-light** — the build/kill decision closes with one light.

## HITL configuration

- **Human role:** the product owner. **Decides:** approves the MVE scope and owns the kill condition.
  **Agent role:** scopes and **recommends** the smallest test; the human approves. **Override / default
  autonomy:** default = scope-and-recommend (level 1); the human may shrink scope further or set the
  threshold. Killing or graduating the experiment is a human call against the pre-set measure.

## Worked example

Riskiest assumption (de-identified CPG/beverage operator): reviewers will act on a card's stated action
without re-checking five systems. MVE = **wizard-of-oz Action Card on 10 real spec-change cases**, a
human operator behind the curtain producing the action; no real integration built. Success measure:
**≥7/10 reviewers act unaided** (baseline ≈11% actionable per F2, n=9). Kill: <4/10. Scope-out: no
write-back, no real data feeds, one role only. MVE→MVP path: if ≥7/10, build the real
`find_affected`+`propose_action` tools. 🟢 Build the MVE. Handed to `validation-planner`.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "Build the whole thing so we can test it properly" | An MVE that builds everything isn't minimum; test only the one riskiest assumption. |
| "We'll judge success by how it feels" | "We'll see how it feels" can't conclude; set the success measure and kill condition before building. |
| "Build the real integration to test desirability" | Building integrations to test desirability wastes weeks; fake the backend wizard-of-oz honestly. |
| "We don't need an out-of-scope list" | An empty scope-out invites creep; bound the MVE with an explicit does-not-include list. |

## Red Flags

- An MVE that builds the full product, not the riskiest assumption
- No success measure or kill condition set before the build
- A real integration built where a facade would give the signal
- An empty out-of-scope list

## Verification

- [ ] The MVE tests exactly 1 riskiest assumption, not the whole product
- [ ] A success measure and kill condition are set before the build (both numeric)
- [ ] The scope-out list is non-empty — grep for the does-not-include block
- [ ] The MVE→MVP graduation path is named
- [ ] Every scope/desirability assumption is evidence-tagged `observed`/`reported`/`assumed` — at least 3 tags in the plan
- [ ] At least 3 concrete numbers (scope cut, success measure, kill threshold, sample size) appear — grep the plan

## Failure modes

- **Testing the whole product.** An MVE that builds everything isn't minimum — test only the riskiest
  assumption.
- **No success measure before build.** "We'll see how it feels" can't conclude — set the measure + kill
  condition first.
- **Real build where a facade suffices.** Building integrations to test desirability wastes weeks — fake
  the backend (wizard-of-oz) honestly.
- **Empty scope-out.** No "does not include" list invites creep — bound the MVE explicitly.

## Eval signals

How you know it worked: (1) the MVE tests exactly one riskiest assumption; (2) success measure + kill
condition set before build; (3) the scope-out list is non-empty; (4) the MVE→MVP path is named. An MVE
that builds the full product or sets no measure **fails** — shrink it and define good first.

## Output format

```markdown
## MVE Plan — <assumption>
- Riskiest assumption: <…>
- Smallest test: <wizard-of-oz / facade>  ·  Scope-out: <does NOT include …>
- Success measure: <≥7/10>  ·  Kill: <<4/10>
- MVE→MVP path: <what graduates it>  ·  Decision: 🟢/🟡/🔴
```

## Micro-decisions

The small judgment calls that serve the MVE/MVP schema:

- **The MVE tests the riskiest assumption first**, not the easiest feature. `[observed]`
- **In-scope and out-of-scope are both filled** — an empty out-of-scope is scope creep. `[reported]`
- **Success is one measurable signal**, agreed before the build. `[assumed: method]`

## Related skills

- known-unknown-mapper · concept-creator — supply the riskiest assumption
- poc-planner — when the risk is technical feasibility instead
- validation-planner — plans the test method for the MVE
- agent-harness-eval-assist — the success measure the MVE carries
- Template: `../../references/templates/3-1-Build_test-plan.template.md` — the test the MVE becomes
- Framework: long-horizon-execution — define-good-before-build (eval-as-spec)
- Library: `optional companion skill: wizard-of-oz` — the facade method the MVE uses
