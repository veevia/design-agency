---
name: known-unknown-mapper
title: Map what is known and unknown to target the riskiest gap
status: stable
description: Sort what the team knows and doesn't into the four known/unknown quadrants and surface the single riskiest unknown — with the cheapest test that retires it — to target the next learning investment. Use when certainty is uneven across a bet and the next thing to learn must be targeted, or a team is confident about the wrong things and the blind spots need surfacing; when someone asks to separate what's proven from what's assumed, name the riskiest thing we don't know and the cheapest way to learn it, run a "what would surprise us?" pass, or find which gap most threatens the bet — even phrased as "where are we overconfident?" without naming quadrants. Load in Identify.
metadata:
  phase: Identify
  duration: 0.5 day
  title: Map what is known and unknown to target the riskiest gap
  status: stable
  kind: module
  single_responsibility: Map knowns and unknowns into quadrants and surface the riskiest gap to retire next.
  when_to_load:
  - Certainty is uneven across a bet and the next thing to learn must be targeted
  - A team is confident about the wrong things and the blind spots need surfacing
  done_when:
  - Claims are sorted into known-known / known-unknown / unknown-known / unknown-unknown
  - Each placement cites evidence or is labeled assumed
  - The single riskiest unknown is named with the cheapest test that retires it
  applies-to: uncertainty mapping, risk targeting, assumption surfacing
  subagent:
    dispatch_as: known-unknown-mapper-subagent
    reads: the bet + findings + open assumptions
    emits: a known/unknown quadrant map + the riskiest gap
    handoff_to: validation-planner
---

# Known-Unknown Mapper

**TL;DR:** Sort what the team knows and doesn't into the four quadrants, then name the single riskiest
unknown and the cheapest test that retires it — so the next learning investment hits the real blind spot.

## Overview

Sorts what the team knows and doesn't into the four known/unknown quadrants — including the surfaced
unknown-unknowns — then names the single riskiest unknown and the cheapest test that retires it. It matters because
teams are confident about the wrong things; forcing the "what would surprise us?" pass targets the next learning
investment at the real blind spot, not the comfortable gap.

## When to use

- Certainty is uneven across a bet and you must target what to learn next.
- The team is confident about the wrong things and the blind spots need surfacing.

## When NOT to use

- You need a compounding strategy, not an uncertainty map — that is `flywheel-mapper`.
- You already know the riskiest assumption — go straight to `validation-planner`.
- You need a concept to test — that is `concept-creator`.

## Method (steps)

1. **List the claims.** Everything the bet rests on — facts, beliefs, and the gaps people gesture at.
2. **Sort into quadrants.** known-known (proven), known-unknown (we know we don't know),
   unknown-known (tacit, unspoken), unknown-unknown (surfaced by asking "what would surprise us?").
3. **Tag each placement (H17).** Cite evidence for knowns; label beliefs `assumed`.
4. **Find the riskiest unknown (H2).** The gap whose wrong answer most threatens the bet — *if a "known"
   has no evidence, demote it to a known-unknown first.*
5. **Name the cheapest test.** The lightest experiment that retires that unknown.
6. **Hand off** the riskiest unknown + test to `validation-planner`.
7. **Close with a VALID learn-next light (H17).** If you record a 🟢/🟡/🔴 on what to test, it MUST carry an
   **owner**, a **numeric trigger** (e.g. *kill the bet if the cheapest test reads < 50%*), an
   **expiry/revisit** date, and **captured dissent** — a light missing any of these is invalid; reject it
   rather than ship it. If the map only inventories knowns and doesn't decide, emit **no** bare light.

## Heuristics

- **H2 evidenced-job `[GATE]`** — knowns cite evidence; unknowns are labeled, not hidden.
- **H17 evidence-tagging `[GATE]`** — every placement carries a tag.
- **H3 convergence** — converges on ONE riskiest unknown to retire next.
- **H18 traffic-light** — the learn-next decision closes with one light.

## Data structure

The configurable schema — the known/unknown map (bucketed by testability):

```yaml
map:
  known_known:   [<evidenced fact>]
  known_unknown: [{question: <testable>, evidence: assumed}]
  unknown_unknown: {riskiest: <assumption that breaks the concept if wrong>, retire_via: <prototype test>}
forward_move: <route the riskiest to a test; measure two signals together>
```

## HITL configuration

- **Human role:** the strategy/product owner. **Decides:** which unknown to retire next and funds the
  test. **Agent role:** maps and **recommends** the riskiest unknown; the human decides. **Override /
  default autonomy:** default = map-and-recommend (level 1); the human may re-rank risk or surface an
  unknown the map missed. The learn-next decision is a human call.

## Worked example

Bet (de-identified CPG/beverage operator): the action-bearing alert. **known-known:** recipients
understand the trigger [F1, n=9]. **known-unknown:** will an action-bearing alert raise unaided-action
rate? **unknown-known (tacit):** reviewers already re-check the same 5 systems by habit. **unknown-
unknown (surfaced):** could an over-eager alert cause an *incorrect* action a human then trusts?
Riskiest = the unknown-unknown (a wrong auto-action erodes trust irreversibly). Cheapest test = a
wizard-of-oz alert with a human gate on 10 cases. 🟡 Learn this next · trigger: gate catches 100% of
wrong actions · expiry: next sprint. Handed to `validation-planner`.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "We listed everything we know we don't know" | Stopping at known-unknowns misses the dangerous quadrant; force the "what would surprise us?" pass for unknown-unknowns. |
| "We're sure about that one" | A "known" with no proof is an assumption; tag it and demote it to a known-unknown. |
| "Several unknowns are all critical" | A flat list of unknowns paralyzes the team; converge on the single riskiest one to retire next. |
| "We've named the riskiest gap, that's enough" | Naming the gap with no test stalls learning; name the cheapest experiment that retires it. |

## Red Flags

- An empty unknown-unknown quadrant
- A "known" placed with no evidence cited
- More than one unknown tagged as "the riskiest"
- A riskiest unknown named with no cheapest test attached

## Verification

- [ ] All 4 quadrants are filled (the unknown-unknown pass happened)
- [ ] Every placement carries an evidence tag (grep for observed/reported/assumed)
- [ ] Exactly 1 riskiest unknown is named
- [ ] It has a named cheapest test
- [ ] The learn-next light is VALID — owner + numeric trigger + expiry/revisit + captured dissent (else no light)

## Failure modes

- **Only the known-unknowns.** Listing what you already know you don't know misses the dangerous
  quadrant — force the "what would surprise us?" pass for unknown-unknowns.
- **Confidence with no evidence.** A "known" off no proof is an assumption — tag it and demote it.
- **No single riskiest pick.** A flat list of unknowns paralyzes — converge on the one to retire next.
- **Riskiest unknown, no test.** Naming the gap without the cheapest test stalls learning — name the
  experiment.

## Eval signals

How you know it worked: (1) claims fill all four quadrants (the unknown-unknown pass happened); (2) every
placement carries a tag; (3) exactly one riskiest unknown is named; (4) it has a cheapest-test. A map
with an empty unknown-unknown quadrant **fails** — re-run the "what would surprise us?" pass.

## Output format

Every completed map names exactly one riskiest unknown, one cheapest test, and the accountable product
or research owner; it closes learn-next with one valid light carrying numeric trigger and revisit, then
hands the test to `validation-planner`. A concept-shaped near miss routes to `concept-creator`.

```markdown
## Known/Unknown Map — <bet>
| | Known | Unknown |
|---|---|---|
| Known | <known-known> [Fx] | <known-unknown> |
| Unknown | <unknown-known, tacit> | <unknown-unknown, surfaced> |
- Riskiest unknown: <…>  ·  Cheapest test: <…>  ·  Decision: 🟢/🟡/🔴
```

## Micro-decisions

The small judgment calls that serve the known/unknown schema (decision points from the canonical POV Assumptions section):

- **Each unknown is bucketed by testability** (known-known / known-unknown / unknown-unknown) → a fact, a metric, or a test. `[observed]`
- **Exactly one "riskiest" is named** so the prototype has a single primary learning goal. `[assumed: to test]`
- **The riskiest is measured by two signals together** so a false positive can't masquerade as success. `[assumed: to test]`

## Related skills

- flywheel-mapper — the compounding frame the uncertainties sit around
- validation-planner — designs the test that retires the riskiest unknown
- hypothesis-creator — turns a known-unknown into a falsifiable bet
- concept-creator — proposes concepts that resolve the unknowns
- Template: `../../references/templates/3-1-Build_test-plan.template.md` — frames the cheapest test that retires the unknown
- Framework: evidence-tagging — knowns cite evidence; unknowns are labeled, not hidden
- Library: `optional companion skill: assumption-mapping` — plot assumptions by importance × certainty
