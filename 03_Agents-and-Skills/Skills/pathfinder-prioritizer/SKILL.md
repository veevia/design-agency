---
name: pathfinder-prioritizer
title: Rank opportunities by value, confidence, and effort
status: stable
description: Rank framed opportunities into a sequenced plan using an explicit value × confidence × effort score, showing the math and surfacing the single highest-value next bet. Use when several opportunities or HMWs compete and one must be sequenced first, or a roadmap is a feature dump that needs a defensible ranking; when someone asks which bet to do first, how to sequence a backlog, for a defensible reason one item outranks another, or to route risky high-value bets to a test instead of the top of the queue — even phrased as "we have budget for one, which goes first?" without naming prioritization. Load in Identify.
metadata:
  phase: Identify
  duration: 0.5 day
  title: Rank opportunities by value, confidence, and effort
  status: stable
  kind: module
  single_responsibility: Rank framed opportunities into a sequenced plan by value, confidence, and effort.
  when_to_load:
  - Multiple framed opportunities/HMWs compete and must be sequenced
  - A roadmap is a feature dump and needs a defensible ranking
  done_when:
  - Every opportunity carries an explicit value × confidence × effort score
  - The ranking surfaces ONE highest-value next bet with a stated rationale
  - Low-confidence high-value bets are routed to a test, not silently ranked high
  applies-to: prioritization, opportunity ranking, sequencing
  subagent:
    dispatch_as: pathfinder-prioritizer-subagent
    reads: framed opportunities / HMW clusters + evidence
    emits: a ranked, sequenced opportunity plan
    handoff_to: design-pov-author
---

# Pathfinder Prioritizer

**TL;DR:** Score each opportunity on value × confidence × effort and surface the one highest-value next
bet — so the sequence is a defensible plan, not a feature dump or the loudest stakeholder's wish.

## Overview

Scores each framed opportunity on value × confidence × effort, shows the math, and surfaces the single highest-value
next bet. It matters because ranking by gut hands the roadmap to the loudest voice and burns budget on hope; an
explicit score makes the sequence defensible and routes risky bets to a test first.

## When to use

- Several framed opportunities compete and one must go first.
- A roadmap needs a defensible ranking instead of a flat backlog.

## When NOT to use

- Opportunities are not framed yet — go to `hmw-opportunity-generator`.
- You need a single yes/no decision — that is `traffic-light-decider`.
- You need the full plan-of-record/SOW — that is `engagement-scoping-assist`.

## Method (steps)

1. **List the candidates.** The framed opportunities / HMW clusters to rank.
2. **Score three axes (H15).** Value (outcome impact), confidence (evidence strength), effort (build
   cost) — each on a simple scale, stated, not guessed silently.
3. **Compute the order.** Rank by value × confidence ÷ effort (or an explicit equivalent); show the math.
4. **Surface the one next bet (H3).** Name the single highest-value bet to sequence first, with rationale.
5. **Route the risky ones.** *If a bet is high-value but low-confidence, route it to a test*
   (`validation-planner`), not to the top of the build queue on hope.
6. **Hand off** the ranked plan to `design-pov-author`.
7. **Tag evidence + close the sequence with a VALID light.** Carry ≥3 `observed`/`reported`/`assumed`
   tags on the value/confidence scores. The sequencing 🟢/🟡/🔴 MUST name an **owner**, a **numeric
   re-sequence trigger** (e.g. *re-rank if the top bet's confidence test reads < 2 of 3 signals*), an
   **expiry/revisit** date, and **captured dissent** — a light missing any of these is invalid.

## Heuristics

- **H3 convergence `[GATE]`** — the ranking converges on ONE next bet, not a tie.
- **H18 traffic-light `[GATE]`** — the sequencing decision closes with one light.
- **H22 business-outcome linkage** — value is scored against a real business outcome.
- **H15 data-reality** — effort scores reflect what the data/tools actually support.

## HITL configuration

- **Human role:** the product owner / betting table. **Decides:** the committed sequence and the next
  bet. **Agent role:** scores and ranks; **recommends** the order, the human commits. **Override /
  default autonomy:** default = score-and-recommend (level 1); the human may reweight the axes or
  override a rank with stated reason. The committed sequence is a human call.

## Worked example

Candidates (de-identified CPG/beverage operator): A *action-bearing alert* (value 5, confidence 5 [F2,
n=9], effort 2); B *unified spec view across 5 systems* (value 5, confidence 4, effort 5); C *blast-
radius map* (value 4, confidence 3, effort 4). Scores (v×c÷e): A=12.5, C=3.0, B=4.0. Next bet = **A**
(highest value, strongest evidence, lowest effort). B deferred (effort), C routed to a test (confidence
3). 🟢 Sequence: A → C-test → B. Handed to `design-pov-author`.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "I know which one matters most" | Ranking by gut invites the loudest voice; score value, confidence, and effort explicitly and show the math. |
| "It's high value, build it now" | A high-value, low-confidence bet built on hope burns the budget; route it to a test before the build queue. |
| "These two are both the top pick" | A tie with no tiebreak stalls the team; force exactly one next bet with a stated rationale. |
| "It's a quick build" | Effort guessed without the data is wrong; score effort against what the data and tools actually support. |

## Red Flags

- A ranking with no visible value/confidence/effort scores
- A high-value, low-confidence bet at the top of the build queue
- Two bets tied for first with no tiebreak
- Effort scores that ignore whether the data exists

## Verification

- [ ] 100% of candidates carry value × confidence × effort scores
- [ ] The scoring math is shown (e.g. v×c÷e)
- [ ] Exactly 1 next bet is named with a rationale
- [ ] High-value/low-confidence bets are routed to a test, not ranked high
- [ ] ≥3 material claims carry an `observed`/`reported`/`assumed` tag (grep the artifact)
- [ ] The sequencing light is VALID — owner + numeric re-sequence trigger + expiry/revisit + captured dissent

## Failure modes

- **Hidden scoring.** Ranking by gut invites the loudest voice — score value/confidence/effort
  explicitly and show the math.
- **High-value, low-confidence at the top.** Building on hope burns the budget — route low-confidence
  bets to a test first.
- **Ties with no tiebreak.** Two "top" bets stall the team — force one next bet with a rationale.
- **Effort ignoring data reality.** Underestimating because the data isn't there — score effort against
  what the data/tools actually support.

## Eval signals

How you know it worked: (1) 100% of candidates carry value × confidence × effort scores; (2) the math is
shown; (3) exactly one next bet is named; (4) high-value/low-confidence bets are routed to a test. A
ranking with no explicit scores **fails** — make the axes visible.

## Output format

Every completed ranking shows all candidate math, names exactly one winner, assigns the product owner,
closes the sequence with one valid light (numeric re-sequence trigger, expiry, dissent), and hands the
winner to `design-pov-author`. A supplied opportunity fixture must be scored, not replaced by intake.

```markdown
## Priority Ranking — <opportunity set>
| Opp | Value | Confidence | Effort | Score | Note |
|---|---|---|---|---|---|
| A <…> | 5 | 5 | 2 | 12.5 | next bet |
- Next bet: A — <rationale>  ·  Routed to test: C (confidence low)
- Decision: 🟢/🟡/🔴
```

## Micro-decisions

The small judgment calls that serve the prioritization schema (weighted-criteria model from the canonical decision-matrix practice):

- **Options score on impact × effort against weighted criteria**, not the loudest voice. `[observed]`
- **The criteria are agreed before scoring** — the scorecard can't be reverse-engineered to a favourite. `[reported]`
- **Ties break toward the riskiest-assumption-retiring option**, not the cheapest. `[assumed: method]`

## Related skills

- hmw-opportunity-generator — supplies the candidates
- traffic-light-decider — closes the sequencing decision
- design-pov-author — turns the top bet into a POV
- engagement-scoping-assist — wraps the sequence into a plan-of-record
- Template: `../../references/templates/0-0-Ops_execution-plan.template.md` — the sequence this ranking feeds
- Framework: traffic-light-decisions — the sequencing call closes with one light
- Library: `optional companion skill: decision-matrix` · `note-and-vote` — score + converge on the next bet
