---
name: prototype-qa
title: QA a prototype against its approved behavior contract
status: stable
description: Check a generated prototype against an approved `_spec.md`, its exact REQ/AC/STATE IDs, the Execute conformance manifest, accessibility, and browser evidence before Verify can pass. Use when a prototype must be checked before user testing, review, or merge; when someone asks whether the approved behavior and required states actually work; or when recovery, content, permissions, responsive, and accessibility coverage must be reported with exact expected/actual evidence and blocking defects. Load in Execute.
metadata:
  phase: Execute
  duration: 0.5-1 day
  title: QA a prototype against its approved behavior contract
  status: stable
  kind: module
  single_responsibility: QA a prototype against approved REQ, AC, and STATE IDs and report computed conformance coverage.
  when_to_load:
  - A generated prototype must be checked before user testing or merge
  - A prototype's accessibility and core-flow integrity are in question
  done_when:
  - Passing QA independently covers every active P0 acceptance, required state, and all six dimensions
  - Every QA and gate evidence path resolves to an exact JSON envelope in prototype-qa/evals/evidence
  - Report IDs are globally unique, evidence paths are not reused, and every row uses the exact schema and enums
  - Computed modality coverage is 100% with zero open blocking conformance defects
  applies-to: prototype QA, accessibility check, defect triage
  subagent:
    dispatch_as: prototype-qa-subagent
    reads: approved `_spec.md` + PRD + Execute conformance manifest + prototype + browser/accessibility evidence
    emits: exact qa_cases, blocking_defects, residual_risks, and computed coverage inputs
---

# Prototype QA

**TL;DR:** Verify the prototype against the approved spec and Execute manifest, preserving exact
`REQ-*` / `AC-*` / `STATE-*` IDs and evidence so uncovered behavior or an open blocker cannot reach
Review.

## Overview

Builds a QA matrix from the approved product-behavior contract, checks the realized prototype in the
browser, and emits strict report rows for deterministic coverage computation. The approved `_spec.md`
owns expected behavior; the Execute conformance manifest declares what was implemented. QA observes
actual behavior but never silently rewrites either source.

## When to use

- A generated prototype must be checked before user testing or merge.
- A prototype's accessibility or core-flow integrity is in doubt.

## When NOT to use

- The prototype isn't generated yet — that is `ui-creative-technologist`.
- You are reviewing a code change for merge — that is `diff-reviewer`.
- You are hardening for production — that is `deployment-readiness-assist`.

## Method (steps)

1. **Validate authority first (H13).** Read the approved `_spec.md`, PRD, and Execute conformance manifest.
  Require the exact spec `id`, `version`, and `content_hash`; stop on draft, stale, invalid, or
  contradictory inputs.
2. **Derive the matrix (H5).** Enumerate every active P0 `REQ-*`, its owned `AC-*`, and every required
  `STATE-*`. Expected behavior is represented by those exact canonical IDs plus non-empty expected
  text derived from their meaning. Missing or contradictory meaning emits `VERIFY_SPEC_GAP`; do not
  invent an assertion.
3. **Exercise every QA dimension (H14).** Across the cases, check `happy-path`, `recovery`, `content`,
   `permissions`, `responsive`, and `accessibility`, including browser and target-viewport evidence.
   Only valid passing QA contributes dimensions or `qa_acceptance` / `qa_states` coverage; failed or
   blocked rows remain findings and cannot be masked by TDD or golden cases.
4. **Emit exact QA rows (H10).** Each stable `QA-*` row contains only `id`, `requirement`, `acceptance`,
  `states`, `dimensions`, `expected`, `actual`, `repro_steps`, `evidence_path`, `severity`, and
  `result`. Preserve canonical ownership: every AC and STATE must belong to the row's REQ. IDs and
  references are unique. The exact enums are `result: pass | fail | blocked` and
  `severity: none | minor | major | blocking`. Pass requires `severity: none`, non-empty actual behavior, and no
  contradictory failure language. Fail or blocked requires a non-`none` severity.
5. **Bind structured evidence, not filenames.** Every report `evidence_path` is a JSON file relative to
  `prototype-qa/evals/`, starts under `evidence/`, and resolves to a non-empty regular file inside
  `prototype-qa/evals/evidence`. Parse it as an exact `fde.verification-evidence/v1` envelope. Every
  envelope contains only `schema`, typed `modality`, `record_id`, `spec_id`, `spec_hash`, applicable
  canonical IDs, `result`, non-empty `command`, non-empty `observed`, and its modality fields. Bind QA
  requirement, acceptance, state, result, and spec hash to the row; require non-empty `viewport`, the
  exact dimensions, expected, actual, and repro steps, plus `accessibility {tool,violations}`. A passing
  accessibility case has zero violations. Repro steps contain at least two meaningful strings. Reject
  extra/missing keys, wrong types or modality, stale hashes, reused artifacts, absolute paths, traversal,
  symlink components, missing paths, empty files, and outside targets. Structural equality prevents
  unrelated prose substitution; do not infer semantic relatedness with NLP.
6. **Record blockers and risks exactly.** `blocking_defects` rows contain only
  `{id, severity, status, evidence_path}` with severity `blocking | major | minor` and status
  `open | closed`; any open blocking row stops Verify. `residual_risks` is non-empty and each row contains
  only `{id, risk, owner, status}` with status `open | accepted | closed`. Residual risks never create
  coverage and have no severity field.
7. **Compute, never estimate.** Run `scripts/check_verification_coverage.py` with the approved spec,
  PRD, Execute manifest, and assembled verification report. Report computed active P0 requirement,
  `requirements`, `acceptance`, `states`, `gates`, `qa_acceptance`, `qa_states`, `tdd_requirements`,
  `tdd_acceptance`, and `eval_acceptance` counts, percentages, and uncovered lists. Do not trust
  hand-entered coverage.
8. **Ground findings in evidence and numbers `[GATE]`.** If browser or accessibility evidence cannot be
  replayed, block the pass rather than substituting prose. Tag each finding `observed` (reproduced in the
   browser), `reported` (a user or teammate hit it), or `assumed` (suspected, not yet repro'd) — carry
   **≥3 evidence-tagged findings** — and state the bar in **≥3 concrete numbers** (contrast ratio,
   focus-stop count, timeout ms, defect counts) so "it works" is measured, not asserted.

## Heuristics

- **H13 recoverable-vs-irrecoverable** — QA precedes the irreversible merge gate.
- **H5 human-centered `[GATE]`** — the success path and accessibility serve the user, not the demo.
- **H10 observability** — defects are reproducible (logged steps), not anecdotal.
- **H14 failure-mode design** — broken/empty states are checked, not just the happy path.

## HITL configuration

- **Human role:** the design/QA lead. **Decides:** accepts the QA verdict and whether to proceed to test/
  merge. **Agent role:** runs the checks and **recommends** pass/fail; the human accepts. **Override /
  default autonomy:** default = check-and-recommend (level 1); the human may waive a non-blocking defect
  or block on one the agent passed. A pass that precedes a merge is human-confirmed.

## Worked example

Prototype (de-identified CPG/beverage operator): `REQ-030` / `AC-030` / `STATE-030` require one
evidence-backed action with human confirmation. Browser evidence shows the action and evidence, but the
primary control is not keyboard reachable. `QA-030` records the canonical IDs, expected text, actual
result, three repro steps, evidence path, blocking severity, and fail result. Verification remains
blocked until the same case passes with severity `none` and both `qa_acceptance` and `qa_states` are 100%.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "The happy path works, that's enough QA" | Skipping empty and error states ships broken edges; check broken and empty states too. |
| "It feels a bit off here" | A vague "feels off" can't be fixed; give exact repro steps plus expected vs actual. |
| "Accessibility can wait for production" | A prototype that fails accessibility excludes users and invalidates the test; check contrast, focus, and labels on the test path. |
| "Pass it, the defect is minor" | Letting a blocking defect through wastes the user test; block on any blocking defect. |

## Red Flags

- QA that walks only the happy path, skipping empty/error states
- Defects logged as "feels off" with no repro
- Accessibility basics never checked on the test path
- A pass issued while a blocking defect remains

## Verification

- [ ] The approved spec, PRD, and Execute manifest all validate with the same exact hash
- [ ] Every active P0 REQ, owned AC, and required STATE appears in a canonical QA case
- [ ] Passing QA independently covers happy-path, recovery, content, permissions, responsive, and accessibility
- [ ] Every QA row carries exact keys; pass means severity none plus non-contradictory actual evidence
- [ ] Every evidence path is a unique exact JSON envelope under prototype-qa/evals/evidence with no symlink or traversal
- [ ] QA expected, actual, repro steps, IDs, result, and spec hash exactly equal the bound envelope values
- [ ] QA repro steps contain at least two meaningful strings; passing accessibility evidence has zero violations
- [ ] Computed requirements, acceptance, states, gates, qa_acceptance, and qa_states coverage is exact and 100%
- [ ] Open blocking conformance defects = 0
- [ ] blocking_defects and residual_risks use their exact schemas; residual_risks is non-empty
- [ ] If canonical expected behavior or IDs are missing, emit the exact disposition `VERIFY_SPEC_GAP`, stop QA pass/fail certification, and route the gap upstream
- [ ] A Green QA report ends with `Next handoff: diff-reviewer`; a blocked report names that same downstream handoff as conditional on gap/defect closure and never performs merge

## Failure modes

- **Happy-path-only QA.** Skipping empty/error states ships broken edges — check broken/empty states too.
- **Vague defects.** "Feels off" can't be fixed — give exact repro steps + expected vs actual.
- **Ignoring accessibility.** A prototype that fails accessibility excludes users and invalidates the test —
  check contrast/focus/labels on the test path.
- **Passing with a blocking defect.** Letting a broken success path through wastes the user test — block
  on any blocking defect.

## Eval signals

How you know it worked: the strict checker parses and binds the exact JSON evidence envelopes, validates
the approved hash and upstream conformance,
recomputes 100% active P0/AC/required-state/five-gate coverage, and reports zero open blocking defects.
It separately recomputes `qa_acceptance` and `qa_states`; another modality cannot fill either set. An
uncovered canonical ID, stale hash, spec gap, fake evidence path, duplicate, or untyped row fails closed.

## Output format

```yaml
verification:
  disposition: VERIFY_SPEC_GAP | VERIFIED
  qa_cases:
    - id: QA-001
      requirement: REQ-001
      acceptance: [AC-001]
      states: [STATE-001]
      dimensions: [happy-path, recovery, content, permissions, responsive, accessibility]
      expected: "Non-empty behavior derived from the canonical IDs."
      actual: "Observed browser behavior."
      repro_steps: ["Open the target case", "Inspect the action and evidence"]
      evidence_path: evidence/qa/qa-001.json
      severity: none
      result: pass
  blocking_defects:
    - {id: DEFECT-001, severity: blocking, status: open, evidence_path: evidence/qa/defect-001.json}
  residual_risks:
    - {id: RISK-001, risk: "Bounded residual risk.", owner: "QA Lead", status: accepted}
  next_handoff: diff-reviewer
```

## Micro-decisions

The small judgment calls that serve the QA schema:

- **Every broken link / dead control is caught before participants arrive** — the QA pass is a gate. `[observed]`
- **The prototype is checked on the target device**, not just the builder's screen. `[reported]`
- **A blocking defect stops the test**; a cosmetic one is logged. `[assumed: method]`

## Related skills

- ui-creative-technologist — generated the prototype under test
- test-driven-development — supplies deterministic Red-to-Green proof for canonical acceptance IDs
- agentic-eval-harness — supplies approved AC-derived golden and guardrail proof
- `/verify` — assembles the report, computes coverage, and permits `/review` only after the checker passes
- Template: `../../references/templates/3-1-Build_test-plan.template.md` — the success path QA walks
- Framework: ai-powered-workflows — craft: judging what actually works
- Library: `optional companion skill: webapp-testing` · `heuristic-evaluation` — QA + accessibility method
