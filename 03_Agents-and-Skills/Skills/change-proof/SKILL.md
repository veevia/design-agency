---
name: change-proof
title: Prove concurrency, retry, and state-machine invariants with executable tests
description: "Exercise concurrency races, lock or lease handoffs, retry idempotency, crash recovery, and multi-step state-machine transitions with a deterministic check before claiming a reliability fix works. Use when a harness edit, queue, workflow engine, or bug fix depends on an interleaving or state invariant that single-thread happy-path assertions miss."
status: stable
contract-exempt: "engineering-proof recipe skill — drives deterministic reproduction tests in temporary scratch rather than linting static hub markdown"
when_to_load:
  - A reliability fix or harness edit depends on a concurrency race, lock/lease handoff, or parallel writer interleaving
  - A workflow engine, queue, or ledger changes retry idempotency, crash recovery, or multi-step state transitions
  - A reviewer needs deterministic transition proof rather than happy-path unit assertions
applies-to: reliability fixes, concurrency guards, retry idempotency, state-machine verification
done_when:
  - The race, retry, or state-machine invariant is proven by a deterministic executable check that fails without the guard and passes with it, or is explicitly marked unproven
  - Out-of-scope pure transformations record skip rather than fabricated formal-methods claims
  - No TLA+, Alloy, Z3, or formal model checker is claimed unless its actual command and output are shown
---

# Change Proof

**TL;DR:** When correctness depends on an interleaving, retry, or state transition, prove it with a deterministic executable harness that fails without the guard — or record `unproven`, never fake formal verification.

## When to use

- Fixing a race condition, lock/lease handoff, partial-write recovery, or duplicate-delivery bug.
- Editing a state machine (`06_Engine/agency/`, run ledgers, or plug-in task drivers).
- Verifying that re-running an installer or sync step is idempotent.

## Steps

1. **Name the invariant** in one falsifiable sentence (for example: "Two concurrent `sync` plans never delete a deferred unmounted plug-in link").
2. **If no race, retry, or transition is in scope**, output `section: skip` and stop — do not invent busywork.
3. **Write a deterministic schedule or state-transition test** using controlled hooks, barriers, or step-by-step state replay in temporary scratch (`tempfile.TemporaryDirectory`).
4. **Verify failure-then-pass**: confirm the probe fails when the invariant is broken and passes with the fix.
5. **Report** the exact command, exit code, and output line; if no deterministic check could be constructed, report `result: unproven`.

## Output format

```yaml
change_proof:
  section: property-recheck   # or skip
  invariant: "<one falsifiable state/retry/interleaving invariant>"
  result: proven              # or unproven
  command: "<exact test command>"
  evidence: "<failing-then-passing assertion or output line>"
```

## Watch-outs

- **Sleep-based timing tests** are flaky guesses, not interleaving proofs; control the step boundary directly.
- **Fabricated formal proofs:** never cite TLA+, Alloy, or Z3 unless the solver actually ran on disk.

## See also

- `safety-fact` · `finding-proof` · `measurement-checklist` · `choice-rationale`
- Operating guide: [`00_Agentic-OS/README.md`](../../../00_Agentic-OS/README.md)
