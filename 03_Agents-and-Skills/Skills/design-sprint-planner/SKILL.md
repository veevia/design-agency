---
name: design-sprint-planner
title: Plan a time-boxed design sprint that forces one decision
status: stable
description: Plan a time-boxed design sprint whose last day produces one named decision, mapping each day to a goal and the participants/artifacts it needs, with a named decider who makes the binding call. The single-job split-out from uxr-assist. Use when a decision under uncertainty must be forced inside a fixed time-box, or a cross-functional group needs a day-by-day plan that ends in one binding call; when someone asks to set up a sprint, plan a time-boxed week to pick one direction by a deadline, force the call between competing options, lay out a map→sketch→decide→prototype→test week, or name a decider so the team stops debating and decides — even phrased as "we keep going in circles" or "turn this align-on-direction mush into a decision" without naming a design sprint. Load in Understand, not when breadth or analysis is the need.
metadata:
  phase: Understand
  duration: planning 0.5 day (sprint itself 2-5 days)
  title: Plan a time-boxed design sprint that forces one decision
  status: stable
  kind: module
  single_responsibility: Plan a time-boxed design sprint that forces one named decision by the last day.
  when_to_load:
  - A decision under uncertainty must be forced inside a fixed time-box
  - A cross-functional group needs a mapped, day-by-day sprint with a named end decision
  done_when:
  - The sprint names the ONE decision it must produce on the last day before day 1 starts
  - Each day maps to a goal, the participants it needs, and the artifact it yields
  - A decider is named who makes the binding call (not the group by vibe)
  - The go/no-go closes with one traffic-light (yellow → trigger + expiry)
  applies-to: design sprint planning, time-boxed decision facilitation
  subagent:
    dispatch_as: design-sprint-planner-subagent
    reads: the sprint question + the decision to force + participant roster
    emits: a day-by-day sprint plan with a named decider
    handoff_to: prototyping-assist
---

# Design Sprint Planner

**TL;DR:** Plan a sprint backwards from the ONE decision it must produce on the last day — each day
mapped to a goal, participants, and an artifact, with a named decider — so the time-box ends in a call,
not a discussion.

## Overview

Plans a time-boxed sprint backwards from the ONE decision its last day must produce — each day mapped to
a goal, participants, and an artifact, with a single named decider — so the week ends in a binding call,
not another meeting. It matters because a sprint with no named end-decision burns a cross-functional week
and yields a "next steps" list instead of a decision.

## When to use

- A decision under uncertainty must be forced fast, and a mapped time-box is the right pressure.
- A cross-functional group needs a day-by-day plan that ends in a binding call.

## When NOT to use

- You need breadth data — that is `survey-creator` / `survey-analytics`.
- There is no real decision to force — a sprint with no end-call wastes the time-box.
- The decision is already made and you need to build — go to Execute (`prototyping-assist`).

## Method (steps)

1. **Name the end decision first (H3).** Write the single decision the last day must produce. *If you
   cannot name it in one sentence, do not run a sprint* — you have a discovery need, not a decision.
2. **Name the decider (H18).** One accountable person makes the binding call — not the group by
   consensus.
3. **Map the days backwards.** From the decision, lay out each day's goal, the participants it needs,
   and the artifact it yields (e.g. map → sketch → decide → prototype → test).
4. **Right-size participation (H6).** Invite only the roles each day needs; protect the makers' focus
   time. *If a role has no decision or input on a given day, do not invite them that day.*
5. **Set the success measure (H22).** State what evidence on the last day counts as a yes vs a no.
6. **Close with a light (H18).** The go/no-go to run the sprint carries one traffic-light; hand the
  winning concept to `prototyping-assist` and name the accountable prototype owner who accepts it for
  build. A survey/breadth route-away names the research lead who owns the survey question.

## Heuristics

- **H3 problem-framing convergence** — the sprint converges to one decision, not a list.
- **H18 traffic-light `[GATE]`** — the go/no-go and the final call each close with one light.
- **H6 simplest-pattern** — a sprint is justified only when a lighter method cannot force the decision.
- **H22 business-outcome linkage** — the decision ties to a real outcome with an owner.

## HITL configuration

- **Human role:** the named **decider** (single accountable person). **Decides:** the binding last-day
  call — which concept proceeds. **Agent role:** plans, facilitates, and synthesizes; **recommends** a
  reading of the evidence but never makes the call. **Override / default autonomy:** default = plan-and-
  facilitate (autonomy level 1); the decider may delegate facilitation fully or co-run each day. The
  last-day decision is always human — never auto-decided.

## Worked example

Question: *"Which signal-to-action design do we commit to for spec-change alerts?"* (de-identified
CPG/beverage operator, off the n=9 finding that 89% can't tell what action an alert requires). Decision
to force: **pick one alert-to-action concept to prototype**. Decider = the program sponsor. Days: D1
map the current signal→action flow; D2 sketch 3 concepts; D3 decider picks one (🟡 → trigger: pick by
EOD, expiry: end of sprint); D4 prototype it; D5 test with 5 role-holders. Success measure: ≥3 of 5
testers complete the action unaided. 🟢 Run the sprint. Winning concept → `prototyping-assist`.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "We'll figure out the decision as the sprint unfolds" | A sprint with no end-decision named before day 1 drifts into discussion; write the single last-day call first or you have a discovery need, not a sprint. |
| "The team will decide together on the last day" | Consensus dilutes accountability and stalls the call; name one decider who owns the binding choice. |
| "Invite everyone every day so no one is left out" | A full room every day starves the makers of focus time; invite only the roles each day actually needs. |
| "We'll know a good outcome when we see it" | An unstated success measure can't close the go/no-go; state the last-day yes/no evidence before day 1. |
| "A sprint is the safe way to handle any big question" | A sprint when a survey would answer it wastes the time-box; use the lightest method that retires the risk. |

## Red Flags

- The last day produces a "next steps" list instead of a decision artifact
- No single accountable decider is named before day 1
- Every role is invited to every day regardless of need
- The plan states no last-day yes/no success evidence
- The end decision can't be written in one sentence

## Verification

- [ ] The end decision is named in one sentence before day 1 (`grep` the plan for the single decision line)
- [ ] Each day maps to a goal + participants + artifact (count: N days yield N artifacts)
- [ ] Exactly one decider is named (count = 1, not "the team")
- [ ] The go/no-go carries one traffic-light (🟢/🟡/🔴, yellow → trigger + expiry)
- [ ] A success measure states the last-day yes/no evidence (a number or threshold is present)
- [ ] The winning concept names its prototype owner; a survey route-away names the research lead

## Failure modes

- **Sprint with no decision.** A time-box that ends in discussion wasted the week — name the end
  decision before day 1 and force it on the last day. Detect by: the last day yields a decision
  artifact, not a "next steps" list.
- **Decision by committee.** Consensus dilutes the call — name one decider who owns the binding choice.
- **Over-inviting.** A full room every day starves the makers — invite only the roles each day needs.
- **No success measure.** "We'll know it when we see it" can't close — state the last-day yes/no
  evidence up front.

## Eval signals

How you know it worked: (1) the end decision is named before day 1; (2) each day maps to a goal +
participants + artifact; (3) a single decider is named; (4) the last day produces the decision (not a
follow-up meeting); (5) go/no-go carries one light. A sprint that ends with no call **fails** — the
plan did not force the decision.

## Output format

```markdown
## Sprint Plan — <question>
- End decision (day N): <the one call>  ·  Decider: <named role>
- Day 1 <goal> → <artifact> (who)
- … Day N <decide> → <decision>
- Success measure: <last-day yes/no evidence>
- Go/no-go: 🟢/🟡/🔴 (yellow → trigger + expiry)
```

## Micro-decisions

The small judgment calls that serve the sprint-plan schema:

- **Each sprint day maps to one decision**, not a vague theme — the agenda serves a gate. `[reported]`
- **The Decider is named up front**, so the supervote has an owner before day 1. `[observed]`
- **Scope-out is filled before scope-in** — an empty scope-out is scope creep on day 1. `[assumed: method]`

## Related skills

- survey-creator · survey-analytics — when breadth/analysis, not a decision, is the need
- prototyping-assist — builds the winning concept after the sprint
- traffic-light-decider — the decision discipline the sprint's calls use
- uxr-assist — the router that selected this module
- Library: `optional companion skill: design-sprint-toolkit` — the full 6-phase sprint method this plans
- Template: `../../references/templates/3-1-Build_test-plan.template.md` — frames the last-day validation
- Framework: design-thinking-loop — the phase spine this sprint compresses
