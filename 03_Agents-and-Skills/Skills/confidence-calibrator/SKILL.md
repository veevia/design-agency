---
name: confidence-calibrator
title: Calibrate an agent's confidence to an autonomy threshold
status: stable
description: Defines an agent's confidence as a 0-1 composite of stated factors (coverage · linkage · freshness) with an autonomy threshold below which the agent defers to a human, plus assert/flag/refuse bands and a measured ECE calibration target — so "high confidence" is empirically right that often, not a vibe. The number the HITL boundary gates autonomy on; measured by agentic-eval-harness. De-identified. Use when an agent or copilot shows or acts on a confidence score that is asserted rather than calibrated; when there is no threshold separating auto-run from defer-to-human; when a "92%" must become a measured number; when you must set a refuse floor so the agent says "I don't know" instead of fabricating; or when someone asks which factors and weights should compose the score and where the cutoff sits — even without naming calibration.
metadata:
  phase: Execute
  duration: 0.25-0.5 day
  title: Calibrate an agent's confidence to an autonomy threshold
  status: stable
  kind: module
  single_responsibility: Calibrate an agent's confidence bands to a stated autonomy threshold gated against a measured ECE target.
  when_to_load:
  - An agent shows or acts on a confidence score and it is asserted, not calibrated
  - There is no autonomy threshold separating auto-run from defer-to-human
  done_when:
  - Confidence factors + weights (sum to 1), the composite formula, and the autonomy threshold are stated
  - Bands (assert >=0.90 / flag 0.75-0.90 / refuse <0.75) and an ECE target (<=0.10) are named and harness-checkable
  subagent:
    dispatch_as: confidence-calibrator-subagent
    reads: boundary[] + the agent's data sources and decisions
    emits: confidence{ factors · composite · autonomy_threshold · calibration_target · bands }
    handoff_to: provenance-ledger-designer
---

# Confidence Calibrator

**TL;DR:** Turn an agent's confidence from a vibe into a **calibrated** number: define it as a 0–1 composite
of stated factors with explicit weights, set an **autonomy threshold** below which the agent defers to a
human, name the **bands** (assert ≥0.90 / flag 0.75–0.90 / refuse <0.75), and pin a measured **ECE target**
(≤0.10) so "high confidence" is empirically right that often — the number the boundary gates autonomy on.

## Overview

This module owns ONE job: the `confidence{}` spec — what confidence *is* (its factors and weights), what
threshold separates autonomy from deferral, and what calibration target makes the number honest. A
displayed percentage with no calibration target is theater: if "92%" isn't right ~92% of the time, it
actively misleads. Calibration is a measured property (Expected Calibration Error), not an asserted one;
this module states the target, and `agentic-eval-harness` measures it against ground truth.

## When to use

- An agent shows a confidence score or acts on one, and that score is asserted rather than calibrated.
- There is no threshold that separates "agent may proceed" from "defer to a human".
- The bands (assert / flag / refuse) and the ECE target have never been written down.

## When NOT to use

- No confidence is shown or acted on — there is nothing to calibrate.
- You are drawing the reversibility boundary — that is `hitl-boundary-designer` (this module reads it).
- You are measuring calibration empirically — that is `agentic-eval-harness` (this module sets the target).

## Method (steps)

1. **Name the factors and weights (H11).** Define confidence as a composite of stated, measurable factors
   (coverage · source-linkage · freshness) with weights that **sum to 1**. An opaque score can't be
   calibrated; the factors are the spec.
2. **Set the autonomy threshold (H-threshold `[GATE]`).** State the number below which the agent must defer
   to a human. *If a composite score falls below the threshold, auto-run is a violation* — the action goes
   to the human regardless of how the UI wants to present it.
3. **Name the bands and the refuse floor (H-refuse-floor).** assert ≥0.90 / flag 0.75–0.90 / refuse <0.75;
   *when* the silent-error rate at the bottom band exceeds ~1-in-6, the refuse floor is justified — below it
   the agent says "I don't know", it does not guess.
4. **Pin a measured calibration target (H17, H15).** State an ECE target (≤0.10) measured against outcomes,
   and tag it a *target* until the harness measures it — never claim calibration the spec hasn't earned.
5. **Close with an owned threshold decision (traffic-light) `[GATE]`.** End the output with an explicit
   recommendation — the **autonomy threshold** to ship and the **measured ECE target** that gates it —
   stated as a 🟢🟡🔴 traffic-light decision carrying a named **owner**, a **numeric rollback trigger** (the
   ECE or silent-error rate at which autonomy is removed), a dated **revisit**, and the **dissent/trade-off**
   set aside. A threshold no one owns, with no revert condition and no revisit date, is a number, not a
   decision — and a near-miss task is routed with a `Recommend:` handoff, not a fabricated light.

## Heuristics

- **H-threshold autonomy-gate `[GATE]`** — auto-run below the autonomy threshold is a violation; the
  threshold is the line the boundary gates on.
- **H11 eval-as-spec** — confidence is calibrated against ground truth (ECE), not asserted; the target is a
  number the harness checks.
- **H-refuse-floor** — the refuse band is justified by a silent-error rate (> ~1-in-6), not by taste; below
  it the agent defers, it does not guess.
- **H15 data-reality** — the factors are real signals the sources can actually support (coverage, linkage,
  freshness), not an idealized score.
- **H17 evidence-tagging** — the calibration claim is tagged a *target* until measured; an unmeasured ECE is
  not a calibrated number.

## Data structure

The configurable schema this module emits:

```yaml
confidence:
  factors:
    - { name: coverage,  weight: 0.45 }   # weights sum to 1
    - { name: linkage,   weight: 0.35 }
    - { name: freshness, weight: 0.20 }
  composite: "0.45*coverage + 0.35*linkage + 0.20*freshness"
  autonomy_threshold: 0.80                # below ⇒ defer to a human
  bands: { assert: ">=0.90", flag: "0.75-0.90", refuse: "<0.75" }
  calibration_target: { metric: ECE, max: 0.10 }   # a TARGET measured in build vs ground truth — not asserted
```

## HITL configuration

- **Role:** the model owner / decision-owner. **Decides:** sets and may raise the **autonomy threshold** —
  the gate below which the agent defers; raising it is a logged decision. **Agent role:** computes the
  composite and **defers** below the threshold; it never auto-runs a below-threshold action. **Override /
  default autonomy:** default threshold errs high (defer more); a named human may lower it only with a
  recorded rationale, and the refuse floor cannot be overridden away silently.

## Worked example

Concept (de-identified incident-triage copilot): confidence = `0.45·coverage + 0.35·linkage +
0.20·freshness`, autonomy threshold **0.80**, bands assert ≥0.90 / flag 0.75–0.90 / refuse <0.75, ECE target
≤0.10. A proposed remediation scores 0.62 → below 0.80 → the agent **defers** to the on-call rather than
auto-running it. In build, measured ECE comes back 0.08 (≤ 0.10) so the calibration target is met and the
score is honest. `[observed | one synthetic run]`

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "Show a percentage and we're trustworthy" | An uncalibrated number is theater; if "high confidence" isn't right that often (ECE), it actively misleads. |
| "The weights sum to 1, so confidence is calibrated" | Hand-picked weights are a design target, not calibration; calibration is measured against outcomes, not declared. |
| "The agent is confident, so it can auto-apply" | Confidence above a threshold is necessary but not sufficient — reversibility still governs; below the threshold, defer. |
| "We'll measure ECE later" | A confidence shown before it is calibrated is a claim you can't back; label it a target until the harness measures it. |

## Red Flags

- A confidence score with no autonomy threshold and no calibration target
- Weights that don't sum to 1, or a composite no one can read
- A "calibrated" claim with no measured ECE behind it
- A below-threshold action that auto-runs instead of deferring to a human
- No refuse band — the agent guesses at the bottom instead of saying "I don't know"

## Verification

- [ ] The factor weights sum to 1 and the composite formula is stated (read the spec; add the weights)
- [ ] An autonomy threshold is named and a below-threshold action defers to a human (trigger one; it defers)
- [ ] The three bands (assert / flag / refuse) are stated with numeric cutoffs (`grep` the spec)
- [ ] An ECE target ≤0.10 is named and labelled a target until measured (`grep` for ECE / calibration)
- [ ] A measured ECE run is checkable by the harness (run `compute_calibration`; ECE is reported)
- [ ] The output **closes with a 🟢🟡🔴 decision** that names the autonomy threshold, the measured ECE target, an owner, a numeric rollback trigger, a dated revisit, and the captured dissent (read the last block)
- [ ] The final `Next handoff:` sends the confidence spec to `provenance-ledger-designer`; when calibration must be measured, it also names `agentic-eval-harness`

## Output format

```markdown
## Confidence Spec — <agent/copilot>
- Composite: <formula> (weights sum to 1)
- Autonomy threshold: <0.NN>  (below ⇒ defer to human)
- Bands: assert ≥0.90 · flag 0.75–0.90 · refuse <0.75
- Calibration target: ECE ≤ 0.NN  (measured vs ground truth; a target until measured)
- Next handoff: provenance-ledger-designer (and agentic-eval-harness for the measured ECE run)
```

## Micro-decisions

The small judgment calls that serve the confidence schema:

- **Weights are stated and sum to one** — an opaque score can't be calibrated or trusted. `[observed]`
- **The threshold gates autonomy, the refuse floor gates guessing** — two different lines, both numeric. `[reported]`
- **Calibration is a target until measured** — never claim an ECE the harness hasn't checked. `[assumed: to test]`

## Failure modes

- **Uncalibrated display.** A number that isn't empirically right that often misleads — pin an ECE target
  and measure it against ground truth, don't just show a percentage.
- **Threshold-free autonomy.** Without a stated threshold, "confident enough" is arbitrary — name the number
  and make a below-threshold action defer to a human.
- **No refuse floor.** An agent that guesses at the bottom band ships silent errors — set a refuse band and
  make the agent say "I don't know" below it.

## Eval signals

How you know it worked: (1) the factors + weights sum to 1 and the threshold is a stated number; (2) a
below-threshold action defers rather than auto-runs; (3) measured ECE ≤ 0.10. It **fails** if a confidence
is displayed with no calibration target, or a score < 0.80 auto-runs — calibrate it and gate autonomy on it.

## Related skills

- hitl-boundary-designer — draws the boundary this threshold gates autonomy within
- provenance-ledger-designer — ties each scored claim to a source the confidence rests on
- agentic-eval-harness — measures the ECE this module targets
- agentic-trust-architecture — the router that assembles this `confidence{}` into the trust model
- Framework: `../../../00_README/_frameworks/house-principles.md#4-evidence--opinion-but-evidence-is-rare` — grades the evidence the factors rest on
- Library: `optional companion skill: traffic-light-decisions` — the decision discipline the threshold records
