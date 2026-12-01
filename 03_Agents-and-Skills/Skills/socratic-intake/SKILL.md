---
name: socratic-intake
title: Ground a fuzzy request into an evidence-tagged brief by Socratic Q&A
status: stable
description: Turn a fuzzy idea, one-line brief, or "not sure what it should do" request into clear, evidence-tagged requirements before anyone scopes, specs, or builds. Use when someone asks to figure out the actual requirements, understand the real problem, pin down what is known versus assumed, or ground a vague AI assistant/copilot idea. Ask exactly one highest-leverage question at a time, reflect each answer back, track assumptions, and stop only when the requester confirms the decision-ready brief at >=90% confidence. This is request grounding before solution work, not research synthesis or artifact authoring. De-identified.
metadata:
  phase: Understand
  duration: 20-40 min (a grounding dialogue)
  title: Ground a fuzzy request into an evidence-tagged brief by Socratic Q&A
  status: stable
  kind: module
  single_responsibility: Ground a fuzzy request into an evidence-tagged requirements brief via one-question-at-a-time Socratic dialogue.
  when_to_load:
  - A request arrives underspecified and a solution would otherwise be guessed from the brief alone
  - The team is about to scope/spec/build before the people-problem-constraints are grounded in evidence
  done_when:
  - The brief names the requester's job, the people, the constraints, success, and the risks — each evidence-tagged
  - Every open assumption is logged (not silently resolved), and the confidence meter reads >=0.9 or names what blocks it
  - The brief is reflected back and the requester confirms it (repeat-back passed)
  subagent:
    dispatch_as: socratic-intake-subagent
    reads: a raw request + access to the requester (or a stakeholder-answerer)
    emits: an evidence-tagged requirements brief + an assumption ledger
    handoff_to: problem-statement-builder
---

# Socratic Intake

**TL;DR:** Turn a fuzzy request into an evidence-tagged, decision-ready brief by asking **one question at a
time** (the highest-leverage unknown first), tagging each answer `observed`/`reported`/`assumed`, and
stopping only when a confidence meter says the request is understood — so the build doesn't encode the
requester's blind spots.

## Overview

Grounds an underspecified request into a requirements brief through disciplined Socratic dialogue: one
question per turn, each answer evidence-tagged, every belief reflected back, and a running confidence meter
that gates the exit. It matters because the most expensive defect is a confidently-built solution to a
misunderstood problem — and batching ten questions, or accepting the brief at face value, is how that
defect enters.

## When to use

- A request arrives vague or ambitious ("build me a copilot for X", "we need an agent that does Y").
- You are about to scope, spec, or prototype before the people / problem / constraints are grounded.
- A stakeholder's brief is the *only* source — and it carries their framing, not the evidence.

## When NOT to use

- The request is already grounded with evidence — go straight to `problem-statement-builder`.
- You need breadth across many people — that is `survey-creator` (instrument), not a 1:1 dialogue.
- The job is post-build reaction-gathering — that is `uxr-feedback-assist` (Learn).

## Method (steps)

1. **Reflect the request back and name the unknowns (H1).** Restate the request in one
   sentence, then list what you *don't* yet know (lean on `known-unknown-mapper`). Rank the unknowns by
   leverage — the answer that would most change the solution goes first.
2. **Ask exactly one question, then stop (H23 `[GATE]`).** Pose the single highest-leverage
   question and wait. *If you feel the urge to batch three questions, that is the signal to send only the
   first* — a wall of questions gets a shallow wall of answers.
3. **Tag every answer at capture (H17).** Mark each fact `[observed]` (you saw it), `[reported]`
   (they said it), or `[assumed]` (neither — a belief). An `[assumed]` answer becomes a row in the
   assumption ledger, never a silent fact.
4. **Reflect back before moving on (H20).** Echo what you heard in your own words and get a
   yes/no. *If the requester corrects you, the prior answer was wrong* — re-tag and continue.
5. **Move the confidence meter, and know when to stop.** After each answer, update a 0–1 confidence that
   the request is understood across job · people · constraints · success · risk. Stop at >=0.9, or when the
   next question cannot move it (then name what blocks certainty as an open assumption).
6. **Emit the brief + the assumption ledger** and hand off to `problem-statement-builder`. The brief is the
   grounded input; the ledger is the list of things still to de-risk.
7. **Stamp provenance on the brief (H17/H21) `[GATE]`.** Close with a provenance line that names the
   **Owner** accountable for the brief, the **source/audit trail** each grounded fact rests on (which
   answer/finding, tagged), and a dated **Revisit** for when the blocking assumptions get re-checked. *An
   ungoverned brief with no owner and no revisit lets a stale assumption harden into a silent requirement.*

## Heuristics

- **H23 one-question `[GATE]`** — exactly one question per turn; batching is a violation. The dialogue
  closes only when the confidence meter reads >=0.9 or explicitly names its blocker.
- **H1 understand-before-solution** — no solution language enters until the brief is grounded.
- **H17 evidence-tagging `[GATE]`** — every captured fact carries `observed` / `reported` / `assumed`; an
  assumption is logged, never resolved by guess.
- **H20 extreme-clarity** — a belief isn't grounded until it's reflected back and confirmed; confidence is
  a number, not a feeling.
- **H6 simplest-pattern** — ask the leverage question that retires the most risk, not the easiest one.
- **H2 evidenced-job** — the job-to-be-done is grounded in evidence, not asserted from the brief.

## Data structure

The configurable schema — the grounded brief and the assumption ledger it produces:

```yaml
intake_brief:
  request_restated: <one sentence, requester-confirmed>
  job_to_be_done: { statement: <>, evidence: observed|reported|assumed }
  people: [{ role: <>, stake: <>, evidence: <tag> }]          # >=1, conflicts surfaced
  constraints: [{ kind: tech|business|regulatory|time, note: <>, evidence: <tag> }]
  success: { signal: <measurable>, evidence: <tag> }
  risks: [{ risk: <>, severity: high|med|low }]
  confidence: 0.0-1.0                                          # gate: >=0.9 to exit
assumption_ledger:
  - { assumption: <>, why_unverified: <>, how_to_test: <>, blocks_confidence: yes|no }
```

## HITL configuration

- **Human role:** the requester / stakeholder. **Decides:** whether each reflected-back belief is correct,
  and whether the brief is ready to hand off — both **gated** on a human yes. **Agent role:** asks one
  question at a time, tags, reflects, and **proposes** the brief; it never invents an answer to fill a gap.
  **Override / default autonomy:** default = ask-and-confirm (level 1); the agent may log an `[assumed]` row
  autonomously but may **not** promote an assumption to a fact, or pass the confidence gate, without the
  human's confirmation.

## Worked example

Request (de-identified internal-ops tool): *"Build us an AI copilot that flags weird expenses."* The agent
restates it, then asks **one** question: *"When an expense is flagged today, who acts on it and what do they
do next?"* Answer: *"A finance analyst reviews a weekly export"* `[reported]`. Next single question surfaces
that *"weird"* means **policy-violating**, not statistically odd `[observed]` from a sample the analyst
shares. Three more one-at-a-time questions establish the constraint (no PII in the model `[reported]`), the
success signal (analyst override rate <30% `[reported]`), and an open assumption (*does flag volume justify
a copilot vs. a rule?* — logged, `blocks_confidence: yes`). Confidence stops at 0.82 — **below the gate** —
so the brief ships with the volume question flagged as the first thing to de-risk, not a built copilot.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "The request is clear enough to start building" | The request is the requester's framing; until the job, people, and constraints are grounded in evidence, the build encodes their blind spots. |
| "I'll ask all my questions in one batch to save time" | A wall of ten questions gets a shallow wall of answers; one question at a time is what produces depth and lets each answer steer the next. |
| "I can infer the answer rather than ask" | An inferred fact is an `[assumed]`, not a `[reported]`; tag it and log it — don't promote a guess to a requirement. |
| "We don't need to reflect it back — I understood it" | Understanding you can't repeat back is understanding you don't have; the confirm step is where misreads surface. |
| "Confidence is high, ship the brief" | Confidence without a meter is a feeling; if the meter is below the gate, name the blocker rather than declaring victory. |

## Red Flags

- More than one question posed in a single turn
- A fact in the brief with no `observed`/`reported`/`assumed` tag
- An `[assumed]` belief used as a requirement without a ledger row
- The brief was never reflected back to the requester for a yes/no
- The dialogue "ended" with no confidence number, or below the gate with no named blocker

## Verification

- [ ] Every turn asked exactly one question (`grep -c '?'` per turn = 1; 0 batched turns)
- [ ] Every fact in the brief carries an evidence tag (`grep -cE '\[(observed|reported|assumed)' ` >= fact count)
- [ ] Each `[assumed]` belief has an assumption-ledger row (count assumed == ledger rows)
- [ ] The brief was reflected back and confirmed (the `request_restated` carries a requester yes)
- [ ] The exit confidence is stated; if <0.9 it names the blocking assumption (read the `confidence` field)
- [ ] The brief carries a provenance line: an **Owner**, a **source/audit trail**, and a dated **Revisit** for the open assumptions `[observed]`

## Output format

```markdown
## Intake Brief — <request restated, confirmed>
- Job-to-be-done: <statement> [tag]
- People: <role · stake> [tag]  (conflicts surfaced)
- Constraints: <tech/business/regulatory/time> [tag]
- Success signal: <measurable> [tag]
- Risks: <risk · severity>
- Confidence: 0.NN  (gate >=0.90 — else name the blocker)

## Assumption Ledger
- <assumption> · why unverified · how to test · blocks confidence? yes/no
```

## Micro-decisions

The small judgment calls that serve the intake schema:

- **One question per turn is non-negotiable** — depth comes from the chain, not the batch. `[observed]`
- **The first question targets the highest-leverage unknown**, not the easiest to answer. `[reported]`
- **An assumption is logged the instant it appears**, never silently resolved into a fact. `[assumed: method]`

## Failure modes

- **Batching questions.** A wall of questions yields shallow answers — ask one, let it steer the next, and
  only then ask again.
- **Accepting the brief at face value.** The requester's framing carries their blind spots — ground each
  claim with an evidence tag and reflect it back before it becomes a requirement.
- **Declaring confidence without a meter.** A felt "we get it" hides the gap — track a number and, below
  the gate, name the blocking assumption instead of shipping certainty.

## Eval signals

How you know it worked: (1) 0 batched turns (exactly one question each); (2) 100% of brief facts carry an
evidence tag and every `[assumed]` has a ledger row; (3) the exit confidence is an explicit number that
gates the handoff. A brief built from an unreflected, untagged request, or one that "ended" with no
confidence meter, **fails** — restart the dialogue from the highest-leverage unknown.

## Related skills

- known-unknown-mapper — enumerate and rank the unknowns the questions target
- problem-statement-builder — the downstream owner of the grounded brief
- persona-archetype-creator · jtbd-creator — model the people/job the brief names
- survey-creator — when the need is breadth across many people, not a 1:1 dialogue
- Framework: `../../../00_README/_frameworks/house-principles.md#4-evidence--opinion-but-evidence-is-rare` — the observed/reported/assumed discipline
- Library: `optional companion skill: extreme-clarity` — the repeat-back / numbers-over-adjectives bar
