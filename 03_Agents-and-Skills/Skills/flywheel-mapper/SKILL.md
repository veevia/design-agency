---
name: flywheel-mapper
title: Map a compounding flywheel from a bet
status: stable
description: Map how a chosen bet compounds into a self-reinforcing flywheel — each stage feeding the next so value grows with use — and name the weakest link. The single-job split-out from strategy-assist. De-identified by construction. Use when a bet must be shown to compound, not just ship once; when a strategy feels like a funnel and must be turned into a real loop with its weakest reinforcing link surfaced before investment; when an exec asks how this gets stronger over time and you must diagram the compounding mechanism; when someone wants to name the stage most likely to break the growth loop, or test whether this is actually a flywheel or just a sequence dressed as one — even if they never say "flywheel."
metadata:
  phase: Identify
  duration: 0.5 day
  title: Map a compounding flywheel from a bet
  status: stable
  kind: module
  single_responsibility: Map a compounding flywheel from a bet and name its weakest link.
  when_to_load:
  - A bet must be shown to compound (value grows with use), not just ship once
  - A strategy needs its weakest reinforcing link surfaced before investment
  done_when:
  - The flywheel names each stage and how it feeds the next into a closed loop
  - The compounding mechanism (why value grows with use) is explicit, not assumed
  - The weakest link is named with what would strengthen it
  applies-to: flywheel mapping, growth-loop strategy
  subagent:
    dispatch_as: flywheel-mapper-subagent
    reads: the prioritized bet + outcome
    emits: a flywheel map with stages + weakest link
    handoff_to: concept-creator
---

# Flywheel Mapper

**TL;DR:** Map the bet as a closed loop where each stage feeds the next so value compounds with use, and
name the weakest link — so the strategy is a flywheel, not a one-shot feature.

## Overview

Maps a chosen bet as a closed loop where each stage feeds the next so value compounds with use, and names the
weakest link. It matters because a sequence that never feeds back is a funnel dressed as strategy; an explicit
compounding mechanism and a named weak link show why the bet grows rather than just ships once.

## When to use

- You need to show why a bet compounds over time, not just ships once.
- A strategy needs its weakest reinforcing link surfaced before you invest.

## When NOT to use

- The bet is not chosen — go to `pathfinder-prioritizer`.
- The question is about uncertainty, not compounding — that is `known-unknown-mapper`.
- You need a concrete concept to test — that is `concept-creator`.

## Method (steps)

1. **State the bet + outcome.** What compounds, and the business outcome it serves.
2. **Name the stages (H3).** The sequence of activities (e.g. detect → assess → act → learn) that form
   the loop.
3. **Close the loop.** Show how the last stage feeds the first — the output of "learn" improves "detect".
4. **State the compounding mechanism (H22).** Why each turn makes the next cheaper/better — *if you can't
   say why each turn improves the next, it's a funnel, not a flywheel.*
5. **Name the weakest link (H15).** The stage most likely to break the loop, and what would strengthen it.
6. **Hand off** the map to `concept-creator` / the strategy doc.
7. **Decide the weakest link with a VALID light — or drop it.** If you close the invest/iterate call with
   a 🟢/🟡/🔴, it MUST carry an **owner**, a **numeric trigger** (e.g. *stop if the loop fails to improve
   ≥ 10% over 3 turns*), an **expiry/revisit** date, and **captured dissent**. If the map only diagnoses
   the loop and doesn't decide, emit **no** light rather than a bare one.

## Heuristics

- **H3 convergence** — one loop, named stages, not a vague diagram.
- **H22 business-outcome linkage `[GATE]`** — the flywheel turns on a real outcome.
- **H15 data-reality** — each stage's data/feedback actually exists or is named as a gap.
- **H18 traffic-light** — the invest/iterate call on the loop closes with one light.

## Data structure

The configurable schema — a HITL map (per flywheel stage: owner + autonomy + handoff):

```yaml
map:
  - {stage: Sense, owner: agent|human|shared, agent_turn: <>, human_turn: <>, handoff: <>, autonomy: L0|L1|L2}
escalations: [{when: <condition>, to: <role>}]
hitl_stage: Decide            # the one human gate; Learn loops back to Sense (compounding)
```

## HITL configuration

- **Human role:** the strategy owner. **Decides:** whether to invest behind the loop and which weak link
  to fix first. **Agent role:** maps the loop and **recommends** the weakest link; the human decides.
  **Override / default autonomy:** default = map-and-recommend (level 1); the human may re-order stages
  or reject an unsupported compounding claim. The invest decision is a human call.

## Worked example

Bet (de-identified CPG/beverage operator): the action-bearing alert. Flywheel: **Detect** (signal in) →
**Assess** (score impact) → **Act** (alert with action + human disposition) → **Learn** (outcomes feed
back). Compounding: every dispositioned alert labels data that sharpens the next impact score, so
relevance rises and false alerts fall with use [traces F2/F3, n=9]. Weakest link = **Act** (today only
11% of alerts are actionable) — strengthen by making each alert carry action + owner + due. 🟡 Invest in
Act first · trigger: unaided-action rate ≥ 50% · expiry: next quarter. Handed to `concept-creator`.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "The steps flow nicely, that's the flywheel" | A sequence that doesn't feed back is a funnel, not a flywheel; close the last-to-first link explicitly. |
| "It just gets better over time" | Compounding asserted with no mechanism is hope; state why each turn makes the next cheaper or better. |
| "Every stage looks solid" | A loop with no named risk hides the real work; name the link most likely to break it. |
| "The learn stage will have data eventually" | A feedback stage with no data source is fiction; name the source or flag it as a gap. |

## Red Flags

- A loop whose last stage doesn't feed the first
- A compounding claim with no stated mechanism
- No weakest link named in the loop
- A feedback stage with no real data source

## Verification

- [ ] The loop closes — the last stage feeds the first
- [ ] The compounding mechanism is stated explicitly with ≥1 finding ID
- [ ] The weakest link is named with what would strengthen it
- [ ] Each stage names a data source or a flagged gap (grep the map)
- [ ] Any invest/iterate light is VALID — owner + numeric trigger + expiry/revisit + captured dissent (or no light)

## Failure modes

- **Open loop.** A sequence that doesn't feed back is a funnel, not a flywheel — close the last→first
  link.
- **Asserted compounding.** "It gets better over time" with no mechanism is hope — state why each turn
  improves the next.
- **No weakest link.** A loop with no named risk hides the real work — name the link most likely to break.
- **Data that isn't there.** A feedback stage with no data source is fiction — name the source or flag
  the gap.

## Eval signals

How you know it worked: (1) the loop closes (last stage feeds first); (2) the compounding mechanism is
explicit; (3) the weakest link is named with a fix; (4) each stage's data is real or flagged as a gap. A
flywheel with no compounding mechanism **fails** — it is a funnel; make value-grows-with-use explicit.

## Output format

Every completed loop names the sequencing/strategy owner, closes invest/iterate with one valid light
(numeric trigger, expiry, dissent), and hands the weakest-link action to `concept-creator` or the named
strategy owner. An uncertainty-shaped near miss routes to `known-unknown-mapper` without drawing a loop.

```markdown
## Flywheel — <bet>
- Stages: detect → assess → act → learn → (back to detect)
- Compounding: <why each turn improves the next> [Fx]
- Weakest link: <stage> — <what strengthens it>
- Invest decision: 🟢/🟡/🔴
```

## Micro-decisions

The small judgment calls that serve the flywheel/HITL schema (structure from the SFO synthetic-field-ops HITL map):

- **Each flywheel stage names a single owner** (agent / human / shared) and an autonomy level (L0 / L1 / L2). `[observed]`
- **Exactly one stage is the human gate** (Decide) — regulator-facing decisions stay L0 (no agent score). `[reported]`
- **Learn loops back to Sense explicitly** — the map encodes the compounding loop, not a dead end. `[reported]`

## Related skills

- pathfinder-prioritizer — supplies the prioritized bet
- known-unknown-mapper — maps the uncertainty around the loop
- concept-creator — turns the loop into a testable concept
- iteration-designer — feeds the "learn" stage back into the loop
- Template: `../../references/templates/0-1-Intake_initiative.template.md` — the strategic frame the loop serves
- Framework: traffic-light-decisions — the invest/iterate call closes with one light
- Library: `optional companion skill: start-at-the-end` · `long-term-goal` — the 2-year north star the loop compounds toward
