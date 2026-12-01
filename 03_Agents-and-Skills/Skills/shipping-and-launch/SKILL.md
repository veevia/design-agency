---
name: shipping-and-launch
title: Take a change to production behind a staged, reversible launch
status: stable
description: 'Takes a change to production behind a staged, reversible launch: a pre-launch checklist that composes the review, security, and test gates into one go/no-go, a feature-flag lifecycle (off → canary → staged ramp → 100% → flag removal), and a rollback plan with specific, pre-agreed triggers — not "if things go bad" — wired to live monitoring. For an agentic product, the launch starts the agent in shadow/recommend mode and only widens autonomy once metrics hold. Use when a change is ready to release, a rollout needs staging, a rollback plan is vague, or a go/no-go decision must be made. De-identified.'
metadata:
  phase: Ship
  duration: 1-2 hours
  title: Take a change to production behind a staged, reversible launch
  status: stable
  kind: module
  single_responsibility: Take a change to production behind a staged, reversible launch.
  when_to_load:
  - A change is ready to release and needs a staged, reversible production launch
  - A rollout needs staging, a rollback plan is vague, or a go/no-go decision must be made
  done_when:
  - A go/no-go composes the review, security, and test gates and the change ships behind a flag
  - The rollout is staged with monitoring, and rollback has specific pre-agreed triggers
  subagent:
    dispatch_as: launch-subagent
    reads: a change + its review/security/test gate results + production metrics
    emits: a go/no-go decision + a staged rollout plan + a rollback plan with triggers
    handoff_to: none
---

# Shipping And Launch

**TL;DR:** Take the change to production behind a feature flag with a staged ramp (canary → 25% → 100%), a go/no-go that composes the review + security + test gates, and a rollback plan with specific pre-agreed triggers wired to live monitoring — so a bad launch is caught early and reversed in seconds.

## Overview

Runs the controlled release: a go/no-go that composes the upstream gates, a feature-flag ramp that limits
blast radius, and a rollback plan whose triggers are decided before launch, not during the incident. It
matters because an unstaged release with a vague "watch it and see" plan turns a small regression into a
full outage.

## When to use

- A change is ready to release and needs a staged, reversible production launch.
- A rollout needs staging, a rollback plan is vague, or a go/no-go decision must be made.

## When NOT to use

- The change has not cleared its gates — finish `ci-cd-and-automation` and `security-and-hardening` first.
- It is not instrumented — go to `observability-and-instrumentation` (the launch reads its signals).
- You are retiring a system, not releasing one — that is `deprecation-and-migration`.

## Method (steps)

1. **Run the pre-launch go/no-go (H6) `[GATE]`.** Compose the gates: review passed, security clear (no
   open Critical), tests + skill gate green, observability live. *If any composed gate is red, it is a
   no-go — a launch cannot buy back a skipped gate.*
2. **Ship behind a flag, default off (H9).** Deploy is not release; the feature flag is the kill switch
   and starts off in production.
3. **Stage the ramp by blast radius (H15).** off → canary (~1%) → 25% → 100%, holding at each step until
   the metrics hold. *When error rate or p99 latency breaches the gate at any stage, hold or roll back —
   do not advance on hope.*
4. **Pre-agree the rollback triggers (H13).** Specific, measurable conditions ("error rate > 2% over 5
   min", "p99 > 800 ms", "override rate > 30%") decided before launch, each mapped to flag-off or revert.
5. **For the agent, start in shadow/recommend (H14).** The agent recommends only; autonomy widens to act
   one stage at a time, and only after override and confidence metrics hold. Watch the dashboards through
   the ramp.

## Heuristics

- **H6 compose-the-gates `[GATE]`** — go/no-go requires review + security + test + observability all green.
- **H9 flag-default-off** — ship dark behind a flag; deploying is not releasing.
- **H15 stage-by-blast-radius** — canary → 25% → 100%, advancing only when metrics hold.
- **H13 specific-rollback-triggers** — pre-agreed, measurable conditions, never "if things go bad".

## Data structure

The configurable launch + rollback plan:

```yaml
go_no_go:                       # composed gates — all must be green
  review: pass/block
  security: no-open-critical
  tests_and_skill_gate: green
  observability: live
rollout:
  flag: {name: <feature>, default: off}
  stages: [canary 1%, 25%, 100%, remove-flag]   # hold until metrics hold
  agent_autonomy: shadow → recommend → act       # widen one stage at a time
rollback:
  triggers: [{symptom: error-rate, threshold: ">2% / 5min", action: flag-off},
             {symptom: p99, threshold: ">800ms", action: revert}]
  drill: rehearsed   # rollback tested before launch
```

## HITL configuration

- **Human role:** the launch owner / on-call (the decider). **Decides:** makes the go/no-go call and
  authorizes each ramp stage and any rollback. **Agent role:** assembles the checklist, watches metrics,
  and **recommends** advance/hold/rollback; the human commits. **Override / default autonomy:** default =
  staged-with-human-gate (level 1); a human may pause a ramp, but advancing past a red rollback trigger is
  not an allowed override — the trigger fires automatically.

## Worked example

On a CPG / food-&-beverage operator's agentic platform, a new auto-risk-scoring agent launched. Go/no-go
composed the gates (review 🟢, security 🟢 zero open Critical, tests green, dashboards live). It shipped
behind a flag, default off; the agent started in **shadow** mode, then recommend-only. Canary at 1% held;
at **25%** the human-override rate hit **34%**, breaching the pre-agreed 30% trigger → automatic flag-off
in under 30 seconds, no user impact. The team tuned the confidence threshold, re-ran the rollback drill,
and relaunched; the second ramp held to 100% with override at 11%. 🟢 Launched, flag removed after a clean
week.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "Just ship to everyone, the tests passed" | Tests cover known cases, but a staged ramp is what catches the unknown failure before it reaches all users. |
| "We'll figure out rollback if something breaks" | Deciding rollback triggers mid-incident wastes the exact minutes when the blast radius is growing fastest. |
| "The launch can make up for the skipped security review" | A launch cannot buy back a skipped gate; an unguarded Critical ships straight to production behind the same flag. |
| "Let the agent act fully from day one" | Starting at full autonomy removes the shadow and recommend stages where you would have caught the bad decisions safely. |
| "'Watch it and see' is a rollback plan" | A vague intention has no threshold to fire on, so the regression is noticed only after users complain. |

## Red Flags

- A rollback plan that says "if things go bad" instead of naming measurable triggers
- A release that goes straight to 100% of users with no canary or staged ramp
- A go/no-go that proceeds while a composed gate (review/security/test) is still red
- An agent launched at full autonomy with no shadow or recommend stage
- A feature shipped with no kill-switch flag, so the only undo is a redeploy

## Verification

- [ ] The go/no-go shows review + security + test + observability all green (paste the checklist)
- [ ] The change ships behind a flag that defaults off and toggles without redeploy (flip it in the dashboard)
- [ ] The rollout is staged (canary → 25% → 100%) with a metric hold at each step (rollout config + dashboard)
- [ ] Rollback triggers are specific and measurable, e.g. error-rate > 2% / 5 min (read the trigger list)
- [ ] The rollback was rehearsed before launch (run the rollback drill and time the flag-off)

## Output format

```markdown
## Launch — <change>
- Go/no-go: review 🟢 · security 🟢(no Critical) · tests/skill-gate 🟢 · observability 🟢  → GO/NO-GO
- Flag: <name> default off (kill switch)  ·  deploy != release
- Ramp: canary 1% → 25% → 100% → remove-flag  ·  agent: shadow → recommend → act
- Rollback triggers: error-rate >2%/5min → flag-off · p99 >800ms → revert  ·  drill: rehearsed
- Decision: 🟢/🟡/🔴
```

## Micro-decisions

- **Ramp step size** — smaller first steps for higher blast radius or lower confidence. `[observed]`
- **Flag-off vs full revert** — flag-off for a feature regression, revert for a bad build. `[reported]`
- **When to widen agent autonomy** — only after override rate and confidence hold a stage. `[assumed: tuned-in-Learn]`

## Failure modes

- **Big-bang release.** Shipping to 100% at once maximizes blast radius — stage the ramp canary → 25% →
  100% and hold at each step until metrics hold.
- **Vague rollback.** "If things go bad" has nothing to fire on — pre-agree specific, measurable triggers
  mapped to flag-off or revert.
- **Gate-skipping launch.** Releasing over a red gate ships the defect — make go/no-go compose review,
  security, and test, and block on any red.
- **Over-eager agent autonomy.** Full autonomy on day one hides bad decisions — start in shadow/recommend
  and widen one stage at a time once metrics hold.

## Eval signals

A launch with no staged ramp or no flag is **rejected** at go/no-go; a rollback plan with no measurable
trigger **fails** the readiness check; and a breached pre-agreed trigger **kills** the rollout
automatically — at 25% the override rate hit 34% (> the 30% trigger), flag-off fired in under 30 seconds.

## Related skills

- ci-cd-and-automation — supplies the green pipeline and the feature flag this launch ramps
- security-and-hardening — its no-open-Critical verdict is a composed go/no-go gate
- observability-and-instrumentation — supplies the metrics and alerts the rollback triggers read
- **Framework:** traffic-light — go/no-go is a Traffic Light; a red composed gate is a 🔴 no-go with a clear trigger
- **Template:** `../../references/templates/3-1-Build_test-plan.template.md` — the gates the launch composes into go/no-go
- **Library:** `optional companion skill: house-principles` — "rollback triggers are specific, not 'if things go bad'"
