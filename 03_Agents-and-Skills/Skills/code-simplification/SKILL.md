---
name: code-simplification
title: Reduce code complexity without changing behavior
status: stable
description: Simplify correct-but-complex code without changing observable behavior. Use when a working function is a mess, a reviewer flags accidental complexity, a file exceeds the Rule of 500, duplicated branches should collapse, helpers should be extracted, or a convoluted diff must become readable before merge. Understand why each line exists through Chesterton's Fence, respect protected blocks, make the smallest structural reduction, and prove behavior parity with tests green before and after. This is behavior-preserving complexity reduction for already-correct code, not defect repair, performance profiling, security hardening, feature development, or broad code review. De-identified.
metadata:
  phase: Validate
  duration: 20-60 min
  title: Reduce code complexity without changing behavior
  status: stable
  kind: module
  single_responsibility: Reduce code complexity without changing behavior.
  when_to_load:
  - A change is correct but carries accidental complexity a reviewer wants cut
  - A file or function past the Rule of 500 needs structural simplification
  done_when:
  - Complexity is reduced and behaviour is provably identical (tests green before and after)
  - Every removal is justified by understanding why the code existed; protected blocks are untouched
  subagent:
    dispatch_as: code-simplification-subagent
    reads: correct-but-complex code + its test suite + any protected-block markers
    emits: a behaviour-preserving simplification + a before/after diff + a test-parity proof
    handoff_to: code-review-and-quality
---

# Code Simplification

**TL;DR:** Cut accidental complexity from correct code without changing one observable behaviour — understand why each line exists before removing it, respect protected blocks, and prove parity with green tests.

## Overview

Reduces the complexity of already-correct code while keeping behaviour byte-for-byte identical, so the
next engineer reads less to understand the same thing. It matters because the most dangerous refactor is
the confident one: a "cleanup" that silently drops an edge case the original author put there on purpose.

## When to use

- A change is correct but more complex than it needs to be.
- A file or function has crossed the Rule of 500 and is a refactor signal.

## When NOT to use

- The code is wrong, not complex — fix it via `code-review-and-quality` first.
- You want to add behaviour or a feature — that is an Execute-phase task, not simplification.
- You are removing code for security reasons — that is `security-and-hardening`.

## Method (steps)

1. **Apply Chesterton's Fence (H1) `[GATE]`.** Before removing any line, explain why it is there — read
   the blame, the test, the original PR. *If you cannot articulate why the code exists, you may not remove
   it; the fence stays up until you understand it.*
2. **Lock behaviour with a parity baseline (H3).** Run the full test suite and capture the output before
   touching anything; the same suite must stay green after. *When there is no test covering the path you
   want to simplify, write a characterization test first so parity is provable.*
3. **Honour protected blocks (H6).** Any region marked protected / do-not-touch / generated stays exactly
   as-is. *If a simplification would edit a protected block, stop and route to the owner instead.*
4. **Reduce, don't rewrite (H9).** Prefer extracting a function, collapsing a duplicated branch, or
   naming a magic number over a from-scratch rewrite; the Rule of 500 is a signal to restructure, not a
   license to reimplement.
5. **Prove identical behaviour.** Diff the before/after test output (must be byte-identical), confirm no
   public signature changed, and record the line-count delta — that is the only legitimate win.
6. **Evidence-grade every finding (≥3) `[GATE]`.** Tag each call with its honest epistemic state —
   `[observed]` (the blame, the test run, or the parity diff shows it), `[reported]` (the original PR, a
   coverage report, or the owner states it), or `[assumed]` (a premise not yet proven, e.g. an uncovered
   path you characterized). A simplification carries **at least three** tagged findings with the
   line-count delta and the N/N test-parity counts stated as numbers; "looks dead" without a stated
   reason is not a finding.

## Heuristics

- **H1 Chesterton's-Fence `[GATE]`** — never remove code whose purpose you cannot state; understand before you cut.
- **H3 behaviour-parity** — tests green before AND after; a behaviour change is a different task.
- **H6 protected-block-respect** — do-not-touch regions are immovable; route to the owner instead.
- **H9 reduce-not-rewrite** — extract, collapse, rename; a rewrite reintroduces the bugs the original killed.

## HITL configuration

- **Human role:** the code owner (the approver). **Decides:** approves the simplification and owns any
  protected-block exception. **Agent role:** proposes the reduction and **recommends** the diff with a
  parity proof; the human commits. **Override / default autonomy:** default = propose-and-recommend
  (level 1); the human may approve a protected-block edit only with an explicit, logged override —
  otherwise the agent escalates rather than touching it.

## Worked example

On a CPG / food-&-beverage operator's agentic platform, the signal-scoring module was a 620-line function
(past the Rule of 500). Chesterton's Fence on a gnarly `if` revealed it handled a real
duplicate-source edge case — kept, not cut. Simplification extracted 4 pure helpers and collapsed 3
duplicated branches: 620 → 410 lines, **0 behaviour change**, the 88-case test suite byte-identical
before and after. One block marked `# generated — do not edit` was left untouched. Verdict 🟢 merge.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "This branch looks dead, I'll just delete it" | A branch you cannot explain is a fence you do not understand; read the blame and the test before removing it or you drop a real edge case. |
| "It's cleaner to rewrite the whole function" | A rewrite reintroduces every bug the original author already fixed; reduce in place and keep the tests as the contract. |
| "There's no test, but I'm sure it's the same" | Without a parity baseline you are guessing; write a characterization test first so identical behaviour is provable, not asserted. |
| "The protected marker is probably stale" | Protected blocks are immovable until the owner says otherwise; editing one on a guess is how generated or load-bearing code breaks silently. |
| "Fewer lines is always better" | Smaller is only a win if behaviour is identical; a shorter function that drops an edge case is a regression, not a simplification. |

## Red Flags

- A removal whose justification is "looked unused" rather than a stated purpose
- Test output that differs (even by one case) before vs after the change
- A diff that touches a region marked protected / generated / do-not-touch
- A "simplification" that changes a public signature or adds behaviour
- A from-scratch rewrite presented as a cleanup

## Verification

- [ ] The full test suite is byte-identical before and after (diff the two run outputs)
- [ ] Every removed line has a stated reason it was safe to remove (Chesterton's Fence notes attached)
- [ ] No protected / generated block was edited (grep the diff against the protected markers)
- [ ] No public signature changed — the API surface diff is empty
- [ ] The line-count delta is recorded and the reduction is structural, not a rewrite
- [ ] Every finding is evidence-graded — ≥3 `[observed]` / `[reported]` / `[assumed]` tags, with the
      line-count delta and the N/N test-parity counts stated as numbers

## Output format

```markdown
## Simplification — <module>
- Rule of 500: <before> → <after> lines
- Chesterton's Fence: <kept-because> / <removed-because>
- Protected blocks: <untouched / escalated>
- Behaviour parity: tests <N>/<N> green, output byte-identical (before == after)
- Public signatures: unchanged  ·  Verdict: 🟢/🟡/🔴
```

## Micro-decisions

- **Extract vs inline** — extract when the block has a nameable single purpose; inline a one-off. `[observed]`
- **What counts as "behaviour"** — anything observable: outputs, side effects, error shapes, timing tier. `[reported]`
- **When the Rule of 500 fires** — past ~500 lines it is a refactor signal, weighed against churn risk. `[assumed: judgment]`

## Failure modes

- **Confident deletion.** Removing code you cannot explain — apply Chesterton's Fence and keep the fence
  up until the blame and tests reveal its purpose.
- **Silent behaviour drift.** A "cleanup" that changes an edge case — lock a parity baseline and require
  byte-identical test output before and after.
- **Rewrite masquerading as refactor.** Reimplementing from scratch — reduce in place by extracting and
  collapsing so you keep the bugs already fixed dead.
- **Protected-block edit.** Touching a do-not-touch region — stop and escalate to the owner rather than
  editing generated or load-bearing code on a guess.

## Eval signals

A simplification certifies only when **100%** of test cases are byte-identical before and after and the
public signature diff is empty; it **fails** if even **1** test case changes result, and it is **rejected**
if a protected block was edited or the line-count "win" came with a behaviour change.

## Related skills

- code-review-and-quality — confirms the change is correct before simplification begins
- security-and-hardening — owns removals driven by security, not readability
- test-driven-development — supplies the characterization test that proves parity
- **Framework:** evidence-tagging — the parity proof is the `[observed]` evidence the simplification carries
- **Template:** `../../references/templates/4-1-Learn_evidence-brief.template.md` — where the before/after delta lands
- **Library:** `optional companion skill: house-principles` — "defaults are decisions" guards Chesterton's Fence
