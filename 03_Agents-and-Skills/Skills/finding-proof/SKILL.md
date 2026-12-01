---
name: finding-proof
title: Keep a blocking review finding only when a rerun command proves it
description: "Interrogate Critical and Important code or design review findings so a finding blocks handoff only when a reproducible command or concrete check proves the failure. Use when reviewing a diff, UI prototype, or PR comment thread before rejecting work, or when separating real defects from stylistic preferences."
status: stable
contract-exempt: "review-gate recipe skill — validates review findings via scratch reruns rather than static regex linting over markdown"
when_to_load:
  - A code, UI, or artifact review is about to file a Critical or Important blocking finding
  - Triaging automated or peer review comments to separate real defects from speculative concerns
  - The critic or qa-engineer seat is preparing a gate verdict
applies-to: code review, design critique, PR blocker triage, gate verdicts
done_when:
  - Every Critical or Important blocker quotes the exact rerun command (or deterministic rule check) and failing output line
  - Style preferences, naming tastes, and unexecuted hypotheses are downgraded to non-blocking notes
  - Unverified concerns are labeled unproven and cannot block a gate on their own
---

# Finding Proof

**TL;DR:** A blocking finding needs a failing rerun command on disk — downgrade taste, naming, and unexecuted "what ifs" to non-blocking notes, and mark unverified blockers `unproven`.

## When to use

- Before `critic` or `qa-engineer` marks a review `ITERATE` or `FAIL`.
- When triaging review comments on a pull request or prototype handoff.

## Steps

1. **List candidate findings** with file, line, and stated invariant.
2. **Attempt reproduction** in isolated scratch (without mutating the reviewed tree): run the unit test, linter, typecheck, or Playwright check that exercises the failure.
3. **Classify**:
   - Failure reproduced → `result: proven`, `disposition: blocking`, attach exact command + output line.
   - Style, naming, or subjective preference → `disposition: non-blocking note`.
   - Risk plausible but cannot be executed here → `result: unproven`, `disposition: non-blocking note` (name the environment needed to test it).

## Output format

```yaml
finding_proof:
  artifact: "<path:line>"
  result: proven              # or unproven
  disposition: blocking       # or non-blocking-note
  command: "<exact rerun command>"
  failure_line: "<quoted stderr/stdout failure>"
  clearing_condition: "<minimal change that turns the command green>"
```

## Watch-outs

- **Speculative blockers** ("this might race under load") with zero reproducer stall delivery and train teams to ignore reviews.
- **Mutating the target tree** during review breaks `critic` lockout; use read-only flags or temp copies.

## See also

- `safety-fact` · `change-proof` · `measurement-checklist` · `evidence-tagging`
- Agent: [`critic`](../../../03_Agents-and-Skills/Agents/critic.agent.md)
