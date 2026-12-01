---
name: safety-fact
title: Prove the single falsifiable invariant behind a small safe diff
description: "State the one falsifiable invariant that makes a small diff (~100 lines) safe to merge and execute one command that would fail if that invariant were false. Use when reviewing, approving, or handing off a small refactor, config edit, fallback tweak, or schema update claimed to have zero blast radius."
status: stable
contract-exempt: "diff-verification recipe skill — requires an executable falsifying command per diff rather than static markdown rules"
when_to_load:
  - Reviewing or handing off a small (~100-line) diff claimed to be low-risk or zero-blast-radius
  - Verifying a default, path, or fallback change before commit
applies-to: small diffs, refactors, config changes, pre-commit safety proof
done_when:
  - Exactly one falsifiable sentence states why the diff is safe
  - One executed command that would fail if that sentence were false is quoted with its passing output, or the claim is marked unproven
  - A grep of callers or an unrelated test suite is never accepted as proof of behavior
---

# Safety Fact

**TL;DR:** Every "small, safe change" hangs on one falsifiable fact — state that single sentence and run one command that would fail if it were false, or mark the safety claim `unproven`.

## When to use

- Handing off or reviewing a ~10–100 line refactor, config change, path update, or fallback guard.
- Before calling a patch "trivial" or "no behavior change."

## Steps

1. **Write one falsifiable sentence**: not "looks clean," but e.g. *"Every existing `agency.yaml` without `codex` in `discovery.targets` still defaults to `('copilot', 'claude', 'codex')` and passes `DiscoveryTests`."*
2. **Reject weak substitutes**: `rg` caller counts, syntax-only `py_compile`, or an unrelated green test suite do not exercise the invariant.
3. **Run the falsifying check**: execute the targeted unit test or CLI invocation that directly exercises the changed branch and would exit non-zero if the sentence were false.
4. **Record** `result: proven` with the exact command and output line, or `result: unproven` if no check exercises that branch.

## Output format

```yaml
safety_fact:
  fact: "<single falsifiable sentence>"
  result: proven              # or unproven
  command: "<exact command>"
  output: "<passing output line>"
```

## Watch-outs

- **Two vague reasons instead of one testable fact.** Narrow to the load-bearing invariant.
- **Unexercised fallback branches** are where "safe" 20-line diffs break production.

## See also

- `finding-proof` · `change-proof` · `measurement-checklist`
