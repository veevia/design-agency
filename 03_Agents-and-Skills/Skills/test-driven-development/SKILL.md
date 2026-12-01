---
name: test-driven-development
title: Drive implementation with tests that fail first
status: stable
description: Test-driven development for new code, endpoint behavior, bug fixes, and agent confidence rules. Use when someone asks to write the failing test first, write a unit test before coding, drive Red→Green→Refactor, pin a falsifiable behavior rule, ship a bug reproduction test that failed before and passes after, attach Red-run proof, rebalance the 80/15/5 test pyramid, or encode a single agent behavior as a golden eval case. Preserve approved REQ/AC/TEST IDs and stop at VERIFY_SPEC_GAP rather than invent expected behavior. Do not load for root-cause debugging, browser verification, code review, security hardening, performance profiling, accessibility audits, behavior-preserving simplification, content writing, discovery, or whole-stream agent eval gating. De-identified.
metadata:
  phase: Validate
  duration: 0.5-2 days
  title: Drive implementation with tests that fail first
  status: stable
  kind: module
  single_responsibility: Drive implementation with tests that fail first.
  when_to_load:
  - New code or agent behavior must be implemented and proven, not just demoed
  - A bug was found and must ship with a reproduction test so it cannot return
  done_when:
  - Every changed active P0 behavior ships with a test that failed before the change and passes after
  - Every test preserves its approved REQ, owned AC, and canonical TEST IDs
  - Missing or contradictory expected behavior emits VERIFY_SPEC_GAP before any assertion is invented
  - Untested P0 acceptance scenarios are reported separately from line coverage
  - The suite honors the 80/15/5 pyramid and agent outputs carry golden eval cases
  - No production line lands without a test that can fail
  subagent:
    dispatch_as: tdd-subagent
    reads: approved `_spec.md` or change proposal + changed behavior + code/agent surface
    emits: exact test_records + untested P0 report + failing-then-passing evidence
    handoff_to: agentic-eval-harness
---

# Test-Driven Development

**TL;DR:** Derive tests from approved `REQ-*` / `AC-*` / `TEST-*` IDs, observe each changed P0
behavior fail then pass, and stop with `VERIFY_SPEC_GAP` when the expected behavior is missing or
contradictory.

## Overview

Drives implementation from the approved product contract: each assertion names the exact requirement,
owned acceptance scenario, and canonical test it proves. A test written after the code only proves the
code does what it does; an assertion invented where the spec is silent merely creates a second behavior
authority.

## When to use

- New code or agent behavior must be implemented and you want a spec that can fail.
- A bug was found and must ship with a reproduction test so it cannot silently return.
- An agent output (a recommendation, a score) needs a golden case before anyone trusts it.

## When NOT to use

- You are verifying a *running* UI against live runtime — that is `browser-testing-with-devtools`.
- You are triaging an active failure to a fix — that is `debugging-and-error-recovery`.
- You are gating a whole agentic output stream against guardrails — that is `agentic-eval-harness`.

## Method (steps)

1. **Validate expected behavior.** Read the approved `_spec.md` or approved change proposal. Resolve one
  active `REQ-*`, one owned `AC-*`, and its canonical `TEST-*`. If expected behavior is missing,
  contradictory, stale, or cannot be represented from the acceptance meaning, emit
  `VERIFY_SPEC_GAP` and stop; never invent the assertion.
2. **Red — write the failing test first (H10).** Express the approved behavior as a test and run it; it
   *must* fail for the right reason. *If the test passes before you wrote any code, it is testing nothing —
   rewrite it until it fails.* `[GATE]` no implementation begins until a test is red.
3. **Green — smallest code to pass (H2).** Write the minimum implementation to turn the test green; resist
   adding unrequested behavior. *When you are tempted to add a feature "while you're here", stop — that
   feature has no failing test yet.*
4. **Refactor under green.** Improve structure with the suite green the whole time; a refactor that breaks
  a test is a behavior change in disguise. Every TDD report includes the post-Green refactor step and
  the same test's passing log after refactor; stopping at Green is incomplete.
5. **Prove-It for bugs (H14).** A bug fix lands with a reproduction test that failed on the old code and
   passes on the new; commit the red run output alongside the fix.
6. **Shape the pyramid (H13).** Target ~80% fast unit tests, ~15% integration, ~5% end-to-end; if the suite
   is top-heavy with e2e, push assertions down to the unit layer.
7. **Emit exact proof records.** Emit at least one record for every changed or active P0 `REQ-*` and one
  for every deterministic canonical P0 `AC-*`. Each record contains exactly `{id, requirement,
  acceptance, test, red_evidence, green_evidence, result}`; `id` equals the canonical `TEST-*` owned by
  the AC and `result` is exactly `pass`. Duplicate IDs, AC refs, or TEST refs reject.
8. **Prove Red then Green from exact JSON.** `red_evidence` and `green_evidence` are distinct paths to
  exact `fde.verification-evidence/v1` envelopes stored as non-empty regular files under
  `prototype-qa/evals/evidence`. Both bind the same
  canonical REQ, AC, TEST path, and test record plus the approved spec hash. Red is exactly modality
  `tdd-red`, result `fail`, and `exit_code: 1`; Green is exactly modality `tdd-green`, result `pass`, and
  `exit_code: 0`. Each has one non-empty assertion and a command naming the canonical `TEST-*`, its
  canonical test path, the report record, and the local deterministic replay script. Missing, equal,
  mixed-outcome, extra-key, fake, reused, symlinked, or reversed envelopes do not cover anything. The
  checker validates command structure but does not execute arbitrary evidence commands.
9. **Report untested P0 behavior.** Compute `tdd_requirements` from every active P0 requirement and
  `tdd_acceptance` from every deterministic canonical P0 acceptance. Both must independently reach
  100%; QA and golden cases cannot mask an uncovered TDD ID. List untested P0 acceptance IDs separately
  from line coverage; line coverage never substitutes for product-behavior coverage.
10. **Eval-as-spec for agent outputs.** Encode only approved `AC-*` behavior as golden cases; hand those
  cases to `agentic-eval-harness` without redefining expected behavior. Every changed agent-output rule
  includes at least one golden case and names this handoff explicitly.
11. **Evidence-grade every finding (>=3) `[GATE]`.** Tag each test result and claim with its honest
   epistemic state — `[observed]` (you ran it and watched the assertion fail or pass), `[reported]`
   (a coverage report, CI log, or external tool states it), or `[assumed]` (a calibrated estimate not
   yet measured, e.g. a golden-case tolerance). A real TDD record carries **at least three** such tags,
   anchored by the failing-then-passing run as its `[observed]` core, with the failing/passing assertion
   counts and the pyramid ratio stated as numbers. An untagged or unfalsifiable claim is not a finding.

## Heuristics

- **H10 test-first-observability `[GATE]`** — no code lands until a test for it has been seen to fail.
- **H2 evidenced-job** — the smallest change that turns red to green; nothing speculative.
- **H14 failure-mode design** — every bug ships with a reproduction test (Prove-It).
- **H13 recoverable-vs-irrecoverable** — the pyramid keeps fast, recoverable tests dominant over slow e2e.

## HITL configuration

- **Human role:** the implementing engineer (the decider on coverage). **Decides:** approves that the
  failing-first evidence is real before the change is committed. **Agent role:** writes the test + code and
  **recommends** the diff; the engineer commits. **Override / default autonomy:** default = write-test-and-
  recommend (level 1); the engineer may waive a flaky test or escalate a missing-spec gap, but cannot
  commit a change whose test never failed.

## Worked example

Platform (de-identified CPG / food-&-beverage operator): approved `REQ-030` owns `AC-030`, verified by
`TEST-030`. `TEST-030` records the failing old-code log in `red_evidence`, the passing fixed-code log in
`green_evidence`, and result `pass`. A proposed confidence cap absent from `AC-030` emits
`VERIFY_SPEC_GAP` instead of becoming an invented assertion. The suite remains 82/13/5
(unit/integration/e2e), and the untested P0 list is empty.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "I'll write the tests after the code works" | A test written after the code only proves the code matches itself; you never see it fail, so it is not evidence of anything. |
| "This change is too small to test" | Small changes are where regressions hide; a one-line test that can fail is cheaper than the incident it prevents. |
| "The bug is obvious, I don't need a reproduction" | Without a test that failed on the old code, nothing stops the next refactor from reintroducing the same bug. |
| "End-to-end tests cover everything, skip the unit tests" | An e2e-heavy suite is slow and flaky and tells you something broke without telling you where; push assertions down to fast unit tests. |
| "Agent outputs can't be unit-tested" | Golden cases pin input→expected output with a tolerance, which is exactly a unit test for a probabilistic surface. |

## Red Flags

- A commit adds code but no test, or a test that was never observed to fail
- A "fix" lands for a bug with no reproduction test attached
- The suite is mostly slow end-to-end tests with a thin unit layer
- Tests are edited to match the code's current (wrong) output instead of the spec
- Agent behavior is trusted with zero golden cases pinning its contract

## Verification

- [ ] Every changed or active P0 REQ and every deterministic P0 AC resolves a canonical TEST ID
- [ ] Each exact test record uses its canonical TEST as `id`, has distinct Red/Green JSON envelopes, and result `pass`
- [ ] Red is exactly `tdd-red` + fail + exit code 1; Green is exactly `tdd-green` + pass + exit code 0
- [ ] Both commands name the canonical TEST ID/path, report record, and safe local replay script
- [ ] Missing or contradictory expected behavior emitted VERIFY_SPEC_GAP before an assertion was written
- [ ] tdd_requirements and tdd_acceptance are both 100%; untested P0 IDs are separate from line coverage
- [ ] The same test failed before and passed after the smallest change
- [ ] Refactor ran under green and the same test remains passing afterward
- [ ] The pyramid remains roughly 80/15/5 and every bug carries a reproduction test
- [ ] The report states numeric failing/passing assertion counts and ≥3 evidence-state tags
- [ ] Agent-output behavior includes ≥1 golden case and an explicit handoff to agentic-eval-harness

## Output format

```yaml
- id: TEST-001
  requirement: REQ-001
  acceptance: AC-001
  test: TEST-001
  red_evidence: evidence/tests/test-001-red.json
  green_evidence: evidence/tests/test-001-green.json
  result: pass
```

The surrounding TDD record always reports `Red assertions: <n> failed`, `Green/Refactor assertions:
<n> passed`, the `80/15/5` pyramid, at least three `[observed]`/`[reported]`/`[assumed]` tags, and any
golden-case handoff to `agentic-eval-harness`.

## Micro-decisions

- **What to assert first** — pick the behavior whose failure would hurt most, not the easiest. `[observed]`
- **Unit vs integration placement** — push an assertion to the lowest layer that can prove it. `[reported]`
- **Golden-case tolerance** — set the allowed drift for an agent output from real variance, not hope. `[assumed: calibrated from samples]`

## Failure modes

- **Test-after, not test-first.** A test that never failed proves nothing — write it red first and watch it
  fail before writing the code.
- **Asserting the bug.** Editing the test to match the wrong output ratifies the defect — assert the
  intended spec and let the current code fail.
- **Top-heavy pyramid.** An e2e-dominated suite is slow and vague — push assertions down to fast unit
  tests until the ratio nears 80/15/5.
- **Untestable agent output.** Trusting a recommendation with no golden case is faith, not verification —
  pin input→expected cases and gate them in the harness.

## Eval signals

The build is rejected if a changed active P0 behavior lacks an approved REQ/AC/TEST trace, exact
opposite Red/Green JSON envelopes with a canonical replay command, or appears in `tdd_requirements` /
`tdd_acceptance` uncovered lists.
`VERIFY_SPEC_GAP` blocks missing or contradictory expected behavior before a test record exists. Line
coverage, QA, golden cases, and the 80/15/5 pyramid cannot override TDD modality coverage.

## Related skills

- agentic-eval-harness — consumes the golden cases this skill writes for agent outputs
- debugging-and-error-recovery — produces the failure this skill turns into a reproduction test
- browser-testing-with-devtools — verifies the running UI once the unit layer is green
- **Framework:** evidence-tagging — a test that failed-then-passed is the `[observed]` evidence a claim carries
- **Template:** `../../references/templates/3-1-Build_test-plan.template.md` — the success path the pyramid tests
- **Library:** `optional companion skill: webapp-testing` — runtime test craft for the e2e tier
