---
name: design-decision-articulator
title: Articulate a design decision as a Traffic-Light record
status: stable
description: Articulates one design decision as a defensible record — the context, the options considered, the choice and its reasoning, exactly one Traffic-Light (🟢 decided / 🟡 conditional with trigger + expiry + owner / 🔴 blocked), and the disagreement heard, named rather than erased. Use when a non-trivial design or technical choice must be made explicit so it can't be silently re-litigated a month later; when a conditional (yellow) call needs a trigger, expiry, and owner; when someone disagreed and their argument must be captured by name, not buried; when you need to turn "we decided it in the meeting" into an ADR-style writeup with context, alternatives, the pick, and who's accountable; or when a choice keeps coming back and must be closed with one light and its reasoning.
metadata:
  phase: Identify
  duration: minutes to an hour
  title: Articulate a design decision as a Traffic-Light record
  status: stable
  kind: module
  single_responsibility: Articulate one design decision as a Traffic-Light record with options and disagreement.
  when_to_load:
  - A non-trivial design choice is being made and must be made explicit and defensible
  - A yellow (conditional) decision needs a trigger + expiry + owner
  done_when:
  - The decision closes with exactly one Traffic-Light
  - A yellow carries a trigger + expiry + owner; disagreement is named
  - The options considered are listed with the reason one was chosen
  subagent:
    dispatch_as: design-decision-articulator-subagent
    reads: the decision context + options + stakeholder positions
    emits: a Traffic-Light decision record
    handoff_to: design-system-author
---

# Design Decision Articulator

**TL;DR:** Make a design choice explicit and defensible — context, options considered, the choice and
why, one Traffic-Light (🟢 decided / 🟡 conditional with trigger+expiry+owner / 🔴 blocked), and the
disagreement heard, named rather than erased.

## Overview

Articulates one design decision as a full record — context, options, the choice and its reasoning, exactly one
Traffic-Light, and the disagreement heard by name. It matters because a choice made in conversation gets silently
re-litigated and a yellow with no trigger never closes; a named, light-closed record makes the decision defensible
and accountable.

## When to use

- A non-trivial design choice must be recorded so it can't be silently re-litigated.
- A conditional (yellow) decision needs an explicit trigger + expiry + owner.

## When NOT to use

- You are documenting a whole token system — that is `design-system-author`.
- The choice is trivial and reversible — just make it; don't ceremony it.

## Method (steps)

1. **Name the decision + context (H1).** One line: what is being decided and why now.
2. **List the options considered.** The real alternatives, not a straw set.
3. **Pick one + the reasoning.** State the choice and the evidence behind it (H17).
4. **Close with one Traffic-Light (H18).** *If the decision is conditional, it is yellow — and a yellow
   without a trigger + expiry + owner is invalid, so add them.*
5. **Record the disagreement.** *If someone pushed back, name them and their argument — never write
   "disagreement: none" to smooth it over.*
6. **Tag the evidence behind the call (H17).** Label each option and the chosen rationale `observed` /
   `reported` / `assumed`; the record carries **≥3** such tags so the reasoning is auditable, never a
   single bare assertion.

## Heuristics

- **H18 traffic-light `[GATE]`** — exactly one light; yellow carries trigger + expiry + owner.
- **H1 understand-before-solution `[GATE]`** — the decision states its context and evidence, not just a verdict.
- **H17 evidence-tagging** — the reasoning cites observed/reported/assumed evidence.
- **H21 handoff-sufficiency** — the record names the owner who can unblock or revisit it.

## Data structure

The configurable schema — a decision log (each decision closes with one Traffic Light):

```yaml
decisions:
  - id: DD-1
    context: <why this came up>
    options: [<a>, <b>, <c>]
    decision: <the chosen option + why>
    owner: <name>
    light: green|yellow|red          # yellow needs trigger + expiry
    disagreement: <recorded with names, not erased>
```

## HITL configuration

- **Human role:** the decision owner. **Decides:** commits the Traffic-Light and owns the trigger.
  **Agent role:** drafts the record + surfaces the options and **recommends** a light; the human commits.
  **Override / default autonomy:** default = draft-and-recommend (level 1); the human sets the final
  light and may reject the framing or reopen a closed decision.

## Worked example

De-identified CPG/beverage operator (DD-3, agent autonomy): options L0/L1/L2; chose **L1
draft-and-recommend** (L0 for lot disposition). Closed **🟡 conditional** — *trigger:* revisit L2 only if
override rate < 15% for 4 weeks AND falsifying-citation < 1%; *expiry:* 30 days → defaults to 🟢 stay;
*owner:* product lead. **Disagreement heard:** Procurement argued for auto-act to avoid PO holds —
recorded, deferred to the trigger.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "We'll mark it yellow and revisit sometime" | An open-ended yellow never closes; every yellow carries a trigger + expiry + owner or it's invalid. |
| "Everyone agreed, so disagreement: none" | "Disagreement: none" hides risk; record the pushback with names and the argument it raised. |
| "We just picked the obvious option" | A verdict with no alternatives looks arbitrary; list the real options that were actually considered. |
| "It's a small call, no need to record it" | An unrecorded non-trivial decision gets re-litigated next week; capture it as a record with one light. |

## Red Flags

- A yellow light with no trigger, expiry, or owner
- "Disagreement: none" on a contested decision
- A decision with no options listed
- A verdict recorded with no evidence cited

## Verification

- [ ] The decision closes with exactly 1 Traffic-Light
- [ ] Any yellow carries all 3 fields: trigger + expiry + owner
- [ ] Disagreement is named with a person, or genuinely absent
- [ ] ≥2 real options are listed with the reason one was chosen
- [ ] The reasoning cites observed/reported/assumed evidence (grep for a tag)
- [ ] The reasoning carries **≥3** `observed`/`reported`/`assumed` tags across the options + chosen rationale (not one bare tag)

## Failure modes

- **Yellow with no trigger.** An open-ended yellow never closes — every yellow carries a trigger + expiry + owner.
- **Disagreement erased.** "Disagreement: none" hides risk — record the pushback with names and the argument.
- **Decision with no options.** A verdict with no alternatives looks arbitrary — list what was actually considered.

## Eval signals

How you know it worked: (1) exactly one Traffic-Light; (2) any yellow carries trigger + expiry + owner;
(3) disagreement is named or genuinely absent; (4) options are listed. A yellow with no trigger **fails** —
add the trigger + expiry, or it isn't a decision.

## Output format

Every completed record names one accountable decision owner and its destination (`design log`, PRD, or
spec author). A Yellow call includes numeric trigger, expiry, owner-to-unblock, and named disagreement;
a blocked evidence gap names what unblocks it but is not promoted as a completed decision.

```markdown
## DD-N · <decision> 🟢/🟡/🔴
- Context · Options · Decision + reasoning · Owner
- (if 🟡) Trigger · Expiry · Owner-to-unblock
- Disagreement heard: <name — argument>
```

## Micro-decisions

The small judgment calls that serve the decision-record schema (decision points from the canonical ADR template):

- **Each decision states Context → Options → Decision → Owner → Traffic Light** — the reasoning is visible. `[observed]`
- **At most one open Yellow at a time** keeps the decision surface legible. `[assumed: design]`
- **Color is a load-bearing contract** (agent / human / shared), reused across every artifact. `[reported]`

## Related skills

- design-system-author — consumes the decisions a system needs
- traffic-light-decider — the lighter routing-time light; this skill writes the full record
- Template: `../../references/templates/0-2-Ops_operating-rhythm.template.md` — the decision-record §B shape
- Framework: traffic-light (the required fields) + alignment-playbook (surface disagreement)
- Library: `optional companion skill: traffic-light-decisions`
