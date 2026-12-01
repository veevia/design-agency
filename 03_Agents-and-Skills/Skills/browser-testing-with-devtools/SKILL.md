---
name: browser-testing-with-devtools
title: Verify a running UI against live runtime data
status: stable
description: Verifies a running prototype or app in a real browser via DevTools — the live DOM, console, network, and screenshots — instead of trusting the source code, and proves the human-in-the-loop critic gate actually disables Approve at runtime. Use when a prototype is running and its real behavior, error states, network calls, or HITL gate must be confirmed against live data, or when "it works on my machine" needs evidence. De-identified.
metadata:
  phase: Validate
  duration: 0.5-1 day
  title: Verify a running UI against live runtime data
  status: stable
  kind: module
  single_responsibility: Verify a running UI against live runtime data.
  when_to_load:
  - A prototype or app is running and its real runtime behavior must be confirmed
  - The HITL critic gate must be proven to disable Approve at runtime, not just in code
  done_when:
  - The success path is walked in a live browser with the console and network captured
  - A critic FLAG is shown to disable the Approve control with a screenshot as evidence
  - Every defect carries a runtime artifact (console line, failed request, screenshot)
  subagent:
    dispatch_as: browser-runtime-subagent
    reads: a running prototype/app URL + the concept success path + the HITL gate contract
    emits: a runtime evidence report (console + network + screenshots + verdict)
    handoff_to: accessibility-verification
---

# Browser Testing with DevTools

**TL;DR:** Drive the running UI in a real browser and read the live DOM, console, network, and screenshots — so the verdict rests on what the app actually does at runtime, including proving the critic gate disables Approve, not on what the source claims.

## Overview

Verifies a running prototype or app against live runtime data through the browser's DevTools — DOM state,
console errors, network calls, and captured screenshots — rather than reading the source. It matters
because source code describes intent; only the running app reveals the silent console error, the 500 on
submit, or an Approve button that stays clickable when the critic flagged the result.

## When to use

- A prototype or app is running and you need its real behavior, not its intended behavior.
- You must prove the HITL critic gate disables Approve at runtime with captured evidence.
- A defect is reported as "works on my machine" and needs a reproducible runtime artifact.

## When NOT to use

- The code isn't running yet — generate it first with `ui-creative-technologist`.
- You need a unit spec that fails first — that is `test-driven-development`.
- You are checking WCAG conformance specifically — that is `accessibility-verification`.

## Method (steps)

1. **Load the running app and open DevTools (H10).** Navigate to the live URL; open console + network
   before the first interaction so nothing is missed. `[GATE]` no verdict without a live session captured.
2. **Walk the success path against live data.** Complete the concept's core flow; *if a step throws a
   console error or a failed request, stop and capture it* before continuing — a silent error is still a
   defect.
3. **Prove the critic gate (H13).** Drive the app to a critic-FLAG state and confirm the Approve control is
   actually disabled in the live DOM; screenshot the disabled state. *When Approve is still clickable on a
   flag, that is a 🔴 stop-ship, not a cosmetic note.*
4. **Inspect the network tab.** Confirm each agent call returns expected status/payload; flag any 4xx/5xx,
   any unexpected auto-execute call, or a request firing without a human commit.
5. **Capture evidence for every finding (H14).** Each defect ships with a console line, a network entry, or
   a screenshot — never "it felt off".
6. **Verdict + handoff.** Pass only a runtime-clean path; hand off to `accessibility-verification`.
7. **Evidence-grade every runtime finding (≥3) `[GATE]`.** Tag each observation with its honest epistemic
   state — `[observed]` (you saw it live in the console, the network tab, or the DOM and captured it),
   `[reported]` (a server response body, a HAR, or a monitor states it), or `[assumed]` (a premise not yet
   driven, e.g. an untested viewport). A runtime report carries **at least three** tagged findings, each
   with its captured evidence id and the status codes / counts as numbers; "it felt off" with no capture
   is not a finding.

## Heuristics

- **H10 observability `[GATE]`** — the verdict is grounded in console + network + screenshots, not the source.
- **H13 recoverable-vs-irrecoverable** — confirm no irreversible action fires without a human commit.
- **H14 failure-mode design** — error/empty/loading states are exercised at runtime, not just the happy path.
- **H5 human-centered** — the success path tested is the user's real task, on the target viewport.

## HITL configuration

- **Human role:** the design/QA lead. **Decides:** accepts the runtime verdict and whether the gate
  behavior is acceptable to test or merge. **Agent role:** drives the browser and **recommends** pass/fail
  with evidence; the human accepts. **Override / default autonomy:** default = drive-and-capture (level 1);
  the human may waive a cosmetic console warning but cannot pass a path where Approve fires on a critic flag.

## Worked example

Prototype (de-identified CPG / food-&-beverage operator): the supplier-risk supervision app. Live session:
the success path completed, but the network tab showed the agent-scoring call returning **503** on 1 of 5
signals (captured), and on a critic-FLAG signal the **Approve button stayed enabled** in the live DOM
(screenshot). Console logged an unhandled promise rejection. Verdict: 🔴 fail — gate not enforced at
runtime + a failing request. After fix, re-driven: Approve disabled on flag, 0 console errors. 🟢 handed to
accessibility-verification.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "The code disables Approve, so the gate works" | Source intent is not runtime behavior; a state bug can leave the live button clickable, and only the running DOM shows it. |
| "There were no errors I could see" | Silent console errors and failed background requests are invisible in the UI; open DevTools and read them. |
| "It works on my machine" | Without a captured console/network artifact, that claim is unfalsifiable; reproduce it in a live session and capture the evidence. |
| "Screenshots are just decoration" | A screenshot of the disabled Approve state is the falsifiable proof the gate held; a sentence is not. |
| "The network tab is for performance, not correctness" | A 500 on submit or an unexpected auto-execute call is a correctness defect that only the network tab reveals. |

## Red Flags

- A pass verdict with no console or network capture attached
- Approve stays clickable in the live DOM when the critic verdict is "flag"
- A failed (4xx/5xx) request in the network tab that the UI swallowed silently
- An agent action firing a network call with no preceding human commit
- The path was "tested" only by reading the source, never by running it

## Verification

- [ ] The success path was walked in a live browser with the console captured (attach the console log)
- [ ] The network tab shows every agent call's status; no unexpected 4xx/5xx (attach the network HAR/list)
- [ ] A critic FLAG disables the Approve control — screenshot the disabled live DOM state
- [ ] No auto-execute: no irreversible network call fires without a human commit (show the request order)
- [ ] Zero unhandled console errors on the test path (the console shows 0 errors at the end of the run)
- [ ] Every runtime finding is evidence-graded — ≥3 `[observed]` / `[reported]` / `[assumed]` tags, each
      with its captured console/network/screenshot evidence id and status codes as numbers

## Output format

```markdown
## Runtime report — <app/prototype>
- Session: <url> · viewport <WxH> · DevTools open from first interaction
- Success path: <complete / blocked at step N>
- Console: <N errors> (lines attached) · Network: <statuses; any 4xx/5xx>
- Critic gate: Approve <disabled/ENABLED> on flag (screenshot)
- No auto-execute: <confirmed / VIOLATED>
- Verdict: 🟢 pass / 🟡 cosmetic / 🔴 fail (evidence: <ids>)
```

## Micro-decisions

- **What to screenshot** — capture the disabled-gate state, since that is the claim under dispute. `[observed]`
- **Which console level to treat as blocking** — errors block, warnings are logged. `[reported]`
- **Target viewport** — test the device the persona actually uses, not the builder's. `[assumed: from persona]`

## Failure modes

- **Source-reading instead of running.** A verdict from the code misses runtime state bugs — drive the live
  app and read the actual DOM/console/network.
- **Swallowed network failures.** A 500 hidden behind a spinner ships a broken path — open the network tab
  and fail on any unexpected 4xx/5xx.
- **Unproven gate.** Trusting the gate without driving it leaves it unverified — force a critic flag and
  screenshot the disabled Approve control.
- **Evidence-free defects.** "It felt off" cannot be fixed — attach a console line, a request, or a
  screenshot to every finding.

## Eval signals

The run reports the console error count and it **fails if > 0** errors on the test path; the gate check is a
hard **kill** if Approve is enabled on a critic flag, and any unexpected 5xx in the network tab **rejects**
the pass verdict regardless of how the UI looked.

## Related skills

- ui-creative-technologist — generated the running prototype this skill drives
- prototype-qa — the static QA pass this runtime check deepens with live data
- accessibility-verification — the next gate once the runtime path is clean
- **Framework:** evidence-tagging — every runtime finding carries an `[observed]` console/network artifact
- **Template:** `../../references/templates/3-1-Build_test-plan.template.md` — the success path the session walks
- **Library:** `optional companion skill: webapp-testing` — Playwright/DevTools driving craft
