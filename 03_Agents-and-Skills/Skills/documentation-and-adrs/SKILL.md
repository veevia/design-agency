---
name: documentation-and-adrs
title: Capture an architectural decision as an ADR
status: stable
description: 'Captures an architectural decision as an Architecture Decision Record — the WHY behind a choice, the options considered, the trade-offs, and a Traffic-Light status (🟢 accepted / 🟡 provisional with a trigger and expiry / 🔴 superseded) — plus the API docs and inline standards a change needs to be maintainable. An ADR is the durable memory of a system: it stops the team relitigating settled choices and tells the next engineer (or agent) why the obvious-looking alternative was rejected. Use when a change makes a non-trivial architectural choice, a decision is being relitigated, or a public API ships without docs. De-identified.'
metadata:
  phase: Ship
  duration: 30-60 min
  title: Capture an architectural decision as an ADR
  status: stable
  kind: module
  single_responsibility: Capture an architectural decision as an ADR.
  when_to_load:
  - A change makes a non-trivial architectural choice that future readers must understand
  - A settled decision is being relitigated, or a public API ships without docs
  done_when:
  - An ADR records the context, options, decision, and trade-offs with a Traffic-Light status
  - Public APIs are documented and the decision is discoverable by the next engineer or agent
  subagent:
    dispatch_as: adr-author-subagent
    reads: an architectural decision + the options weighed + the trade-offs
    emits: an ADR (context/options/decision/consequences + Traffic-Light status) + API docs
    handoff_to: shipping-and-launch
---

# Documentation And ADRs

**TL;DR:** Capture the architectural decision as an ADR — context, options weighed, the choice, the trade-offs, and a Traffic-Light status with a trigger/expiry if provisional — plus API docs, so the next engineer or agent learns why, not just what.

## Overview

Records the durable WHY behind an architectural choice as an ADR, alongside the API docs a change needs to
be used safely. It matters because code shows what the system does but never why a tempting alternative was
rejected — that rationale is the most expensive thing to lose and the first thing to evaporate.

## When to use

- A change makes a non-trivial architectural choice that future readers must understand.
- A settled decision is being relitigated, or a public API ships without docs.

## When NOT to use

- The choice is trivial and reversible — a commit message suffices (`git-workflow-and-versioning`).
- You are deprecating a system — that is `deprecation-and-migration` (the ADR records its why).
- You are launching to production — that is `shipping-and-launch`.

## Method (steps)

1. **State the context and forces (H4).** What problem, what constraints, what pressures forced a decision
   now — written so a reader in a year understands the situation, not just the outcome.
2. **List the options with trade-offs (H7) `[GATE]`.** At least two real alternatives, each with its
   cost. *If only one option is recorded, it is not a decision record — it is a justification; surface
   the rejected paths so they are not relitigated.*
3. **Record the decision and its Traffic-Light status (H10).** 🟢 accepted, 🟡 provisional, or 🔴
   superseded. *When the status is 🟡, it is invalid without a named trigger and an expiry date* — a
   provisional decision with no review condition is just an undecided one.
4. **Document the consequences (H12).** What gets easier, what gets harder, what new constraint this
   creates downstream — the honest cost, not just the benefit.
5. **Write the API docs and inline standards.** Every public interface gets usage docs; non-obvious code
   gets a why-comment. Store the ADR as `NNNN-<slug>.md`, immutable once accepted (supersede, never edit).
6. **Tag the context claims (evidence discipline) `[GATE]`.** Each force, constraint, and consequence is
   marked `[observed]` / `[reported]` / `[assumed]` — at least three tags — so the reader in a year can
   tell a measured fact from an estimate, not just read an assertion.

## Heuristics

- **H7 options-or-its-not-a-decision `[GATE]`** — >=2 real options with trade-offs, or it is a justification.
- **H4 context-first** — record the forces and constraints, so the why survives the people who knew it.
- **H10 traffic-light-status** — 🟢/🟡/🔴; a 🟡 requires a trigger and an expiry or it is invalid.
- **H12 honest-consequences** — document what gets harder, not only what gets better.

## Data structure

The configurable ADR schema (matching the operating-rhythm ADR template):

```yaml
adr:
  id: NNNN-<slug>            # immutable once accepted; supersede, never edit
  title: <decision>
  status: 🟢 accepted | 🟡 provisional | 🔴 superseded
  trigger: <required if 🟡>  # the condition that forces a review
  expiry: <required if 🟡>   # the date the provisional decision is revisited
  context: <forces + constraints>
  options: [{name: <>, pros: <>, cons: <>}]   # >=2
  decision: <the chosen option + why>
  consequences: {easier: <>, harder: <>, new_constraint: <>}
```

## HITL configuration

- **Human role:** the decision owner (the decider). **Decides:** approves the ADR and owns the
  Traffic-Light status. **Agent role:** drafts the ADR from the discussion and **recommends** a status;
  the human commits. **Override / default autonomy:** default = draft-and-recommend (level 1); a human may
  override the recommended status, but a 🟡 with no trigger and expiry is rejected by the schema, not
  overridable.

## Worked example

On a CPG / food-&-beverage operator's agentic platform, the team chose a vector store for stakeholder
retrieval. The ADR recorded **3 options** (managed vector DB, a Postgres+pgvector extension, an in-memory
index) with cost/latency trade-offs, and the decision: pgvector, status **🟡 provisional** — trigger:
"retrieval p99 > 400 ms at 10× corpus", expiry: 2026-09-30. Consequences logged: simpler ops (one
datastore), harder horizontal scaling later. Two sprints on, a new engineer proposed the managed DB; the
ADR's rejected-options section ended the debate in minutes instead of a re-run. 🟡 Provisional, review
trigger armed.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "The code documents itself" | Code shows what happens but never records why the obvious alternative was rejected, which is the costly knowledge to lose. |
| "Everyone already knows why we chose this" | The people who know leave, and the next engineer relitigates the settled decision from scratch without the context. |
| "We only considered one option, so there's nothing to record" | If no alternative was weighed it was not a decision, and writing the options is how you discover whether it actually was. |
| "I'll mark it provisional and sort out the details later" | A provisional status with no trigger or expiry is just an undecided decision that silently becomes permanent. |
| "The API is simple, it doesn't need docs" | An undocumented public API forces every consumer to read your source, and they will use it in ways you never intended. |

## Red Flags

- An ADR that records only the chosen option with no rejected alternatives
- A 🟡 provisional decision with no named trigger or expiry date
- A consequences section that lists only benefits and no new costs
- An accepted ADR edited in place instead of superseded by a new record
- A public API shipping with no usage documentation

## Verification

- [ ] The ADR records >=2 real options with trade-offs (count the options block)
- [ ] Any 🟡 status carries a trigger and an expiry date (grep the ADR for both fields)
- [ ] The consequences section names what gets harder, not only easier (read the record)
- [ ] The ADR is stored as `NNNN-<slug>.md` and immutable once accepted (`git log` shows no in-place edits)
- [ ] Every public API in the change has usage docs (diff the API surface against the docs)
- [ ] The context/forces and consequences carry `[observed]`/`[reported]`/`[assumed]` tags — at least three (grep the record for the tags)
- [ ] The accepted/provisional ADR ends with `Next handoff: shipping-and-launch`; a blocked draft names the same handoff as conditional on human approval

## Output format

```markdown
## ADR NNNN — <decision>
- Status: 🟢 accepted / 🟡 provisional (trigger + expiry) / 🔴 superseded
- Context: <forces + constraints>
- Options: <opt A: pros/cons> · <opt B: pros/cons> (>=2)
- Decision: <chosen + why>
- Consequences: easier <> · harder <> · new constraint <>
- API docs: <linked / inline>
- Next handoff: shipping-and-launch
```

## Micro-decisions

- **ADR-worthy or not** — record it if reversing the choice would be expensive or surprising. `[observed]`
- **Status call** — 🟢 only when the trade-off is accepted; else 🟡 with a trigger. `[reported]`
- **Granularity** — one decision per ADR; a bundle hides the rationale for each. `[assumed: convention]`

## Failure modes

- **One-option "decision".** Recording only the winner hides the rationale — list >=2 real options with
  their trade-offs so the rejected paths stay rejected.
- **Status without expiry.** A 🟡 with no trigger drifts to permanent — require a named trigger and a
  review date or downgrade it to a real decision.
- **Benefit-only consequences.** Listing only upside misleads the reader — document what the choice makes
  harder and the new constraints it creates.
- **In-place edit of an accepted ADR.** Rewriting history erases the why — supersede with a new ADR and
  link them, never edit the original.

## Eval signals

An ADR with fewer than 2 options **fails** the decision-record check; a 🟡 status with no trigger or expiry
is **rejected** by the schema; and a public API shipping with zero usage docs **kills** documentation
sign-off — the worked ADR recorded 3 options and an armed trigger (p99 > 400 ms), so it cleared.

## Related skills

- deprecation-and-migration — its retire-vs-keep rationale is recorded as an ADR here
- git-workflow-and-versioning — a MAJOR (breaking) commit references the ADR that justifies it
- shipping-and-launch — the launch's go/no-go cites the ADRs behind the change
- **Framework:** traffic-light — an ADR status IS a Traffic Light; a 🟡 without trigger + expiry is invalid
- **Template:** `../../references/templates/0-2-Ops_operating-rhythm.template.md` — §B is the canonical ADR format this skill emits
- **Library:** `optional companion skill: extreme-clarity` — the ADR's TL;DR passes the 10-second repeat-back test
