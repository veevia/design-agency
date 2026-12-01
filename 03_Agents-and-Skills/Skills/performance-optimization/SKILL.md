---
name: performance-optimization
title: Optimize measured performance against Core Web Vitals
status: stable
description: Profile and fix a measured web-performance bottleneck, then prove the gain with before/after numbers. Use when a page feels slow, LCP exceeds 2.5s, INP exceeds 200ms, CLS exceeds 0.1, a gzipped bundle exceeds 200KB, a long task blocks the main thread, an N+1 fetch appears, an LCP image is unsized, or a merge must prove Core Web Vitals did not regress. Capture the baseline trace, fix the top bottleneck, remeasure the same path, and issue a budget verdict. This is measure-first page, flow, Vitals, trace, and bundle optimization rather than generic review or speculative cleanup. De-identified.
metadata:
  phase: Validate
  duration: 30-90 min
  title: Optimize measured performance against Core Web Vitals
  status: stable
  kind: module
  single_responsibility: Optimize measured performance against Core Web Vitals.
  when_to_load:
  - A page or flow feels slow, or a Core Web Vitals / bundle budget has regressed
  - A change is up for merge and must prove it did not degrade a measured performance target
  done_when:
  - A baseline profile is captured and the optimization is justified by a measurement, not a guess
  - LCP / INP / CLS and the bundle budget all meet target after the change
  subagent:
    dispatch_as: performance-optimization-subagent
    reads: a baseline profile/trace + bundle stats + the Core Web Vitals targets
    emits: a measured optimization with before/after Vitals + a budget pass/fail verdict
    handoff_to: code-review-and-quality
---

# Performance Optimization

**TL;DR:** Measure first, then optimize against Core Web Vitals (LCP ≤2.5s, INP ≤200ms, CLS ≤0.1) and a <200KB gzipped bundle — fix the profiled bottleneck, never the guessed one, and prove the gain with a before/after number.

## Overview

Optimizes the measured performance of a change against Core Web Vitals and a bundle budget, gated on a
profile rather than a hunch. It matters because speculative optimization is how engineers waste a day
shaving a function that wasn't the bottleneck — the profiler names the real one, and the Vitals number is
the only proof the work helped.

## When to use

- A page or flow feels slow, or a Vitals / bundle budget has regressed.
- A change is up for merge and must prove it did not degrade a measured target.

## When NOT to use

- Nothing has been measured yet and there is no complaint — do not pre-optimize.
- The issue is correctness, not speed — that is `code-review-and-quality`.
- The issue is a security hole — that is `security-and-hardening`.

## Method (steps)

1. **Measure first, capture a baseline (H1) `[GATE]`.** Profile the real flow and record LCP, INP, CLS,
   and gzipped bundle size before changing anything. *If there is no baseline measurement, you may not
   optimize — a fix with no before/after number cannot be proven to help.*
2. **Find the profiled bottleneck (H3).** Read the trace for the top cost — a long task (>50ms), an N+1
   query, an unoptimized LCP image, or a too-large bundle — and target that one. *When two costs are close,
   fix the one on the critical render path first.*
3. **Detect the anti-pattern by name (H5).** N+1 (a query inside a loop → batch it), long task (>50ms
   blocking the main thread → chunk or defer it), unoptimized LCP image (no dimensions / wrong format →
   size and preload it), oversized bundle (→ code-split, tree-shake).
4. **Fix the measured cost, not the guessed one.** Apply the one change the profile justified; resist
   touching code the trace did not implicate.
5. **Re-measure and check every budget.** Re-profile and confirm LCP ≤2.5s, INP ≤200ms, CLS ≤0.1, and
   bundle <200KB gzipped — the gain is real only if the after-number beats the before-number against target.
  A failed budget blocks the merge. Any time-boxed waiver names the **performance reviewer** as owner,
  the exact missed budget, compensating control, expiry, and re-test date; no ownerless waiver is valid.
6. **Evidence-grade every measurement (≥3) `[GATE]`.** Tag each number with its honest epistemic state —
   `[observed]` (you profiled or re-measured it yourself), `[reported]` (a budget target, a Lighthouse CI
   run, or an external tool states it), or `[assumed]` (a modeling premise not yet field-verified, e.g. the
   throttling profile that stands in for a mid-range phone). A performance review carries **at least three**
   tagged measurements, each gain shown as a before→after number; an un-graded "feels faster" is not a
   measurement.

## Heuristics

- **H1 measure-first `[GATE]`** — no optimization without a baseline; a fix with no before/after is unproven.
- **H3 profile-the-bottleneck** — fix the top profiled cost on the critical path, not the convenient one.
- **H5 anti-pattern-by-name** — N+1, long task >50ms, unoptimized LCP image, oversized bundle each have a known fix.
- **H7 budget-as-target** — LCP ≤2.5s, INP ≤200ms, CLS ≤0.1, bundle <200KB gzipped; the number decides.

## HITL configuration

- **Human role:** the performance reviewer (the approver). **Decides:** accepts the optimization and owns
  any budget-waiver exception. **Agent role:** profiles, **recommends** the one measured fix, and reports
  before/after Vitals; the human commits. **Override / default autonomy:** default = profile-and-recommend
  (level 1); a human may grant a documented, time-boxed budget waiver but cannot approve an optimization
  with no baseline measurement behind it.

## Worked example

On a CPG / food-&-beverage operator's agentic supplier-risk dashboard, the signal inbox felt slow. Baseline:
LCP **4.1s** (bar ≤2.5s, 🔴), bundle **310KB** gzipped (bar <200KB, 🔴), one long task **180ms**. The
profile named two anti-patterns: an N+1 fetch (one request per signal row) and an unoptimized hero image.
Fixes: batch the row query (1 request) and preload a sized WebP LCP image; code-split the chart lib.
After: LCP **2.2s** (🟢), bundle **184KB** (🟢), long task **44ms** (<50ms). Verdict 🟢 — every budget met,
each gain proven by a before/after number.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "I know what's slow, no need to profile" | The function you suspect is rarely the bottleneck; the profiler names the real top cost and saves a day of shaving the wrong code. |
| "It feels faster now" | "Feels faster" is not a measurement; only a before/after LCP/INP/CLS number proves the change helped against target. |
| "The bundle is a bit over budget, ship it" | A <200KB gzipped budget is a target, not a suggestion; over-budget JS is the long task that wrecks INP on a mid-range phone. |
| "An N+1 is fine, the dataset is small" | Small today is the N+1 that pages out at production scale; batch the query before the row count grows. |
| "Lazy-loading the LCP image saves bytes" | Lazy-loading the LCP element delays the very paint Vitals measure; size and preload it instead. |

## Red Flags

- An optimization PR with no baseline profile or before/after numbers
- A query inside a render loop (N+1) shipping unbatched
- A main-thread task over 50ms blocking interaction
- The LCP image has no width/height or is lazy-loaded
- The gzipped bundle is over 200KB and growing with no code-split

## Verification

- [ ] A baseline profile was captured before the change (the trace is attached)
- [ ] LCP ≤2.5s, INP ≤200ms, CLS ≤0.1 after the change (paste the lighthouse / Vitals output)
- [ ] The gzipped bundle is <200KB (paste the bundle-analyzer number)
- [ ] No N+1 remains and no main-thread task exceeds 50ms (the profile shows the longest task)
- [ ] Each gain is a before/after number against its target, not a "feels faster" claim
- [ ] Every measurement is evidence-graded — ≥3 `[observed]` / `[reported]` / `[assumed]` tags, each gain
      shown as a before→after number
- [ ] A budget failure blocks; any waiver names the performance reviewer, missed budget, expiry, and re-test

## Output format

```markdown
## Performance review — <flow>
- Baseline: LCP <s> · INP <ms> · CLS <n> · bundle <KB> gzipped
- Bottleneck: <profiled top cost> (N+1 / long-task >50ms / LCP image / bundle)
- Fix: <the one measured change>
- After: LCP <s> · INP <ms> · CLS <n> · bundle <KB>  (targets ≤2.5s / ≤200ms / ≤0.1 / <200KB)
- Each gain proven by before→after number  ·  Verdict: 🟢/🟡/🔴
- Waiver (only if needed): performance reviewer <owner> · budget <miss> · expiry <date> · re-test <date>
```

## Micro-decisions

- **Which budget to chase first** — the one on the critical render path (usually LCP). `[observed]`
- **Code-split boundary** — split at the route or the heavy-lib import, not per-component. `[reported]`
- **INP sample** — measure on a mid-tier device profile, not the dev machine. `[assumed: field-proxy]`

## Failure modes

- **Speculative optimization.** Shaving the guessed-slow code — measure first and let the profiler name
  the real bottleneck before touching anything.
- **Unproven gain.** Claiming "feels faster" — re-measure and report the before/after Vitals number
  against target as the only proof.
- **Over-budget bundle.** Shipping >200KB gzipped — code-split and tree-shake until the analyzer number
  drops under the budget.
- **LCP image regression.** Lazy-loading or unsizing the hero image — give it width/height and preload it
  so the paint Vitals measure is fast.

## Eval signals

The gate **fails** the merge if LCP >2.5s, INP >200ms, CLS >0.1, or the gzipped bundle ≥200KB; an
optimization with no baseline measurement is **rejected**, and any main-thread task **>50ms** on the
critical path is a hold until chunked or deferred.

## Related skills

- code-review-and-quality — flags an obvious hot-path regression this skill then measures
- agentic-eval-harness — performance budgets join the guardrails the harness gates on
- design-review — owns the CLS / layout-stability findings this skill quantifies
- **Framework:** extreme-clarity — numbers over adjectives: a before/after Vitals number, never "feels faster"
- **Template:** `../../references/templates/3-1-Build_test-plan.template.md` — where the performance budget targets are set
- **Library:** `optional companion skill: frontend-design` — the build craft the bundle and LCP fixes draw on
