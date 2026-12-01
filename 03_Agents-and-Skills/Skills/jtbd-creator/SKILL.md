---
name: jtbd-creator
title: Derive one Job-To-Be-Done from a persona and findings
status: stable
description: Derive one Job-To-Be-Done — a when/want/so-that statement with the current solution, desired outcomes, switch triggers, and the four forces — from a persona and findings, emitting both a Markdown job and a focused HTML card. Use when a persona exists and its underlying job must be made explicit and testable, or a POV or hypothesis needs the job a user hires the product to do; when someone asks what job the user is really trying to get done, what outcome the customer is chasing, why people switch (the four forces or switch triggers), or to turn interview findings into the core job — even phrased as "what are they really trying to accomplish?" without naming JTBD. Load in Understand.
metadata:
  phase: Understand
  duration: 1 hour
  title: Derive one Job-To-Be-Done from a persona and findings
  status: stable
  kind: module
  single_responsibility: Derive one Job-To-Be-Done from a persona and research findings.
  when_to_load:
  - A persona exists and its underlying job must be made explicit and testable
  - A POV or hypothesis needs the job a user is hiring the product to do
  done_when:
  - The job is stated as when/want/so-that, with no solution baked in
  - The current solution and at least one measurable desired outcome are captured
  - Both a Markdown job and a focused HTML card are emitted
  subagent:
    dispatch_as: jtbd-creator-subagent
    reads: a persona + evidence-tagged findings
    emits: a JTBD (.md) + a JTBD card (.html)
    handoff_to: journey-mapping-creator
---

# JTBD Creator

**TL;DR:** Make the job a user is *hiring* the product to do explicit — a when/want/so-that statement
plus the current solution, desired outcomes, switch triggers, and the four forces — against a
configurable schema, emitted as both a Markdown job and a focused HTML card (the job, never the feature).

## Overview

Derives one Job-To-Be-Done — a when/want/so-that statement with the current solution, measurable desired
outcomes, switch triggers, and the four forces — from a persona and findings, emitted as both a Markdown
job and an HTML card. It matters because a job with a feature baked in, or its forces ignored, designs
the solution before the problem is even understood.

## When to use

- A persona exists and you need the underlying job, stated testably.
- A POV or hypothesis needs the job, not a feature wish.

## When NOT to use

- You have no persona yet — go to `persona-archetype-creator`.
- You need the step-by-step path — that is `journey-mapping-creator`.

## Method (steps)

1. **Anchor on the struggling moment (H5).** Find where the persona is stuck today, from evidence.
2. **Write the job as when/want/so-that (H1).** State the motivation and outcome — never a feature.
   *If the sentence names a UI, it is a solution — restate it as a job.*
3. **Capture the current solution + desired outcomes (H17).** How they cope today and how they'd measure
   success. *If no current solution is observed, mark it `assumed` and flag it.*
4. **Map the four forces.** Push · pull · anxiety · habit. *If anxiety + habit outweigh push + pull, the
   switch won't happen — flag the adoption risk.*
5. **Emit both formats.** Write the `.md` job and the focused `.html` card from the same schema.

## Heuristics

- **H1 understand-before-solution `[GATE]`** — the job names a motivation + outcome, not a feature.
- **H17 evidence-tagging `[GATE]`** — current solution and outcomes carry observed/reported/assumed.
- **H5 human-centered** — anchored on the user's real struggle, not the product's hope.
- **H21 handoff-sufficiency** — the job carries a measurable desired outcome the POV can consume.

## Data structure

The configurable schema — a full **JTBD analysis** per template 1-3 (persona + goals + challenges +
signals + a multi-job mapping + opportunity canvases + a process landscape), not a single job:

```yaml
# IDs: G# goals · C# challenges · SS# success-signals · KS# key-signals · J# jobs · 5.x opportunities · P# process
persona: {role: <>, functional_team: <>, critical_tools: [<>], key_collaborators: [<>]}
goals:           [{id: G1, goal: <>, motivation: <why it matters>}]
challenges:      [{id: C1, challenge: <>, impact: <>, hmw: "How might we <>?"}]   # the Problem Space
umbrella_hmw:    "How might we <persona> <progress> while <reducing friction>?"
success_signals: [{id: SS1, signal: <observable improvement>}]
key_signals:     [{id: KS1, signal: <>, authoritative_system: <system of record>, metric: <>}]
jobs:                                          # §4 JTBD mapping — multiple jobs, one carries the bet
  - id: J1
    statement: "When <situation>, I want <motivation>, so I can <outcome>"
    type: functional|emotional|social
    key_challenge: C#
    success_signal: SS#
    forces: {push: <away from today>, pull: <toward new>, anxiety: <fear>, habit: <inertia>}
opportunities:   [{id: "5.1", linked_jtbd: J#, linked_challenges: [C#], linked_signals: [KS#],
                   problem: <>, todays_alternative: <>, where_ai_helps: <RAG|ontology|agentic-UX>,
                   success_metric: <>}]        # §5 Product Opportunity canvas
process:         [{id: P1, stage: <>, touchpoint: <>, authoritative_system: <>, role: <>}]   # Appendix A
evidence:        [F#, ...]
```

## HITL configuration

- **Human role:** the research lead. **Decides:** whether the job is faithful (a job, not a feature) and
  approves it. **Agent role:** drafts the job + the forces and **recommends** the framing; the human
  commits. **Override / default autonomy:** default = draft-and-recommend (level 1); the human may
  reword the statement or reject a feature masquerading as a job.

## Worked example

De-identified CPG/beverage operator: **J3** for the reviewer — *"When a spec-change alert arrives, I want
the exact required action, so I can release or hold the lot unaided."* Current solution: re-checks 3
systems by hand `[observed | F6]`; desired outcome: unaided-action ≥ 80% (measure: completion rate);
forces — push = manual rework, pull = a stated action, anxiety = trusting the agent, habit = own
checklist. Emitted as `jtbd.md` + `jtbd.html`.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "Naming the dashboard in the job is just being concrete" | A statement that names a UI is a solution, not a job; restate it as a motivation and outcome with no feature. |
| "We don't need today's workaround to write the job" | A job with no current-solution baseline can't show the gap worth closing; capture the observed workaround first. |
| "Push and pull are the forces that matter" | Skipping anxiety and habit hides why a switch stalls even with strong pull; map all four forces. |
| "A measurable outcome can come later" | A desired outcome with no measure can't be tested or handed to a POV; attach a metric such as unaided-action >= 80%. |
| "The Markdown is enough to share the job" | Without the HTML card the job never enters the design system; emit both from the same schema. |

## Red Flags

- The job statement names a screen, button, or feature
- No current workaround is captured, so the gap is invisible
- Only push/pull are listed; anxiety and habit are missing
- The desired outcome has no measure attached
- Only one of the `.md` / `.html` artifacts exists

## Verification

- [ ] The statement is when/want/so-that with no feature named (`grep` for a UI noun → 0 hits)
- [ ] A current solution and >=1 measured desired outcome are captured (a number is present)
- [ ] All four forces are filled — push/pull/anxiety/habit (count = 4)
- [ ] Current solution and outcomes carry evidence tags (`grep -c "\[observed\|reported\|assumed"`)
- [ ] Both `jtbd.md` and `jtbd.html` are emitted (file check)

## Failure modes

- **A solution baked in.** "When X, I want a dashboard" is a feature — restate it as a motivation and outcome.
- **No current solution.** A job with no baseline can't show the gap — capture today's workaround, observed.
- **Forces ignored.** Skipping anxiety + habit hides why a switch stalls — map all four forces.

## Eval signals

How you know it worked: (1) the statement is when/want/so-that with no feature; (2) a current solution +
≥ 1 desired outcome with a measure; (3) the four forces are named; (4) both `.md` and `.html` are
emitted. A job with a solution baked in **fails** — restate it as a job.

## Output format

**Markdown** (`jtbd.md`): `# JTBD — <persona>` · Statement · Type · Current solution · Desired outcomes
(measured) · Switch triggers · Four forces · Evidence — tagged.

**HTML** (`jtbd.html`): a single focused **JTBD card** (the when/want/so-that statement, a four-forces
mini-diagram, desired-outcome chips), inheriting the design system — one artifact, not a multi-screen app.

## Micro-decisions

The small judgment calls that serve the `job` schema (decision points lifted from the canonical JTBD template):

- **Every JTBD links upstream IDs** (J# → C# → KS#) so the job's evidence base is traceable to a challenge and a measurable key-signal on a named authoritative system. `[reported]`
- **The job is a `When… I want… so I can…` statement, never a feature** — sets `statement`. `[observed]`
- **All four forces are filled** (push / pull / anxiety / habit) — a job missing anxiety or habit is half-analysed. `[reported]`
- **Each opportunity uses the canvas with a "Where AI can help" row** — solution directions stay broad (data / integration / automation / AI), never AI-only. `[assumed: design]`

## Related skills

- persona-archetype-creator — supplies the persona this job belongs to
- journey-mapping-creator — maps the path toward the job's outcome
- Template: `../../references/templates/1-3-Understand_jtbd.template.md`
- Framework: evidence-tagging + house-principles (#2 solve the right problem first)
- Library: `optional companion skill: jobs-to-be-done`
