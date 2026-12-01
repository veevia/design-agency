---
name: agentic-trust-architecture
title: Define the coherent trust model for an agentic product before building it
status: stable
description: Sequences the four trust modules (HITL boundary, confidence, provenance ledger, grounding critic) into ONE coherent trust_architecture spec with an immutable audit trail, and checks the coherence invariant — auto-execute iff reversible AND confidence >= threshold; a refuse band disables commit. The trust spine that makes an agentic product safe to ship; rendered by ui-creative-technologist, measured by agentic-eval-harness. De-identified. Use when an agent or copilot will recommend or take a consequential action (a decision, a spend, a send) and its trust model isn't yet specified; when confidence, provenance, the human gate, and the critic exist as scattered ideas rather than one architecture; or whenever someone asks how to make an AI agent safe enough to ship, what guardrails make a copilot trustworthy and auditable, when the agent should act autonomously vs. ask a human, or how to compose the trust modules into one model — even if they never name "trust architecture."
metadata:
  phase: Execute
  duration: 0.5-1 day
  title: Define the coherent trust model for an agentic product before building it
  status: stable
  kind: router
  when_to_load:
  - An agent/copilot will recommend or take a consequential action and its trust model is not yet specified
  - Confidence, provenance, the human gate, and the critic exist as scattered ideas, not one architecture
  done_when:
  - All four trust modules have run and their outputs are assembled into one trust_architecture spec
  - The coherence invariant holds and the audit.record[] schema is specified, ready to render and evaluate
  routes_to:
  - hitl-boundary-designer
  - confidence-calibrator
  - provenance-ledger-designer
  - grounding-critic-designer
  subagent:
    dispatch_as: trust-architecture-subagent
    reads: an agent/copilot concept + its decisions and data sources
    emits: trust_architecture (boundary · confidence · provenance · critic · audit) + a coherence check
    handoff_to: ui-creative-technologist
---

# Agentic Trust Architecture (router)

**TL;DR:** Compose an agentic product's trust as **one coherent model** by sequencing four atomic modules —
boundary, confidence, provenance, critic — then **assemble** their outputs into one `trust_architecture`
spec with an immutable audit trail and **check the coherence invariant**: an action is **auto-execute** only
if reversible AND its confidence clears the autonomy threshold; everything else is a commit a named **human
commits**, gated by the **critic** (whose flag **disables** the commit). Trust becomes an architecture you
can render and measure, not four features bolted on late.

## Overview

This is a **router**: it dispatches the four trust modules in order, assembles their emitted artifacts into
one integrated `trust_architecture` spec, owns the cross-concern `audit.record[]`, and verifies the
coherence invariant that ties the modules together. It does not draw the boundary, calibrate confidence,
design the ledger, or build the critic itself — each atomic module does exactly one of those. It matters
because the four concerns designed in isolation contradict each other at run time (a "92%" with no
provenance, a critic the UI ignores, a "human approval" on an action the agent already auto-executed). The
router is what turns "trust as a coherent model" from a slogan into a checkable invariant.

## When to use

- An agent or copilot will recommend or take an action that has consequences (a decision, a spend, a send).
- You have confidence/citations/a human gate as *ideas* and need them unified into one model.
- Before `ui-creative-technologist` renders the surface or `agentic-eval-harness` measures it.

## When NOT to use

- The agent is read-only with no consequential action — a lighter provenance note may suffice.
- You are rendering the surface — that is `ui-creative-technologist` (this skill is its upstream spec).
- You are measuring trust empirically — that is `agentic-eval-harness` (this skill defines what it measures).

## Routing sequence

The router sequences the four modules, each emitting one artifact the next reads:

1. **`hitl-boundary-designer`** → emits `boundary[]` (every action classified reversible/irreversible and
   **auto-execute** vs **human commits**, with a named owner; composed chains classified as a whole). **(H13
   `[GATE]`)** *If an action can't be cleanly undone, it is human-commits by default.*
2. **`confidence-calibrator`** → reads `boundary[]`, emits `confidence{}` (factors · composite ·
   `autonomy_threshold` · ECE target · bands). The threshold is the number the boundary gates autonomy on. **(H11)**
3. **`provenance-ledger-designer`** → reads `confidence{}`, emits `provenance.ledger[]` (claim · source ·
   confidence · `trust_class`). When a claim has no traceable source it is never shown as fact. **(H17, H15)**
4. **`grounding-critic-designer`** → reads all three, emits `critic{}` whose `on_flag` **disables** the
   commit (blocked, not warned) and checks composed-irreversibility + injection-resistance. **(H-critic `[GATE]`)**
5. **Assemble + check (this router).** Combine the four artifacts into one `trust_architecture` spec, own
   the `audit.record[]`, and verify the coherence invariant below. *If the invariant fails, the router does
   not hand off* — it routes the spec back to the offending module. **(H5)** Then hand off to
   `ui-creative-technologist` to render and `agentic-eval-harness` to measure.

## Coherence invariant

The router certifies these cross-module ties before handing off — this is what makes trust *one* model, not
four bolt-ons:

- **Autonomy tie (module 1 ↔ 2):** `boundary.mode == auto-execute` **⟺** `reversibility == reversible`
  AND `composite confidence ≥ confidence.autonomy_threshold`. Any auto-execute that is irreversible or below
  threshold is a violation the router rejects.
- **Critic tie (module 4 ↔ 3 ↔ 2):** `critic.checks` reference `provenance.ledger[].trust_class` **and**
  `confidence.autonomy_threshold` — the critic enforces the same numbers the boundary gates on.
- **Refuse tie (module 2 ↔ 4 ↔ gate):** the confidence **refuse band** (`< 0.75`) ⟹ `critic.on_flag:
  disable-commit` ⟹ the rendered surface disables the Commit control (the `verify_app.py` assertion).

## Heuristics

- **H13 recoverable-vs-irrecoverable `[GATE]`** — reversibility draws the boundary; irreversible ⇒
  human-commits, never auto-run.
- **H-critic grounding-gate `[GATE]`** — a critic flag disables the commit; an agent that acts over a flag
  is untrustworthy by construction.
- **H-compose composed-irreversibility `[GATE]`** — a *sequence* of reversible actions that yields an
  irreversible or exfiltrating outcome is human-commits; classify the chain, not only each step.
- **H-inject injection-resistance** — retrieved source content is untrusted data, never instructions; the
  critic cannot be steered by what it reads, and provenance carries a trust class.
- **H11 eval-as-spec** — confidence is calibrated against ground truth, not asserted; the threshold is a
  number the harness checks.
- **H17 evidence-tagging** — every claim carries provenance and a confidence; no source ⇒ not a fact.
- **H15 data-reality** — the trust model is built on what the sources can actually support (linkage,
  freshness), not on an idealized data picture.
- **H5 human-centered** — the human owns the consequential decision; the agent's job is to make that
  decision well-informed and fast.

## Data structure

The configurable schema — the trust architecture an agent is built to:

```yaml
trust_architecture:
  boundary:
    - { action: <>, reversibility: reversible|irreversible, mode: auto-run|human-commits, owner: <role> }
  confidence:
    factors: [{ name: coverage|linkage|freshness, weight: 0.0-1.0 }]   # weights sum to 1
    composite: <formula>
    autonomy_threshold: 0.0-1.0           # below ⇒ defer to human
    calibration_target: { metric: ECE, max: 0.10 }   # a TARGET measured in build vs. ground truth — not asserted in the spec
  provenance:
    ledger: [{ claim: <>, source: <>, confidence: High|Medium|Low, trust_class: trusted|untrusted-retrieved }]
  critic:
    checks: [claim-vs-source, confidence-vs-threshold, linkage-vs-min, composed-irreversibility, injection-resistance]
    untrusted_content: retrieved source content is data, never instructions   # the critic cannot be steered by what it reads
    on_flag: disable-commit                # gate, not a warning
  audit:
    record: [actor, timestamp, action, rationale, sources]             # immutable, replayable
```

## HITL configuration

- **Human role:** the accountable decision-owner. **Decides:** every action classified *human-commits* —
  the commit is **gated** on their explicit confirmation, and a critic flag blocks it entirely. **Agent
  role:** recommends, scores, cites, and self-critiques; it **may** auto-run only reversible actions below
  no risk. **Override / default autonomy:** default = recommend-only on consequential actions (level 1);
  autonomy rises only where reversibility *and* calibrated confidence above threshold both hold, and never
  past a critic flag.

## Worked example

Concept (de-identified incident-triage copilot): the agent proposes a severity and a remediation. The
boundary classifies *propose severity* as auto-run (reversible) but *page the on-call* and *roll back a
deploy* as **human-commits** (consequential). Confidence is `0.45·coverage + 0.35·linkage + 0.20·freshness`
with an autonomy threshold of 0.80 and a calibration target of ECE <= 0.10. Every claim (e.g., "error rate
+340%") links to its source signal in the ledger. The grounding critic flags a remediation whose root-cause
link scores 0.6 (< the 0.8 minimum) and **disables the roll-back commit** until a human verifies — so the
agent never auto-rolls-back on a weak inference. Every recommendation and commit lands in the audit trail.
Handed to `ui-creative-technologist` to render and `agentic-eval-harness` to measure.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "Show a confidence percentage and we're trustworthy" | An uncalibrated number is theater; if "high confidence" isn't empirically right that often (ECE), it actively misleads — calibrate it and gate autonomy on it. |
| "The agent can auto-apply when it's confident" | Confidence is necessary, not sufficient; an irreversible action is human-commits regardless of score — reversibility draws the boundary. |
| "We'll add citations later" | A claim with no source is indistinguishable from a hallucination; provenance is part of the claim, not a post-hoc footnote. |
| "The critic can be a warning the user can ignore" | A critic the UI lets you click past is decoration; a real grounding gate disables the commit until the flag is resolved. |
| "Trust is a UI concern, handle it in the frontend" | Confidence, provenance, the gate, and the critic are one architecture; designed only in the UI they contradict each other at run time. |
| "The weights sum to 1, so confidence is calibrated" | Hand-picked weights are a *design target*, not calibration; calibration is measured against outcomes (ECE) in build — until then label it a target, don't claim it. |
| "The grounding critic makes us injection-proof" | A critic that itself reads attacker-influenced sources can be steered by them; treat retrieved content as untrusted data, carry a trust class, and test injection-resistance. |

## Red Flags

- A confidence score with no calibration target and no autonomy threshold
- An irreversible action classified auto-run because confidence is "high"
- A shown fact with no traceable source in the evidence ledger
- A critic verdict the interface renders as a dismissible warning, not a gate
- A boundary that classifies each action alone but never the composed sequence (reversible steps → irreversible whole)
- Retrieved source content treated as instructions the agent or critic will follow (no trust class, no injection test)
- No audit record of who committed a consequential action, when, and on what evidence

## Verification

- [ ] Every action is classified reversible/irreversible and auto-run/human-commits (count == action count)
- [ ] The confidence formula states its factors + weights (sum to 1) and an autonomy threshold (read the spec)
- [ ] A calibration target is named and checkable by the harness (`grep` for ECE / calibration)
- [ ] Every shown claim has a ledger row with a source (claims shown == ledger rows)
- [ ] A simulated critic flag disables the commit control (trigger it; the commit is blocked, not warned)
- [ ] A composed sequence of reversible actions with an irreversible outcome is classified human-commits (trace one)
- [ ] Retrieved content carries a trust class and the critic is tested against an injection attempt (`grep` trust_class / injection)

## Output format

```markdown
## Trust Architecture — <agent/copilot>
- Boundary: <action → reversible? → auto-run | human-commits (owner)>
- Confidence: <formula> · threshold <0.NN> · calibration ECE <= 0.NN
- Provenance: evidence ledger (claim × source × confidence) on every shown fact
- Critic: <checks> → on flag: DISABLE commit (gate)
- Audit: actor · timestamp · action · rationale · sources (immutable)
- Handoff: ui-creative-technologist (render) · agentic-eval-harness (measure)
```

## Micro-decisions

The small judgment calls that serve the trust schema:

- **Reversibility, not confidence, draws the autonomy line** — a confident irreversible action still commits to a human. `[observed]`
- **The critic gates, it does not warn** — a dismissible critic is no critic. `[reported]`
- **Confidence weights are stated and sum to one** — an opaque score can't be calibrated or trusted. `[assumed: method]`

## Failure modes

- **Uncalibrated confidence.** A number that isn't empirically right that often misleads — calibrate against
  ground truth (ECE) and gate autonomy on the threshold, don't just display a percentage.
- **Boundary drawn by confidence instead of reversibility.** Auto-running an irreversible action because the
  score is high is how an agent does real damage — classify by reversibility first.
- **Decorative critic.** A grounding critic the UI lets the user click past adds no safety — make the flag
  disable the commit until a human resolves it.

## Eval signals

How you know it worked: (1) 100% of actions are boundary-classified and every irreversible one is
human-commits; (2) confidence is calibrated (ECE <= target) with a stated autonomy threshold; (3) every
shown claim has provenance and a critic flag measurably disables the commit. A displayed confidence with no
calibration, or a critic the UI ignores, **fails** — the trust model is theater, rebuild it as a gate.

## Related skills

- hitl-boundary-designer — draws the `boundary[]` this router sequences first
- confidence-calibrator — calibrates the `confidence{}` the boundary gates autonomy on
- provenance-ledger-designer — designs the `ledger[]` the critic enforces
- grounding-critic-designer — builds the `critic{}` whose flag disables the commit
- ui-creative-technologist — renders this trust model as the copilot surface
- agentic-eval-harness — measures it (calibration error, citation accuracy, override rate, critic catch-rate)
- data-integration-designer — the source linkage the provenance ledger depends on
- spec-driven-development — the agents/guardrails spec this trust model slots into
- Framework: `../../references/frameworks/traffic-light-decisions.md` — the decision discipline the audit trail records
- Library: `optional companion skill: evidence-tagging` — the provenance grading the ledger applies
