---
name: hypothesis-creator
title: Turn an opportunity into a falsifiable hypothesis
status: stable
description: Converts an opportunity into a falsifiable, testable hypothesis — a predicted effect, a population, a named metric, a threshold, and a kill condition — so the bet can be proven or dropped and "define good" exists before any build. The single-job split-out from problem-definition-assist. De-identified by construction. Use when an HMW or opportunity must become a testable bet before build; when the team holds an untestable belief ("users will love it," "it'll just work") that needs a metric and a kill condition; when you must name the one measure that would disprove an assumption; when someone wants to seed the eval and define what "good" means before building; or when the ask is simply "make this idea falsifiable — what moves and what would prove us wrong?"
metadata:
  phase: Identify
  duration: 0.5 day
  title: Turn an opportunity into a falsifiable hypothesis
  status: stable
  kind: module
  single_responsibility: Turn an opportunity into a falsifiable, testable hypothesis with a kill condition.
  when_to_load:
  - An HMW opportunity must become a testable bet before any build
  - A team holds an untestable belief that needs a metric and a kill condition
  done_when:
  - The hypothesis states a predicted effect, a population, a metric, and a threshold
  - It is falsifiable — a named result would disprove it (kill condition)
  - It seeds the eval spec so "define good" exists before build (GAP-2 early)
  applies-to: hypothesis design, testable bets, eval seeding
  subagent:
    dispatch_as: hypothesis-creator-subagent
    reads: an HMW opportunity + supporting findings
    emits: a falsifiable hypothesis with metric + kill condition
    handoff_to: agent-harness-eval-assist
---

# Hypothesis Creator

**TL;DR:** Turn an opportunity into a hypothesis with a predicted effect, a population, a metric, a
threshold, and a kill condition — so the bet is falsifiable and "define good" exists before anyone
builds.

## Overview

Converts an HMW opportunity into a falsifiable hypothesis with a named metric, threshold, baseline, and kill
condition — so the bet can be proven or dropped. It matters because "users will love it" can never be wrong; a
hypothesis that names how it could fail is what lets define-good exist before any build.

## When to use

- An HMW opportunity must become something an eval can score.
- A team holds a belief ("users will love X") that needs a metric and a way to be wrong.

## When NOT to use

- The opportunity is not framed yet — go to `hmw-opportunity-generator`.
- You need to rank bets, not form one — that is `pathfinder-prioritizer`.
- You are ready to author the full eval suite — that is `agent-harness-eval-assist`.

## Method (steps)

1. **State the predicted effect (H2).** "If we [change], then [role] will [observable outcome]."
2. **Name the population.** Who the effect applies to (a role/segment), and the baseline today.
3. **Pick the metric + threshold (H11).** The single measure that moves if the hypothesis is true, and
   the number that counts as success.
4. **Write the kill condition.** The result that would disprove it — *if you can't name one, it is not a
   hypothesis, it is a wish.*
5. **Seed the eval (H11).** Hand the metric + threshold to `agent-harness-eval-assist` so the eval spec
   exists before build ("define good first").
6. **Tag confidence (H17).** Label the hypothesis `assumed` until tested.
7. **Tag the evidence + close with a VALID go/test light.** Carry ≥3 `observed`/`reported`/`assumed` tags
   on the claims behind the bet (an untagged claim is an opinion). If you record a go/test 🟢/🟡/🔴, it
   MUST name an **owner**, a **numeric kill trigger** (e.g. *kill if the metric stays < 50% after 2
   iterations*), an **expiry/revisit** date, and **captured dissent** — an unprovenanced light is invalid.

## Heuristics

- **H2 evidenced-job `[GATE]`** — the hypothesis ties to an evidenced job, not a hope.
- **H11 eval-as-spec `[GATE]`** — it states a metric + threshold that seeds the eval before build.
- **H18 traffic-light `[GATE]`** — the go-to-test decision closes with one light.
- **H17 evidence-tagging** — the hypothesis is tagged `assumed` until a test moves it.

## Data structure

The configurable schema — a falsifiable hypothesis in ISE form (two metrics, never one):

```yaml
hypothesis:
  ise_form: "based on <obs>, if we <X for Y>, then <Z metric> moves; we'll know when <signal>"
  primary:   {signal: <confirms>, counter: <falsifies>}
  guardrail: {signal: <stays in bound>, counter: <breach>}
  threshold: <borrowed from the POV win-condition; POV → hypothesis → PRD aligned>
```

## HITL configuration

- **Human role:** the product owner. **Decides:** whether the bet is worth testing and owns the
  threshold. **Agent role:** drafts the hypothesis + metric; **recommends** the threshold, the human
  sets it. **Override / default autonomy:** default = draft-and-recommend (level 1); the human may
  tighten/loosen the threshold or reject an unfalsifiable bet. The kill condition is human-ratified.

## Worked example

Opportunity (de-identified CPG/beverage operator): "HMW make every spec-change alert action-bearing?"
→ Hypothesis: **"If each alert carries trigger · impact · action · owner · due, then the ingredient-
quality reviewer will complete the required action unaided — measured by unaided-action completion rate,
threshold ≥ 80% (baseline ≈ 11% per F2/n=9). Kill condition: < 50% after two iterations."** Tagged
`[assumed → to test]`. Metric + threshold seeded to the eval before any prototype. 🟢 Go to test.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "Users will obviously love this" | A belief with no kill condition can never be disproven; add a metric and the result that would falsify it. |
| "We don't have today's number handy" | A threshold with no baseline is meaningless; state the current number or the success target is unanchored. |
| "Track all three metrics to be safe" | Three metrics means no metric; pick the single measure that moves if the bet is true plus one guardrail. |
| "The outcome is basically a fact already" | Asserting the result pre-test fabricates certainty; tag the hypothesis `assumed` until a test moves it. |

## Red Flags

- A hypothesis with no stated result that would disprove it
- A success threshold with no baseline to compare against
- More than one primary success metric
- The predicted outcome asserted as fact rather than tagged `assumed`

## Verification

- [ ] The hypothesis names all 4 parts: effect + population + metric + threshold
- [ ] A kill condition is stated (e.g. < 50% after two iterations)
- [ ] A baseline number is named
- [ ] The metric + threshold is handed to the eval before build (GAP-2)
- [ ] ≥3 material claims carry an `observed`/`reported`/`assumed` tag (grep the artifact)
- [ ] The go/test light is VALID — owner + numeric kill trigger + expiry/revisit + captured dissent (else no light)

## Failure modes

- **Unfalsifiable belief.** "Users will love it" can't be wrong — add a metric and a kill condition.
- **No baseline.** A threshold with nothing to compare to is meaningless — state today's number.
- **Metric drift.** Three metrics means no metric — pick the one that moves if the bet is true.
- **Belief dressed as fact.** Asserting the outcome pre-test fabricates certainty — tag it `assumed`
  until a test moves it.

## Eval signals

How you know it worked: (1) the hypothesis names effect + population + metric + threshold; (2) a kill
condition is stated; (3) a baseline is named; (4) the metric/threshold is handed to the eval before
build. A hypothesis with no way to be disproven **fails** — add the kill condition.

## Output format

Every completed hypothesis contains population, predicted effect, primary metric, numeric baseline,
numeric success threshold, numeric kill condition, and any guardrail threshold. It names the eval owner
and hands the metric contract to `validation-planner` or the eval harness; vague terms such as
"materially" never substitute for a number.

```markdown
## Hypothesis — <opportunity>
- If <change>, then <role> will <outcome>.
- Population: <role/segment>  ·  Baseline: <today>
- Metric: <measure>  ·  Success threshold: <number>
- Kill condition: <result that disproves>  ·  Confidence: [assumed]
```

## Micro-decisions

The small judgment calls that serve the hypothesis schema (ISE form from the canonical POV template):

- **ISE form** — "based on <obs>, if we <X for Y>, then <Z metric> moves; we'll know when <signal>." `[observed]`
- **Two metrics, not one** — the upside is paired with a counter-signal that can falsify it. `[reported]`
- **The threshold is borrowed from the POV win-condition** — POV → hypothesis → PRD stay numerically aligned. `[assumed: to test]`

## Related skills

- hmw-opportunity-generator — supplies the opportunity
- agent-harness-eval-assist — turns the metric/threshold into the eval spec (early)
- pathfinder-prioritizer — ranks competing hypotheses
- validation-planner — plans the test that moves the hypothesis off `assumed`
- Template: `../../references/templates/2-1-Design_POV.template.md` — the ISE hypothesis format (based on … if we … then …)
- Framework: long-horizon-execution — the kill-condition + eval-before-build discipline
- Library: `optional companion skill: assumption-mapping` — surface the assumptions the bet rests on
