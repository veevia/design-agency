---
name: journey-mapping-creator
title: Map one persona's current-state journey across flywheel stages
status: stable
description: Map one persona's current-state journey — six flywheel stages with doing/thinking/feeling/pain/opportunity, the moments of truth, and the human-gate (HITL) stage — emitting both a Markdown journey and a focused HTML strip. Use when a persona exists and its end-to-end path must be mapped; when someone asks to map the user journey, chart the as-is or current-state flow from trigger to goal, diagram the steps and feelings across an experience, or locate where the pains, drop-offs, and worst moments sit — even when they only describe "what the user feels at each step" or "the end-to-end experience" without saying "journey map". Load in Understand.
metadata:
  phase: Understand
  duration: 1-2 hours
  title: Map one persona's current-state journey across flywheel stages
  status: stable
  kind: module
  single_responsibility: Map one persona's current-state journey across stages.
  when_to_load:
  - A persona exists and its end-to-end current-state path must be mapped
  - The team needs to locate pains, opportunities, and the human gate across the flow
  done_when:
  - Six stages each carry doing/thinking/feeling/pain/opportunity, evidence-tagged
  - The moment of truth and the human-gate (HITL) stage are named
  - Both a Markdown journey and a focused HTML strip are emitted
  subagent:
    dispatch_as: journey-mapping-creator-subagent
    reads: a persona + evidence-tagged findings
    emits: a journey map (.md) + a journey strip (.html)
    handoff_to: pain-point-mapper
---

# Journey Mapping Creator

**TL;DR:** Map one persona's current-state path across six stages — doing, thinking, feeling, pain,
opportunity — aligned to the detect→act→learn flywheel, naming the moment of truth and the human-gate
stage, and emit it as both a Markdown journey and a focused HTML strip (one persona, evidence-tagged).

## Overview

Maps one persona's current-state path across six flywheel stages — doing, thinking, feeling, pain,
opportunity — naming the moment of truth and the human-gate stage, emitted as both a Markdown journey and
a focused HTML strip. It matters because a doing-only journey with no emotion layer or named HITL gate
hides exactly where adoption is won or lost.

## When to use

- A persona exists and its end-to-end current-state path must be mapped.
- You need to locate where pains, opportunities, and the human gate sit across the flow.

## When NOT to use

- You have no persona yet — go to `persona-archetype-creator`.
- You only need the ranked pains, not the path — that is `pain-point-mapper`.

## Method (steps)

1. **Set the scenario + persona (H5).** One line: which user, which end-to-end episode.
2. **Lay the six stages (H1).** Trigger → … → act → learn, aligned to the flywheel
   (Sense · Qualify · Assess · Decide · Inform · Learn).
3. **Fill each stage from evidence (H17).** Doing / thinking / feeling / pain / opportunity, tagged.
   *If an emotion is inferred not observed, tag it `assumed`.*
4. **Mark the moment of truth + the human gate.** *If the journey has no human-gate stage, it is not an
   agentic journey — name the HITL stage (the Decide gate) explicitly.*
5. **Grade and quantify (H17 evidence-tagging `[GATE]`).** Tag every stage observation, pain, and
   emotion `observed` / `reported` / `assumed` — at least **3** tags across the journey, inferred
   emotions tagged `assumed` not stated as fact — and carry at least **3** concrete numbers (the 6
   stage count, each pain's impact×frequency score, the moment-of-truth current→desired metric) so the
   map points the downstream owner at quantified pain, not adjectives.
6. **Emit both formats.** Write the `.md` journey and the focused `.html` strip from the same schema.

## Heuristics

- **H1 understand-before-solution `[GATE]`** — the current-state path precedes any solution.
- **H17 evidence-tagging `[GATE]`** — each stage's doing/feeling/pain carries observed/reported/assumed.
- **H5 human-centered** — the journey is the user's lived episode, not the system's data flow.
- **H21 handoff-sufficiency** — pains + opportunities carry enough for the pain map to consume them.

## Data structure

The configurable schema (one journey); reuse for any use case:

```yaml
journey:
  persona: P#
  scenario: <one-line episode>
  stages:                       # 6, aligned to the flywheel
    - {stage: Sense,   doing: <>, thinking: <>, feeling: <>, pain: <>, opportunity: <>, evidence: F#}
    - {stage: Qualify, ...}
    - {stage: Assess,  ...}
    - {stage: Decide,  ..., hitl: true}   # the human gate
    - {stage: Inform,  ...}
    - {stage: Learn,   ...}
  moments_of_truth: [{stage: Decide, why: <>, current: <today>, desired: <target>}]   # 2–4 per journey
  pains: [{id: 1, pain: <>, stage: <>, evidence: observed|reported|assumed, impact: high|med|low, frequency: high|med|low}]
  opportunities: [{id: 1, addresses: [pain#], hmw: "How might we <> so that <>?", effort: low|med|high}]
  design_implications: {must: <tied to a moment of truth>, should: <from pain ranking>, avoid: <anti-pattern>}
  hitl_stage: Decide
```

## HITL configuration

- **Human role:** the research lead. **Decides:** whether the journey is faithful and approves the
  stages. **Agent role:** drafts the stages + opportunities and **recommends** the moment of truth; the
  human commits. **Override / default autonomy:** default = draft-and-recommend (level 1); the human may
  re-tag an emotion or reject an opportunity not grounded in a pain.

## Worked example

De-identified CPG/beverage operator: the **Ingredient-Quality Reviewer**'s spec-change journey. Sense
(an alert fires — "something changed" — anxious — role-irrelevant) `[observed | F1, F3]` → Qualify →
Assess → **Decide** (the human gate: verify → approve/override — accountable) `[observed | F2]` → Inform
→ Learn. Moment of truth = **Decide** (89% detect vs 11% act); `hitl_stage: Decide`. Emitted as
`journey-map.md` + `journey-map.html`.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "The steps users take are enough — emotion is fluff" | A doing-only journey misses the lived experience that drives adoption; fill thinking + feeling for every stage. |
| "We can list the pains and add opportunities later" | A pain that goes nowhere wastes the map and stalls design; pair every pain with an opportunity in the same pass. |
| "It's obvious where the human decides" | An agentic journey with no named HITL stage hides the gate the design must serve; mark the Decide stage explicitly. |
| "I'll infer the feelings from the data" | An inferred emotion stated as fact fabricates certainty; tag any non-observed emotion `assumed`. |
| "One format is enough for now" | Skipping the HTML strip leaves the journey unshareable in the design system; emit both the `.md` and the `.html` from one schema. |

## Red Flags

- Stages list only what the user does, with no thinking/feeling line
- A pain appears with no paired opportunity
- No stage is marked as the human-gate (HITL) stage
- An emotion is stated as fact with no observed/assumed tag
- Only the Markdown (or only the HTML) artifact exists

## Verification

- [ ] All 6 stages carry doing/thinking/feeling/pain/opportunity (count: 6 stages)
- [ ] Every pain is paired with an opportunity (1:1 pain-to-opportunity count)
- [ ] Exactly one stage is marked the HITL stage (`grep` for `hitl: true`)
- [ ] Each stage's pain/feeling carries an evidence tag — at least 3 `observed`/`reported`/`assumed` tags (`grep -c "\[observed\|reported\|assumed"`)
- [ ] At least 3 concrete numbers (6-stage count, pain impact×frequency scores, moment-of-truth current→desired metric) appear — grep the journey
- [ ] Both `journey-map.md` and `journey-map.html` are emitted (file check)

## Failure modes

- **No emotion layer.** Doing-only stages miss the lived experience — fill thinking + feeling per stage.
- **A pain with no opportunity.** A pain that goes nowhere wastes the map — pair each pain with an opportunity.
- **No human gate named.** An agentic journey with no HITL stage hides the gate — name the Decide stage explicitly.

## Eval signals

How you know it worked: (1) ≥ 6 stages each with doing/thinking/feeling/pain; (2) ≥ 1 moment of truth;
(3) the HITL stage named; (4) both `.md` and `.html` emitted. A journey with a pain that has no
opportunity **fails** — pair each pain with an opportunity.

## Output format

**Markdown** (`journey-map.md`): `# Journey — <persona>` · Scenario · a 6-row stage table
(doing/thinking/feeling/pain/opportunity, tagged) · Moments of truth · HITL stage.

**HTML** (`journey-map.html`): a single focused **journey strip** (6 stage columns with an emotion line
and the human-gate marked), inheriting the design system — one artifact, not a multi-screen app.

## Micro-decisions

The small judgment calls that serve the `journey` schema (decision points lifted from the canonical journey-map template):

- **Stages stay at one level of abstraction** and align to the 6 flywheel beats (Sense→Learn) so journeys stay comparable — sets `stages[]`. `[observed]`
- **Pains rank by impact × frequency**, each evidence-tagged — sets `pains[]`; never invented to fill the grid. `[reported]`
- **2–4 moments of truth carry current → desired state** — the steps where adoption is won or lost. `[reported]`
- **The journey ends in design implications** (Must / Should / Avoid), not a description — and exactly one stage is the `hitl_stage`. `[observed]`

## Related skills

- persona-archetype-creator — supplies the persona whose path this maps
- pain-point-mapper — consumes the journey's pains, ranked
- Template: `../../references/templates/1-4-Understand_journey-map.template.md`
- Framework: evidence-tagging + design-thinking-loop (the Understand phase)
- Library: `optional companion skill: user-journey-map`
