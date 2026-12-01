---
name: focus-group-planner
title: Plan a moderated session that yields decision-grade signal
status: stable
description: Plan a moderated focus-group or usability session — recruit the right roles, write non-leading prompts, and structure it so it yields decision-grade signal, not anecdotes. The single-job split-out from uxr-feedback-assist. De-identified by construction. Use when a moderated focus group or usability session must be planned around a prototype and you need to recruit, script, and structure note capture; when live reactions must come from the roles that actually do the task, not a convenience sample; when task-based prompts must replace "do you like it?" so you observe behavior instead of opinion; or when someone says "we want to run a usability test with six participants — help me structure the whole session" without naming the method.
metadata:
  phase: Learn
  duration: 0.5 day (plan); session 1-2 hours
  title: Plan a moderated session that yields decision-grade signal
  status: stable
  kind: module
  single_responsibility: Plan a moderated session that yields decision-grade signal from the right participants.
  when_to_load:
  - A moderated focus group or usability session must be planned around a prototype
  - Reactions must be gathered live from the right roles, not a convenience sample
  done_when:
  - The session recruits the right roles and states the decision its signal will inform
  - Prompts are non-leading and task-based (observe behavior, not just opinion)
  - A note-capture plan makes every reaction traceable to a participant + task
  applies-to: focus group, usability session, moderation
  subagent:
    dispatch_as: focus-group-planner-subagent
    reads: the prototype + the decision to inform + participant roster
    emits: a moderated session plan + note-capture structure
    handoff_to: feedback-collector
---

# Focus-Group Planner

**TL;DR:** Plan a moderated session that recruits the right roles, asks non-leading task-based prompts,
and captures every reaction traceably — so the output is decision-grade signal, not a room of opinions.

## Overview

Plans a moderated session that recruits the role that does the task, asks non-leading task-based prompts,
and captures every reaction traceably — so the output is decision-grade signal, not a room of opinions.
It matters because a convenience sample or an opinion prompt measures the wrong people in the wrong way.

## When to use

- A moderated focus group or usability session must be planned around a prototype.
- Live reactions must come from the right roles, not whoever is available.

## When NOT to use

- You only need to structure already-collected reactions — that is `feedback-collector`.
- You need a full validation method/plan — that is `validation-planner`.
- You are pre-build — that is `uxr-assist` (Understand).

## Method (steps)

1. **Name the decision (H18).** What call the session's signal will inform — recruit and design backward
   from it.
2. **Recruit the right roles (H5).** The roles that actually do the task (a role, never a convenience
   sample). *If a candidate doesn't do the task, don't recruit them.*
3. **Write task-based prompts (H5).** Ask participants to *do* the task on the prototype; observe
   behavior, not just stated preference. Keep prompts non-leading.
4. **Plan note capture (H10).** Structure notes so each reaction ties to a participant + the task moment
   (traceable signal).
5. **Set the moderation guardrails.** One person doesn't dominate; silence is data; the moderator doesn't
   sell.
6. **Hand off** the session output to `feedback-collector`.
7. **Close valid, or close without a light (H18 `[GATE]`).** If the plan closes with a traffic light, it must
   be a *valid* decision per the framework — a named **Owner**, a **numeric hold/abort trigger** (e.g. *hold if
   < 5 right-role participants confirm by <date>*), a dated **Revisit**, and the **tradeoff** it sets aside. A
   bare 🟢 “session ready” carrying none of these is an *invalid* light — either make it valid or state the
   recommendation with no light. Stamp the **provenance** (owner + source/audit trail + revisit) either way.

## Heuristics

- **H5 human-centered `[GATE]`** — prompts observe the user's real task, not the team's hopes.
- **H17 evidence-tagging** — reactions are captured as traceable signal, tagged in collection.
- **H10 observability** — every reaction ties to a participant + task moment.
- **H18 traffic-light** — the session is justified by the decision it informs (closes with a light).

## Data structure

The configurable schema — a test-session plan (right users, real tasks, a debrief):

```yaml
sessions:
  participants: {n: 5, criteria: <the right users>, scheduled: true}
  script: [{task: <tests the prototype, not the facilitator's hopes>}]
  debrief: structured-after-each       # while reactions are fresh
```

## HITL configuration

- **Human role:** the moderator / research lead. **Decides:** the recruit, the prompts, and how signal
  feeds the decision. **Agent role:** plans and **recommends** the session design; the human runs it.
  **Override / default autonomy:** default = plan-and-recommend (level 1); the human may re-recruit or
  re-word prompts. Interpreting the signal into a decision is a human call.

## Worked example

Decision (de-identified CPG/beverage operator): does the Action Card concept proceed? Recruit: 5
ingredient-quality reviewers (the role that acts on spec alerts), not random staff. Prompts: *"A spec
change just fired — show me what you'd do"* (task-based, non-leading), then *"what would you do next?"* —
observe whether they act on the card or re-check other systems. Note capture: per participant × task
moment, tagged. Guardrail: moderator does not explain the card. 🟢 Session planned; output → `feedback-
collector`.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "Whoever's available can stand in for the real users" | A convenience sample measures the wrong people; recruit the role that actually does the task. |
| "Asking if they like it is a fair question" | "Do you like it?" invites politeness, not behavior; ask them to do the task and observe what they do. |
| "We'll remember who said what" | A pile of quotes with no owner can't be analyzed; tie each reaction to a participant + task moment. |
| "Explaining the design helps them give better feedback" | A moderator who explains the card contaminates the signal; observe, don't pitch. |
| "The session doesn't need a decision behind it" | A session with no decision to inform yields anecdotes; name the call the signal informs and design backward. |

## Red Flags

- Participants don't actually do the task being tested
- Prompts ask for opinions ("do you like it?") rather than the task
- Notes can't be traced to a participant + task moment
- The moderator explains or sells the design during the session
- No decision is named for the session to inform

## Verification

- [ ] Participants are the role that does the task (0 convenience-sample recruits)
- [ ] Prompts are task-based and non-leading (`grep` for "do you like" → 0 hits)
- [ ] Every reaction ties to a participant + task moment (note structure has both columns)
- [ ] The session names the decision it informs (decision field non-empty)
- [ ] >=5 right-role participants are confirmed + scheduled (count >= 5)
- [ ] If it closes with a light, the light is *valid* — Owner + numeric hold/abort trigger + dated Revisit + captured tradeoff (else no bare light) `[observed]`
- [ ] A provenance footer names an **Owner**, a **source/audit trail**, and a dated **Revisit** `[observed]`

## Failure modes

- **Convenience sample.** Testing with whoever's free measures the wrong people — recruit the role that
  does the task.
- **Leading / opinion-only prompts.** "Do you like it?" invites politeness — ask them to *do* the task
  and observe behavior.
- **Untraceable notes.** A pile of quotes with no owner can't be analyzed — tie each reaction to a
  participant + task moment.
- **Moderator selling.** Explaining the design contaminates the signal — the moderator observes, doesn't
  pitch.

## Eval signals

How you know it worked: (1) participants are the role that does the task (0 convenience sample); (2)
prompts are task-based and non-leading; (3) every reaction ties to a participant + task moment; (4) the
session names the decision it informs. A session built on opinion prompts or a convenience sample
**fails** — re-recruit and re-word.

## Output format

```markdown
## Session Plan — <prototype>
- Decision informed: <…>  ·  Recruit: <role × n>
- Task prompts (non-leading): <"show me what you'd do…">
- Note capture: per participant × task moment (traceable)
- Guardrails: <no selling, silence = data>
```

## Micro-decisions

The small judgment calls that serve the test-session schema (structure from the canonical test-plan template):

- **5 participants are the right users, confirmed + scheduled** before the session — not whoever's free. `[observed]`
- **The script tests the prototype, not the facilitator's hopes** — tasks, not pitches. `[reported]`
- **Each session ends in a structured debrief** while reactions are fresh. `[assumed: method]`

## Related skills

- feedback-collector — structures the session's reactions into tagged signal
- validation-planner — the method the session serves
- uxr-feedback-assist — the router that selected this module
- Template: `../../references/templates/3-1-Build_test-plan.template.md` — the test the session executes
- Framework: evidence-tagging — reactions become traceable, tagged signal
- Library: `optional companion skill: five-act-interview` · `team-observation` — moderated-session craft
