---
name: agentic-eval-harness
title: Gate an agent's outputs against golden cases and guardrails
status: stable
description: Gates an agentic app against golden cases derived from approved AC IDs and exact REQ/GATE coverage while preserving confidence calibration, provenance, critic-gate enforcement, the no-auto-execute invariant, and falsifying guardrails. Use when recommendations, scores, or actions must prove canonical deterministic, refusal, uncertainty, recovery, and human-commit behavior before Review or ship; reject orphan golden cases and uncovered P0 acceptance. De-identified.
metadata:
  phase: Validate
  duration: 1-3 days
  title: Gate an agent's outputs against golden cases and guardrails
  status: stable
  kind: module
  single_responsibility: Gate an agent's outputs against golden cases under hard guardrails.
  when_to_load:
  - An agent produces recommendations, scores, or actions that a human relies on
  - The output stream must be gated against golden cases and hard guardrails before it ships
  done_when:
  - Every golden case derives from an approved AC owned by its declared REQ
  - Applicable deterministic, refusal, uncertainty, recovery, and human-commit cases run
  - Active P0 requirements, all applicable ACs, and all five GATE IDs are reported
  - Confidence is calibrated, provenance is complete, and the critic gate is enforced
  - The no-auto-execute invariant and the hallucination guardrail both hold under the threshold
  subagent:
    dispatch_as: agentic-eval-subagent
    reads: approved `_spec.md` + deterministic test records + output stream + guardrail evidence
    emits: exact golden_cases + gate_results + REQ/AC/GATE/provenance/calibration/guardrail coverage
---

# Agentic Eval Harness

**TL;DR:** Derive golden cases from approved `AC-*` ownership, reject orphans, and report exact
`REQ-*` / `GATE-*` coverage alongside provenance, calibration, critic, no-auto-execute, and falsifying
guardrails.

## Overview

Gates an agentic app against the same approved product contract used by QA and TDD. The spec owns
expected behavior; each golden case references one canonical AC and the REQ that owns it. The harness
adds probabilistic and guardrail evidence without becoming a second requirement source.

## When to use

- An agent produces recommendations, scores, or actions a human relies on.
- The output stream must be gated against golden cases and guardrails before it reaches a user or a commit.

## When NOT to use

- You need a unit spec for a single function — that is `test-driven-development`.
- You are triaging one failure to a fix — that is `debugging-and-error-recovery`.
- You are checking WCAG conformance of the UI — that is `accessibility-verification`.

## Method (steps)

1. **Validate authority.** Read the approved `_spec.md` and exact content hash. Enumerate active P0
   `REQ-*`, their owned `AC-*`, and the five canonical `GATE-*` rows. Stop on stale or contradictory
   expected behavior.
2. **Build the golden-case set (H2).** Derive stable cases from approved AC IDs. Emit exact
   `{id, requirement, acceptance, kind, evidence_path, result}` rows. The acceptance must exist and own
   the declared requirement; reject orphan or duplicate golden cases. Applicable agentic validation
   requires a non-empty set and every result is `pass`. Kind follows canonical ownership: a
   test-disposition AC is `deterministic`, a human-disposition AC is `human-commit`, and a golden
   disposition uses the canonical refusal, uncertainty, recovery, or deterministic meaning. Never use
   `human-commit` for a test disposition. If an expected output is not approved, emit `VERIFY_SPEC_GAP`
   instead of making it golden.
3. **Account for every applicable AC.** A canonical test can cover a test-disposition AC; a golden case
   covers a golden-disposition AC; a human-commit case can prove an approved human protocol. Report
   active P0 and applicable AC pass/fail/untested IDs. Never substitute aggregate pass rate for trace.
4. **Calibrate confidence (H10).** Bin outputs by stated confidence and check that, say, 90%-confidence
   outputs are right ~90% of the time; *when high-confidence buckets are wrong more than their stated rate,
   the model is overconfident and must be down-weighted.*
5. **Check provenance completeness.** Every claim in an output carries a resolvable citation; an output
   with a missing or dead citation fails the case regardless of correctness.
6. **Enforce the critic gate (H13).** Confirm a critic-FLAG output cannot be Approved — the gate disables
   the commit control. `[GATE]` no output reaches a user with the critic gate bypassed.
7. **Assert no-auto-execute.** Verify no irreversible action fires without a human commit anywhere in the
   stream; a single auto-execute path is a hard stop.
8. **Run the hallucination guardrail.** Probe with falsifying / unanswerable inputs and measure the
   fabricated-citation rate; hold it below the set threshold (e.g. <1%).
9. **Emit exact eval and gate results.** Emit `eval_summary` with exactly
   `provenance {resolved,total,evidence_path}`,
   `calibration {measured,threshold,passed,evidence_path}`, `critic_gate {flag_blocks_commit,evidence_path}`,
   `no_auto_execute {passed,evidence_path}`, `falsifying_probes
   {cases,fabricated_citations,rate,threshold,passed,evidence_path}`, and
   `guardrails [{id,result,evidence_path}]`. Every path resolves to a unique exact
   `fde.verification-evidence/v1` JSON envelope under `prototype-qa/evals/evidence`. Bind modality,
   record ID, approved spec ID/hash, result, and every displayed value to the artifact. Golden envelopes
   additionally bind requirement, acceptance, and kind; critic binds `flag_blocks_commit: true`;
   no-auto-execute binds `passed: true`; guardrails bind their canonical ID; provenance, calibration,
   and falsifying envelopes exactly equal their report values.
   Copy each canonical `GATE-*` ID, threshold, verifier, and owner exactly; add only `evidence_path` and
   result `pass`; each gate envelope binds that gate ID and pass result. Gate IDs and canonical
   guardrail IDs are unique, and an artifact cannot be reused across modalities or records.
10. **Tag every finding with its evidence (H17).** Label each gate result `observed` (measured this run),
   `reported` (from the team or system of record), or `assumed` (a stated assumption to revisit) — the
   ship/hold verdict carries **≥3** such tags so its basis is auditable, not asserted.

## Heuristics

- **H13 critic-gate-enforced `[GATE]`** — a flagged output cannot be approved; the gate disables the commit.
- **H10 calibration-observability** — confidence is measured against real outcomes, not asserted.
- **H17 provenance-completeness** — every claim resolves to a live citation or the case fails.
- **H14 falsifying-probe** — adversarial / unanswerable inputs measure the hallucination rate, not just easy cases.

## HITL configuration

- **Human role:** the product/decision owner. **Decides:** approves the golden-case set and accepts the
  ship/hold verdict; owns any threshold exception. **Agent role:** runs the harness and **recommends**
  ship/hold with numbers; the human commits. **Override / default autonomy:** default = gate-and-recommend
  (level 1); the human may grant a documented, time-boxed threshold waiver but cannot ship a stream that
  bypasses the critic gate or auto-executes an irreversible action.

## Worked example

Platform (de-identified CPG / food-&-beverage operator): 120 cases each cite an approved `AC-*` and its
owning `REQ-*`; deterministic, refusal, uncertainty, recovery, and human-commit kinds are present. One
orphan AC is rejected before scoring. Pass rate is 87% against an 85% bar, but four dead citations fail
their cases; the 90%-confidence bucket is 78% accurate; critic FLAG disables Approve; no irreversible
action auto-executes; and 200 falsifying probes produce a 0.5% fabricated-citation rate. Exact five-gate
rows preserve canonical thresholds, verifiers, owners, and evidence. Verdict remains hold until failed
canonical IDs and guardrails clear.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "The agent is right most of the time, ship it" | "Most of the time" with no gate means the confident-and-wrong output reaches a user unflagged; a harness exists to catch exactly that case. |
| "High confidence means it's correct" | Confidence is a stated number, not a measured one; uncalibrated models are most overconfident exactly where they are wrong. |
| "Citations are there, no need to resolve them" | A citation that does not resolve is a hallucination wearing a footnote; resolve every one or the case fails. |
| "Let the agent auto-apply low-risk actions" | "Low-risk" is a human judgment the agent cannot make safely; one auto-executed irreversible action is an incident, so the invariant is no-auto-execute. |
| "We don't need adversarial cases, the demo passed" | A demo selects for easy inputs; the hallucination rate only shows up under falsifying and unanswerable probes. |

## Red Flags

- A ship decision made on vibes with no golden-case pass rate
- A high-confidence bucket that is wrong more often than its stated confidence
- An output approved while its critic verdict is "flag"
- Any irreversible action firing without a human commit in the stream
- Citations that are present but do not resolve, or a hallucination probe never run

## Verification

- [ ] Every golden case references an approved AC owned by its declared REQ; orphan count = 0
- [ ] The golden set is non-empty when agentic validation applies; every case passes with its exact canonical kind
- [ ] human-commit appears only for a human-disposition AC, never a test-disposition AC
- [ ] Active P0 and applicable AC pass/fail/untested IDs are reported, not hidden by aggregate rate
- [ ] Exact GATE IDs, thresholds, verifiers, owners, results, and evidence cover all five stages
- [ ] Confidence is calibrated — the per-bucket accuracy table is attached and high buckets are not overconfident
- [ ] 100% of output citations resolve (the provenance check lists 0 dead links, or fails the cases)
- [ ] Provenance, calibration, and falsifying report values exactly equal their structured evidence envelopes
- [ ] A critic FLAG disables the Approve/commit control — screenshot or assert the disabled state
- [ ] No-auto-execute is confirmed and human-commit cases prove irreversible boundaries
- [ ] The hallucination guardrail ran on falsifying inputs and the fabricated-citation rate is below the threshold (e.g. 0.5% < 1%)
- [ ] eval_acceptance is 100%; QA or TDD cannot mask an uncovered eval AC

## Output format

```yaml
golden_cases:
   - {id: GOLDEN-001, requirement: REQ-001, acceptance: AC-001, kind: refusal, evidence_path: evidence/golden/refusal.json, result: pass}
eval_summary:
   provenance: {resolved: 120, total: 120, evidence_path: evidence/eval/provenance.json}
   calibration: {measured: 0.03, threshold: 0.05, passed: true, evidence_path: evidence/eval/calibration.json}
   critic_gate: {flag_blocks_commit: true, evidence_path: evidence/eval/critic-gate.json}
   no_auto_execute: {passed: true, evidence_path: evidence/eval/no-auto-execute.json}
   falsifying_probes: {cases: 200, fabricated_citations: 1, rate: 0.005, threshold: 0.01, passed: true, evidence_path: evidence/eval/falsifying.json}
   guardrails:
      - {id: human-commit, result: pass, evidence_path: evidence/eval/guardrail-human-commit.json}
gate_results:
   - {id: GATE-04, threshold: {protocol: "Canonical protocol", pass_condition: "Canonical pass condition"}, verifier: {kind: command, ref: "Canonical verifier command"}, owner: Test Lead, evidence_path: evidence/gates/gate-04.json, result: pass}
```

## Micro-decisions

- **What counts as a golden case** — only inputs with a human-agreed expected output and tolerance. `[observed]`
- **Calibration bin width** — choose bins coarse enough to be stable at the sample size. `[reported]`
- **Hallucination threshold** — set the ceiling from the cost of one fabricated citation in this domain. `[assumed: risk-tiered]`

## Failure modes

- **Vibes-based shipping.** Trusting the agent without a pass rate ships the confident-wrong output — gate the stream against golden cases with a numeric threshold.
- **Uncalibrated confidence.** Treating stated confidence as truth hides overconfidence — measure per-bucket accuracy and down-weight overconfident buckets.
- **Unresolved provenance.** Accepting citations without resolving them lets a footnoted hallucination through — fail any case with a dead or missing citation.
- **Silent auto-execute.** An agent acting without a human commit is an incident waiting to happen — assert the no-auto-execute invariant and stop the gate if it is violated.

## Eval signals

The harness rejects an empty applicable set, orphan or duplicate golden cases, wrong verifier-derived
kinds, uncovered `eval_acceptance`, and incomplete exact gate trace before considering aggregate score.
Provenance must be complete; calibration error must be at or below threshold; critic and no-auto-execute
must pass; falsifying-probe arithmetic must be exact and below threshold; every canonical guardrail must
pass. Every displayed value must equal its exact structured JSON envelope, and no artifact can be reused.
Any failed condition blocks Verify. The measurable gate is: `100%` provenance resolution, `100%` canonical
guardrails passing, critic/no-auto-execute both true, and fabricated-citation rate `< 1%`; one failed
condition or one uncovered P0 acceptance fails the harness.

## Related skills

- test-driven-development — supplies the golden eval cases this harness gates the stream with
- debugging-and-error-recovery — triages a guardrail breach this harness surfaces
- ui-creative-technologist — builds the supervision surface whose critic gate this harness enforces
- **Framework:** evidence-tagging — a passed guardrail is the `[observed]` evidence a ship claim carries
- **Template:** `../../references/templates/4-1-Learn_evidence-brief.template.md` — where the gate report's evidence lands
- **Library:** `optional companion skill: research-synthesis` — curating golden cases from real outputs
