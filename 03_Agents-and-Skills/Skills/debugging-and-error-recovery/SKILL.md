---
name: debugging-and-error-recovery
title: Triage a failure to a guarded fix
status: stable
description: Triages a failure through a disciplined five-step sequence — reproduce, localize, reduce, fix, guard — with a stop-the-line rule the moment the blast radius is unknown, safe fallbacks over guesses, and a regression test that guards every fix so it cannot return. Use when an error, crash, flaky behavior, or wrong agent output appears and must be driven to a root cause and a guarded fix rather than patched by trial and error. De-identified.
metadata:
  phase: Validate
  duration: 0.5-2 days
  title: Triage a failure to a guarded fix
  status: stable
  kind: module
  single_responsibility: Triage a failure to a guarded fix.
  when_to_load:
  - An error, crash, flaky test, or wrong agent output appears and the cause is unknown
  - A fix is needed that provably cannot reintroduce the same failure
  done_when:
  - The failure is reliably reproduced before any fix is attempted
  - The root cause is localized and reduced to the smallest failing case
  - Every fix ships with a regression test that fails on the old code and guards the new
  subagent:
    dispatch_as: debug-recovery-subagent
    reads: a failure report / stack trace / wrong output + the code or agent surface
    emits: a triage record (repro → cause → fix) + a guarding regression test
    handoff_to: test-driven-development
---

# Debugging and Error Recovery

**TL;DR:** Reproduce → localize → reduce → fix → guard — stop the line the moment the blast radius is unknown, prefer a safe fallback over a guess, and let a regression test guard every fix so the failure cannot quietly return.

## Overview

Triages a failure through five disciplined steps and ends by guarding the fix with a regression test. It
matters because debugging by guessing changes code at random until symptoms vanish — which hides the root
cause, and the same failure returns on the next change; a reproduced, localized, reduced, guarded fix
removes the cause and proves it stays removed.

## When to use

- An error, crash, flaky behavior, or wrong agent output appears and the cause is unknown.
- A fix must provably prevent the same failure from returning.

## When NOT to use

- You are building new behavior from scratch — that is `test-driven-development`.
- You are checking a running UI's general health — that is `browser-testing-with-devtools`.
- You are gating an agent's whole output stream — that is `agentic-eval-harness`.

## Method (steps)

1. **Reproduce reliably (H10).** Get the failure to occur on demand with fixed inputs; *if you cannot
   reproduce it, do not fix it* — an unreproduced bug fix is a guess. `[GATE]` no code change until repro.
2. **Localize.** Bisect — by commit, by component, by input — to the smallest region that still fails;
   read the actual error, not the symptom you assumed.
3. **Reduce.** Strip the case to the minimal failing input; a 3-line repro beats a 300-line one for finding
   the cause. *When the reduced case stops failing, the cause is in what you removed.*
4. **Stop the line (H13).** The moment the blast radius is unknown — data corruption, an irreversible
   action, an agent auto-executing — halt and escalate to the human owner before changing anything.
5. **Fix at the cause, with a safe fallback (H14).** Change the root cause, not the symptom; where a clean
   fix is uncertain, ship a safe fallback (degrade, queue, deny) rather than a hopeful patch.
6. **Guard the fix.** Add a regression test that fails on the old code and passes on the new; hand off to
   `test-driven-development` to fold it into the suite.
7. **Evidence-grade the root cause (≥3) `[GATE]`.** Tag each step with its honest epistemic state —
   `[observed]` (you reproduced it, read the trace, or watched the guard fail-then-pass), `[reported]`
   (a log, an on-call note, or a monitor states it), or `[assumed]` (a hypothesis not yet confirmed, e.g.
   a suspected blast radius). A triage record carries **at least three** tagged findings with the
   reproduce rate and the before/after row or assertion counts as numbers; a root cause asserted with no
   reproduction is a guess, not a finding.

## Heuristics

- **H13 recoverable-vs-irrecoverable `[GATE]`** — unknown blast radius = stop the line and escalate.
- **H10 observability** — the failure is reproduced and read from real output, not inferred.
- **H14 failure-mode design** — a safe fallback beats a guess; every fix is guarded by a regression test.
- **H9 poka-yoke** — the guard makes the same mistake impossible to reintroduce silently.

## HITL configuration

- **Human role:** the on-call owner. **Decides:** approves stop-the-line escalations and accepts the fix +
  guard before commit. **Agent role:** reproduces, localizes, and **recommends** a fix; the human commits.
  **Override / default autonomy:** default = triage-and-recommend (level 1); the agent must escalate, not
  self-approve, when the blast radius is unknown, and may not ship a fix without a regression test.

## Worked example

Failure (de-identified CPG / food-&-beverage operator): the agentic platform intermittently scored a
supplier signal twice, inflating the queue. Reproduce: fixed seed + 2 concurrent requests reproduces it
**100%** of the time. Localize: a missing idempotency key on the scoring call. Reduce: 1 signal, 2 calls →
2 rows. Stop-the-line: the duplicate could trigger an auto-action, so the run was halted and escalated.
Fix at cause: dedupe by signal id; safe fallback: deny the second call. Guard: a regression test asserts
1 row for 2 calls — failed before, passes now. 🟢 cause removed and guarded.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "I can see the cause, I don't need to reproduce it" | A fix you cannot reproduce a failure for is a guess; you will not know if it worked or if the bug just hid. |
| "Just patch the symptom, it's faster" | A symptom patch leaves the root cause live, so the failure returns through a different door on the next change. |
| "It's flaky, let's just retry it" | A blind retry can double-apply an irreversible action; stop the line and find why it fails before adding a retry. |
| "No need for a regression test, I'll remember" | Memory does not survive the next refactor; only a test that failed-then-passed guards the fix mechanically. |
| "The blast radius is probably fine" | "Probably" on data corruption or an auto-execute path is how an incident starts; escalate when the radius is unknown. |

## Red Flags

- A fix committed for a failure that was never reproduced
- Code changed in several places at once until the symptom disappeared
- A retry or timeout bump added with no root cause identified
- An irreversible or data-mutating path patched without escalation
- A fix shipped with no regression test guarding it

## Verification

- [ ] The failure reproduces on demand before any fix — paste the reproducing command/output
- [ ] The regression test failed on the old code — paste the red run, then the green run after the fix
- [ ] The fix targets the root cause, not the symptom (the reduced minimal case is documented)
- [ ] Stop-the-line was honored for any unknown-blast-radius path (the escalation is logged)
- [ ] The guard is in the suite — `npm test` / pytest shows the new regression test passing
- [ ] The root cause is evidence-graded — ≥3 `[observed]` / `[reported]` / `[assumed]` tags, with the
      reproduce rate and the before/after row or assertion counts given as numbers

## Output format

```markdown
## Triage record — <failure>
- Reproduce: <command> → fails <100%>
- Localize: <commit/component/input>
- Reduce: <minimal failing case>
- Stop-the-line: <none / escalated: blast radius = ...>
- Fix: <root cause> · Fallback: <degrade/queue/deny>
- Guard: regression test <name> (red→green log)
- Status: 🟢 cause removed / 🟡 fallback only / 🔴 unreproduced
```

## Micro-decisions

- **When to stop the line** — escalate the instant the blast radius is unknown, not after. `[observed]`
- **Fix vs fallback** — ship a safe fallback when a clean root-cause fix is still uncertain. `[reported]`
- **Bisect axis** — choose commit, component, or input bisection by where signal is densest. `[assumed: from the trace]`

## Failure modes

- **Fixing without reproducing.** A change against an unreproduced failure is a guess — reproduce it
  reliably first, then fix.
- **Symptom patching.** Silencing the error leaves the cause live — localize and reduce to the root cause
  before changing code.
- **Blind retry on an unsafe path.** Retrying an irreversible action doubles the damage — stop the line and
  escalate when the blast radius is unknown.
- **Unguarded fix.** A fix with no regression test will be undone by the next refactor — add a test that
  fails on the old code and guards the new.

## Eval signals

The reproduction rate is reported and a fix is **rejected** if the failure reproduced < 100% of the time
before the change; the change **fails** the gate if no regression test accompanies it, and a stop-the-line
violation on an irreversible path is a hard **kill**.

## Related skills

- test-driven-development — folds the regression test this skill writes into the suite
- browser-testing-with-devtools — supplies the runtime artifacts that localize a UI failure
- agentic-eval-harness — guards against the wrong-output class of failure at the stream level
- **Framework:** traffic-light — stop-the-line maps an unknown blast radius to a 🔴 that halts the work
- **Template:** `../../references/templates/4-1-Learn_evidence-brief.template.md` — the triage record's evidence trail
- **Library:** `optional companion skill: webapp-testing` — runtime reproduction and capture craft
