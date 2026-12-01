---
name: code-review-and-quality
title: Review a change across five quality axes before merge
status: stable
description: Reviews a single change across five quality axes — correctness, readability, architecture, security, and performance — sized to ~100 lines per pass, with severity-labelled findings (Critical / Important / Suggestion / Nit) and a hard "would a staff engineer approve this?" merge bar. Use when a pull request, agent-generated diff, or prototype change is up for merge and a human needs a structured, fast review that catches real defects without rubber-stamping. De-identified.
metadata:
  phase: Validate
  duration: 15-45 min
  title: Review a change across five quality axes before merge
  status: stable
  kind: module
  single_responsibility: Review a change across five quality axes before merge.
  when_to_load:
  - A pull request or agent-generated diff is up for merge and needs a structured review
  - A change must clear a correctness / readability / architecture / security / performance bar
  done_when:
  - All five axes are scored and every finding carries a severity label
  - A "staff engineer would approve" verdict is recorded with the blocking findings named
  subagent:
    dispatch_as: code-review-subagent
    reads: a diff (PR or scratch branch) + the change's stated intent
    emits: a five-axis review with severity-labelled findings + an approve/block verdict
    handoff_to: code-simplification
---

# Code Review And Quality

**TL;DR:** Review one ~100-line change across correctness, readability, architecture, security, and performance, label every finding by severity, and merge only if a staff engineer would approve it.

## Overview

Turns "looks fine" into a five-axis, severity-labelled verdict on a single change before it merges. It
matters because an unstructured review rubber-stamps the easy 80% and misses the correctness or security
defect that ships an incident — and an oversized review (500-line diff) guarantees the reviewer skims.

## When to use

- A pull request or agent-generated diff is up for merge.
- A change needs a structured pass across all five quality axes before it lands.

## When NOT to use

- The change is correct but over-complex — that is `code-simplification`.
- You are hardening against OWASP / privacy risk specifically — that is `security-and-hardening`.
- You are reviewing a UI's visual quality — that is `design-review`.

## Method (steps)

1. **Size the change first (H1).** A review pass covers ~100 lines; *if the diff exceeds ~400 lines,
   split it and review each slice independently — a reviewer skims past 400 lines and the defect rides
   through.*
2. **Walk all five axes in order (H2).** Correctness (does it do what it claims?), readability (will the
   next engineer understand it?), architecture (does it fit the system's seams?), security (handled by the
   sibling skill but flag obvious holes), performance (any new N+1 or hot-path regression?). *When an axis
   has no finding, write "clean" — silence is not coverage.*
3. **Label every finding by severity (H4).** Critical (blocks merge: wrong behaviour, data loss, security
   hole), Important (must fix soon), Suggestion (better but optional), Nit (style/taste). *If a finding is
   Critical, it blocks the merge regardless of how small the diff is.*
4. **Verify the claim, not the code's confidence.** Re-derive the change's stated intent from the diff and
   confirm a test or a run backs it; an assertion in the PR description is not evidence.
5. **Apply the staff-engineer bar `[GATE]` (H7).** Ask "would a staff engineer approve this as-is?" — if
   any Critical is open, the answer is no and the gate holds the merge until it is resolved.
6. **Evidence-grade findings and close a valid decision (≥3) `[GATE]`.** Tag each finding `[observed]`
   (you read it in the diff or a run), `[reported]` (the PR description, a test report, or CI states it),
   or `[assumed]` (a premise not yet proven). Then close with a **valid** approve/block decision per the
   traffic-light framework: a named **owner**, a specific **rollback trigger** (a numeric condition that
   reverts the merge), a dated **revisit**, and the **trade-off** set aside. A review with ≥3 tagged
   findings and this four-part decision is the bar; a bare 🟢/🔴 with none of these is not.

## Heuristics

- **H7 staff-engineer-bar `[GATE]`** — merge only if a staff engineer would approve as-is; one open Critical = block.
- **H1 change-sizing** — ~100 lines per pass; split anything over ~400 lines.
- **H2 five-axis-coverage** — every axis gets a verdict, even if it is "clean".
- **H4 severity-discipline** — Critical / Important / Suggestion / Nit; never an unlabelled wall of comments.

## HITL configuration

- **Human role:** the reviewing engineer (the approver). **Decides:** records the approve/block verdict
  and owns any Critical waiver. **Agent role:** runs the five-axis pass and **recommends** approve/block
  with severity-labelled findings; the human commits the merge. **Override / default autonomy:** default =
  review-and-recommend (level 1); a human may downgrade an Important to a Suggestion with a rationale but
  cannot merge over an open Critical without an explicit, logged override.

## Worked example

Change on a CPG / food-&-beverage operator's agentic supplier-risk platform: a 240-line PR adding a
signal-dedup pass. Split into 3 review slices (~80 lines each). Findings: 1 Critical (the dedup key
dropped the source-id, so two distinct alerts collapsed into one — data loss), 2 Important, 4 Nits.
Correctness axis failed; the Critical blocked the merge. Verdict 🔴 block — staff engineer would not
approve until the dedup key includes source-id and a regression test pins it. Re-review after the fix: 🟢.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "The diff is big but it's all generated, just approve it" | Generated code fails the same five axes as hand-written code, and a 500-line skim guarantees the defect rides through unseen. |
| "Tests pass, so it's correct" | A passing suite only covers the cases someone wrote; correctness review re-derives intent and checks the cases the tests miss. |
| "It's just a Nit, I'll merge anyway" | Nits are fine to merge over, but bundling a Critical into the same "just merge it" wave is how incidents ship. |
| "I trust the author, no need to read closely" | Trust is not a review axis; the staff-engineer bar asks what the code does, not who wrote it. |
| "Architecture is out of scope for this PR" | A change that fights the system's seams compounds; flag the architectural friction now or pay it back with interest later. |

## Red Flags

- A review with comments but no severity labels on any of them
- A 500+ line diff reviewed in one pass with a fast approval
- An axis (e.g. security or performance) with no verdict at all
- "Approved" while a Critical finding is still open in the thread
- Approval rationale is "trust the author" rather than "the code does X"

## Verification

- [ ] Every finding carries a severity label (grep the review for Critical/Important/Suggestion/Nit)
- [ ] All five axes have a recorded verdict, including any "clean" (count 5 axis headers)
- [ ] No open Critical at merge — the verdict line shows 0 Critical or a logged override
- [ ] The change's stated intent is backed by a test or run output, not just the PR description
- [ ] Diffs over ~400 lines were split into reviewable slices (the review lists the slice boundaries)
- [ ] Findings are evidence-graded (≥3 `[observed]`/`[reported]`/`[assumed]`) and the approve/block
      decision is valid — named owner + numeric rollback trigger + dated revisit + trade-off set aside

## Output format

```markdown
## Code review — <change> (<N> lines, <K> slices)
- Correctness: <verdict + findings>
- Readability: <verdict + findings>
- Architecture: <verdict + findings>
- Security: <verdict + findings>
- Performance: <verdict + findings>
- Findings: Critical <n> · Important <n> · Suggestion <n> · Nit <n>
- Staff-engineer bar: approve / block  ·  Verdict: 🟢/🟡/🔴
```

## Micro-decisions

- **Where to split an oversized diff** — at the seam between independent concerns, not at a line count. `[observed]`
- **Critical vs Important** — Critical is "ships a defect or hole"; Important is "will hurt soon". `[reported]`
- **When a Nit becomes Important** — when it recurs across the file and signals a pattern, not a typo. `[assumed: judgment]`

## Failure modes

- **Rubber-stamp on size.** Approving a 500-line diff in one skim — split it into ~100-line slices and
  review each independently so no defect rides through.
- **Unlabelled comment wall.** A pile of comments with no severity — label every finding Critical /
  Important / Suggestion / Nit so the author knows what actually blocks.
- **Confidence as correctness.** Trusting the PR description's claim — re-derive intent from the diff and
  require a test or run output to back it.
- **Skipped axis.** Leaving security or performance unscored — force a verdict on all five axes, writing
  "clean" only when you actually checked.

## Eval signals

A review certifies only when all 5 axes carry a verdict and 0 Criticals remain open; the merge **fails**
if a Critical is unresolved, and a review that labels **< 100%** of findings by severity is rejected as
incomplete.

## Related skills

- code-simplification — the next pass once a change is correct but over-complex
- security-and-hardening — owns the deep security axis this review only flags
- design-review — the visual counterpart to this five-axis code pass
- **Framework:** traffic-light — the approve / block verdict is a 🟢/🟡/🔴 decision with named blockers
- **Template:** `../../references/templates/2-4-Design_handoff.template.md` — the change-intent this review re-derives
- **Library:** `optional companion skill: extreme-clarity` — severity labels keep the review readable
