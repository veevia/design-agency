---
name: diff-reviewer
title: Review a prototype change before the gated merge
status: stable
description: Reviews a prototype's code or design diff for correctness, scope creep, and regressions before the irreversible merge-to-main — then recommends merge or request-changes with reasons, but never merges itself, because merge-to-main stays a human gate. The single-job split-out from prototyping-assist. De-identified by construction. Use when a change is ready and needs a second set of eyes before it lands on main; when you must check a diff against the PRD or concept to confirm it implements that and nothing more; when you need scope creep flagged and regressions named to re-test; when someone wants a merge / request-changes recommendation with specific reasons; or when the ask is to confirm fixes actually landed before approval — even if they don't say "diff review."
metadata:
  phase: Execute
  duration: 0.5 day
  title: Review a prototype change before the gated merge
  status: stable
  kind: module
  single_responsibility: Review a prototype change for correctness and scope before the gated merge.
  when_to_load:
  - A prototype change is ready and must be reviewed before merge-to-main
  - A diff must be checked for scope creep and regressions
  done_when:
  - The diff is reviewed for correctness, scope (matches the concept/PRD), and regressions
  - Merge-to-main is classified irreversible and stays a pre-execution human gate
  - The review ends in a specific recommend-merge / request-changes with reasons
  applies-to: diff review, code review, change control
  subagent:
    dispatch_as: diff-reviewer-subagent
    reads: the prototype diff + concept/PRD scope
    emits: a review (recommend-merge / request-changes + reasons)
    handoff_to: deployment-readiness-assist
---

# Diff Reviewer

**TL;DR:** Review the change for correctness, scope creep, and regressions, then recommend merge or
request changes — but never merge yourself, because merge-to-main is irreversible and stays a human gate.

## Overview

Reviews a prototype change for correctness, scope creep, and regressions, then recommends merge or changes
— but never merges, because merge-to-main is irreversible and stays a human gate. It matters because a
self-merging reviewer takes an un-undoable action with no second set of eyes.

## When to use

- A prototype change is ready and must be reviewed before merging.
- A diff must be checked for scope creep and regressions.

## When NOT to use

- The prototype isn't QA'd — run `prototype-qa` first.
- You are generating the prototype — that is `ui-creative-technologist`.
- You are hardening for production — that is `deployment-readiness-assist`.

## Method (steps)

1. **Read the diff against intent.** Does the change implement the concept/PRD — nothing more, nothing
   less?
2. **Check correctness (H10).** Logic, edge cases, and that QA defects are actually fixed.
3. **Flag scope creep.** Anything beyond the concept/PRD is flagged, not waved through.
4. **Check regressions (H14).** Does the change break an existing flow? Name what to re-test.
5. **Classify the merge (H13).** *If the merge is irreversible (merge-to-main), it stays a pre-execution
   human gate* — the reviewer recommends, never merges.
6. **Recommend (H9).** Recommend-merge or request-changes, each with specific reasons. Hand off to
   `deployment-readiness-assist`.
7. **Evidence-grade every finding and close a valid decision (≥3) `[GATE]`.** Tag each review finding with
   its honest epistemic state — `[observed]` (you read the diff or ran the change and saw the behavior),
   `[reported]` (the PR description, QA log, or CI states it), or `[assumed]` (a calibrated judgement not yet
   verified). A real review carries **at least three** such tags, with the line/scope findings given as
   numbers (lines changed, out-of-scope controls, regression flows). The merge / request-changes verdict is
   a *closed decision*: name the **owner** (the human who performs the merge), a **numeric trigger** (the
   specific condition that holds or reverts the merge), a dated **revisit**, and the **trade-off / set-aside**
   — a traffic-light verdict missing any of the four is invalid under the traffic-light framework and must be
   completed or dropped to a light-free recommendation.

## Heuristics

- **H13 recoverable-vs-irrecoverable `[GATE]`** — merge-to-main is irreversible and gated to a human.
- **H9 poka-yoke** — the reviewer cannot self-merge; the gate is structural.
- **H10 observability** — the review cites specific lines/behaviors, not impressions.
- **H14 failure-mode design** — regressions and broken edges are named with what to re-test.

## HITL configuration

- **Human role:** the code owner / maintainer. **Decides:** the actual merge — the irreversible action.
  **Agent role:** reviews and **recommends** merge/changes with reasons; the human merges. **Override /
  default autonomy:** default = review-and-recommend (level 1); the human performs the merge. The agent
  never merges to main — that is always a human gate.

## Worked example

Change (de-identified CPG/beverage operator): the Action Card keyboard-focus fix + the required-action
button. Review: correctness — the QA defect (tab order) is fixed ✓; scope — diff also adds an unrelated
analytics banner → **scope creep, flagged for removal**; regressions — the alert-list filter still works
✓ (re-test noted). Merge-to-main classified irreversible → **not performed by the reviewer**. Verdict:
**request-changes** (remove the banner), then recommend-merge → human merges. 🟡 → after fix. Handed to
`deployment-readiness-assist`.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "I reviewed it, I'll just merge it myself" | An agent that merges to main took an un-undoable action; recommend only and let the human merge. |
| "The extra changes are small, let them through" | Waving through scope creep sneaks risk in; flag anything beyond the concept or PRD. |
| "It looks fine overall" | An impressionistic review misses defects; cite specific lines and behaviors instead. |
| "The old flows probably still work" | A change that breaks an old flow ships a bug; name what to re-test for regressions. |

## Red Flags

- The reviewer merges to main instead of recommending
- Changes beyond the concept/PRD waved through unflagged
- [ ] Findings are evidence-graded — ≥3 `[observed]` / `[reported]` / `[assumed]` tags, with line/scope
      counts given as numbers — and the merge / request-changes decision names owner + numeric trigger +
      dated revisit + the set-aside trade-off (a valid traffic-light decision, not a bare light)
- A review citing impressions rather than specific lines
- No regression re-test list named

## Verification

- [ ] Merge-to-main is gated — confirm the agent did NOT run the merge
- [ ] Scope creep is flagged with the specific out-of-scope lines
- [ ] The review cites specific lines/behaviors, not vibes — grep for line refs
- [ ] A regression re-test list is named for the 1+ flows the change touches
- [ ] The verdict names the accountable `Code Owner`; once blockers are cleared, `Next handoff:` names `deployment-readiness-assist`

## Failure modes

- **Self-merging.** An agent that merges to main took an un-undoable action — recommend only; the human
  merges.
- **Waving through scope creep.** Extra changes sneak risk in — flag anything beyond the concept/PRD.
- **Impressionistic review.** "Looks fine" misses defects — cite specific lines/behaviors.
- **Ignoring regressions.** A change that breaks an old flow ships a bug — name what to re-test.

## Eval signals

How you know it worked: (1) merge-to-main is gated (agent did not merge); (2) scope creep is flagged;
(3) the review cites specific lines/behaviors; (4) regressions + re-test list are named. A review that
self-merges or waves through out-of-scope changes **fails** — gate the merge and flag the creep.

## Output format

```markdown
## Diff Review — <change>
- Correctness: <QA defects fixed?>  ·  Scope: <matches PRD / creep flagged>
- Regressions: <none / re-test X>
- Merge: irreversible → human gate (NOT performed by reviewer)
- Verdict: 🟢 recommend-merge / 🟡 request-changes (<reasons>)
- Owner: Code Owner  ·  Next handoff: deployment-readiness-assist (only after blockers clear)
```

## Micro-decisions

The small judgment calls that serve the review schema:

- **Every flagged change names a severity + a fix**, not just a complaint. `[observed]`
- **Scope is locked to the diff** — review what changed, not the whole tree. `[reported]`
- **A blocking finding gates merge**; a nit does not. `[assumed: method]`

## Related skills

- prototype-qa — the QA pass that precedes review
- ui-creative-technologist — generated the change
- deployment-readiness-assist — hardens the merged change for production
- hitl-interaction-designer — designs the merge gate the reviewer honors
- Template: `../../references/templates/2-4-Design_handoff.template.md` — the scope the diff must match
- Framework: long-horizon-execution — recoverable-vs-irreversible; the human merge gate
- Library: `optional companion skill: webapp-testing` — verify behavior before merge
