---
name: traffic-light-decider
title: Close a decision with one disciplined traffic-light
status: stable
description: Force any non-trivial decision to close with exactly one light — Green (committed), Yellow (committed with a named trigger + expiry), or Red (blocked with a named unblock owner) — stating the rationale and evidence. Use when a go/no-go or design decision must be recorded with explicit state and accountability, or a decision is drifting unspoken and needs closing; when someone says "should we ship this or not — make the call", wants a reversible decision with conditions and an expiry, is stuck and needs a forced call with the risks named, or wants the decision recorded so it's defensible later — even without naming traffic lights. Load whenever a decision must be recorded, not left implicit.
metadata:
  phase: Identify
  duration: minutes
  title: Close a decision with one disciplined traffic-light
  status: stable
  kind: module
  single_responsibility: Close a decision with exactly one traffic-light and its required fields.
  when_to_load:
  - A go/no-go or design decision must be recorded with explicit state and accountability
  - A decision is drifting unspoken and needs to be closed with one light
  done_when:
  - The decision closes with exactly one light (Green / Yellow / Red)
  - Yellow carries a trigger AND an expiry; Red carries a named unblock owner
  - The rationale and the evidence the decision rests on are stated
  applies-to: decision records, go/no-go, design decisions
  subagent:
    dispatch_as: traffic-light-decider-subagent
    reads: the decision + options + evidence
    emits: a decision record with one light + required fields
    handoff_to: prd-author
---

# Traffic-Light Decider

**TL;DR:** Make every non-trivial decision close with one light — Green committed, Yellow committed with
a trigger + expiry, Red blocked with a named owner — so no decision hides in ambiguity.

## Overview

Forces any non-trivial decision to close with exactly one light — Green committed, Yellow committed with a trigger +
expiry, Red blocked with a named unblock owner. It matters because a decision made implicitly in conversation hides
in ambiguity and a yellow with no trigger never re-decides; one disciplined light with its required fields makes the
call explicit, evidenced, and owned.

## When to use

- A go/no-go or design decision must be recorded with explicit state and accountability.
- A decision is being made implicitly in conversation and needs to be closed and owned.

## When NOT to use

- The choice is reversible and trivial — recording it is overhead.
- You need to rank many options first — that is `pathfinder-prioritizer`.
- You need the full build spec — that is `prd-author`.

## Method (steps)

1. **State the decision** in one line, with the options considered.
2. **Cite the evidence (H17)** it rests on (finding IDs / eval result).
3. **Pick one light (H18).** Green = committed now; Yellow = committed but conditional; Red = blocked.
4. **Fill the required fields.** *If Yellow, it MUST carry a **trigger** (what flips it) and an
   **expiry** (when it is re-decided); if Red, a named **unblock owner** — otherwise reject the record.*
5. **Name the owner** accountable for the decision.
6. **Record it** and hand off to `prd-author` / the decision log.
7. **Provenance gate `[GATE]`.** *Any light — Green included — closes VALID only with all four fields, or
   reject it per the workspace traffic-light-decisions framework: an **owner** (named DRI); a **numeric**
   rollback/kill trigger (a measurable threshold — e.g. "revert if false-positive rate > 8%", never "if
   things go bad"); an **expiry/revisit** (a date or vN/sprint); and a **captured dissent/tradeoff** (the
   competing call, recorded with names — Green is decided, not unanimous). A bare light missing any of the
   four is not a decision; reject it.*

## Heuristics

- **H18 traffic-light `[GATE]`** — exactly one light; Yellow needs trigger+expiry, Red needs unblock owner.
- **H17 evidence-tagging `[GATE]`** — the decision cites the evidence it rests on.
- **H22 business-outcome linkage** — the decision ties to an outcome + owner.
- **H20 extreme clarity** — the decision is stateable in one line.

## Data structure

The configurable schema — one ADR per template 0-2 §B (a decision + one Traffic Light):

```yaml
decision:
  id: ADR-NNNN
  decision: <one sentence>
  owner: <who commits>
  logic: [<why not option A>, <why not option B>]
  light: green|yellow|red
  trigger: <what closes a yellow>      # yellow only — required
  expiry: <YYYY-MM-DD>                  # yellow only — required
  disagreement: <recorded with names>
```

## HITL configuration

- **Human role:** the decision owner (DRI). **Decides:** the light and commits the call. **Agent role:**
  drafts the record and **recommends** a light with rationale; the human commits. **Override / default
  autonomy:** default = recommend-light (level 1); the human sets the final light. The agent never
  commits a Green on an irreversible action — that is always a human gate.

## Worked example

Decision (de-identified CPG/beverage operator): *"Build the action-bearing alert before the unified
spec view?"* Evidence: alert gap is the #1 cross-role pain [F2, n=9]; unified view is larger scope.
Options: alert-first vs view-first vs both. Call: **🟡 Yellow — alert-first** · trigger: *unified-view
data contract confirmed* → re-evaluate sequencing · expiry: *end of next sprint* · owner: product lead.
A Green was rejected because the data contract is unconfirmed. Recorded; handed to `prd-author`.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "Mark it yellow, we'll come back to it" | An open-ended maybe is not a decision; reject it until it carries a trigger and an expiry. |
| "It's blocked, everyone knows that" | A red with nobody to clear it festers; name the unblock owner accountable for it. |
| "Just commit green, it'll probably be fine" | A green on an unverified irreversible action is reckless; gate it to a human and downgrade to yellow until verified. |
| "We all feel good about this call" | A decision off no evidence is a guess; cite the finding or eval result it rests on. |

## Red Flags

- A yellow light missing a trigger or an expiry
- A red light with no named unblock owner
- A green committed on an unverified irreversible action
- A decision recorded with no evidence cited
- More than one light on a single decision

## Verification

- [ ] Exactly 1 light closes the decision
- [ ] 100% of yellows carry both a trigger and an expiry
- [ ] 100% of reds carry a named unblock owner
- [ ] The decision cites its evidence (grep for a finding ID or eval result)
- [ ] An accountable owner is named
- [ ] Every light is provenance-valid: owner + a **numeric** rollback/kill trigger + an expiry/revisit + a captured dissent/tradeoff (a light missing any of the four is invalid — reject it)

## Failure modes

- **Yellow with no trigger/expiry.** An open-ended maybe is not a decision — reject it; add both fields.
- **Red with no owner.** A block with nobody to clear it festers — name the unblock owner.
- **Green on an unverified irreversible action.** Committing before evidence is reckless — gate it to a
  human and downgrade to Yellow until verified.
- **Decision with no evidence.** A call off nothing is a guess — cite the finding/eval it rests on.

## Eval signals

How you know it worked: (1) exactly one light per decision; (2) 100% of Yellows carry trigger + expiry;
(3) 100% of Reds carry an unblock owner; (4) the decision cites its evidence; (5) an owner is named. A
Yellow missing trigger or expiry **fails** validation — fix before recording.

## Output format

```markdown
## Decision — <one line>
- Options: <a / b / c>  ·  Evidence: [Fx, eval-result]
- Call: 🟢/🟡/🔴 <choice>
  - (Yellow) trigger: <what flips it>  ·  expiry: <when re-decided>
  - (Red) unblock owner: <named role>
- Owner: <named role>
```

## Micro-decisions

The small judgment calls that serve the decision-record schema (decision points from the canonical operating-rhythm / ADR template):

- **Every decision closes with one Traffic Light** (🟢🟡🔴) and a named owner — recorded as ADR-NNNN. `[observed]`
- **Yellow is invalid without a measurable trigger + expiry** — a vague "revisit later" is rejected. `[reported]`
- **Disagreement is recorded with names**, not erased — deferred to the trigger. `[reported]`

## Related skills

- pathfinder-prioritizer — ranks options before the decision
- prd-author — documents the committed decision as a spec
- design-pov-author — the POV the decision commits to
- Template: `../../references/templates/0-2-Ops_operating-rhythm.template.md` — the §B decision-record this writes into
- Framework: traffic-light-decisions · alignment-playbook — one light + the disagreement heard
- Library: `optional companion skill: decision-matrix` — score options before the binding light
