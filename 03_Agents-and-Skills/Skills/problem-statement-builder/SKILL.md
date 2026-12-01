---
name: problem-statement-builder
title: Write one crisp, restatable problem statement
status: stable
description: Write one crisp, evidence-grounded problem statement before designing a solution. Use when someone asks "what problem are we actually solving?", needs messy research reframed into a sharp problem definition, wants team alignment on the core problem, or must state the problem without presupposing the fix. Converge competing framings into one sentence a reader can restate, trace it to finding IDs, remove every solution noun, and record which alternatives were set aside. This is the Identify-stage problem frame, not research summary, POV, hypothesis, requirements, architecture, or implementation. De-identified.
metadata:
  phase: Identify
  duration: 0.5 day
  title: Write one crisp, restatable problem statement
  status: stable
  kind: module
  single_responsibility: Write one crisp problem statement a reader can restate in a single sentence.
  when_to_load:
  - Evidence exists and the problem must be named in one sentence before solutioning
  - Multiple candidate framings exist and one must be chosen
  done_when:
  - The statement is one sentence a reader can restate without the doc
  - It traces to specific findings (IDs), with no baked-in solution
  - Exactly one problem is chosen; competing framings are explicitly set aside with a reason
  applies-to: problem framing, POV convergence
  subagent:
    dispatch_as: problem-statement-subagent
    reads: evidence-tagged findings + JTBDs
    emits: one problem statement traced to finding IDs
    handoff_to: pain-point-mapper
---

# Problem Statement Builder

**TL;DR:** Converge the evidence into one problem statement a reader can restate in a sentence —
traceable to findings, with no solution baked in — so the whole team is solving the same problem.

## Overview

Converges scattered research into one restatable problem statement — evidence-traced and solution-free — so every
workstream commits to the same bet. It matters because a problem named two ways funds two different builds; one crisp
sentence is what keeps the team aligned before any solution work begins.

## When to use

- Evidence exists and the problem must be named crisply before any solution work.
- Several candidate framings are floating and one must be committed.

## When NOT to use

- Evidence does not exist — return to Understand.
- You need the per-role pains, not the single statement — that is `pain-point-mapper`.
- You need an opportunity or a hypothesis — those are downstream modules.

## Method (steps)

1. **Gather the findings.** Pull the evidence-tagged findings and JTBDs the statement must rest on.
2. **Draft candidate framings.** Write 2-3 honest framings of the problem from the evidence.
3. **Converge to one (H3).** Choose the single framing that best fits the evidence; set the others aside
   with a one-line reason (do not silently drop them).
4. **Strip the solution (H1).** Remove any implied answer — a problem statement names the gap, not the fix.
5. **Pass the restate test (H20).** A teammate restates it in one sentence without the doc; *if they
   can't, tighten it* until they can.
6. **Trace it (H17).** Cite the finding IDs it rests on; hand off to `pain-point-mapper`.
7. **Quantify, stamp provenance, stay light-free.** Carry ≥3 concrete numbers (baseline, cost, frequency)
   so the gap is sized, not adjectival. Name the **owner** of the statement and the **source** finding IDs
   it traces to. A problem statement names a gap, **not a fix** — record the committed framing **without a
   solution-light** (no 🟢/🟡/🔴); the framing-commit stays light-free with an owner + set-aside alternatives.

## Heuristics

- **H3 problem-framing convergence `[GATE]`** — forces ONE statement; the bet is stateable in a sentence.
- **H1 understand-before-solution** — the statement rests on evidence, not assumption.
- **H17 evidence-tagging `[GATE]`** — every claim in the statement cites a finding ID.
- **H20 extreme clarity** — passes the 10-second restate test.

## Data structure

The configurable schema — a full **problem frame** per template 1-0 (the front link of the loop), not a
bare sentence:

```yaml
problem_frame:
  statement: <the decision the user can't make; NO solution noun>
  decisions_to_enable: [{decision: <>, role: <>, cadence: <>, today: <how it's done now>}]
  feasibility: {want: <stakeholder ask>, achievable_now: <constraint-bounded reality>, design_target: <the overlap>}
  known_unknown:
    known_known: <data we have and trust>
    known_unknown: <data we know we lack>
    unknown_unknown: <the riskiest assumption that breaks the concept if wrong>
  stakeholders: [{stakeholder: <role>, wants: <position>, conflicts_with: <whom/what>}]
  set_aside: [{framing: <competing framing>, reason: <why rejected>}]
  readiness: {light: green|yellow|red, trigger: <closes a yellow>, expiry: <YYYY-MM-DD>}
  evidence: [F#, ...]
```

## HITL configuration

- **Human role:** the framing owner (design/product lead). **Decides:** which single framing is
  committed and which are set aside. **Agent role:** drafts candidates and **recommends** one; the human
  commits. **Override / default autonomy:** default = draft-and-recommend (level 1); the human may
  accept the recommendation or re-converge. The committed framing is always a human call.

## Worked example

Findings (de-identified CPG/beverage operator): F1 89% understand the trigger, F2 89% can't tell the
action, F3 78% get no relevant alert. Candidate framings: (a) "alerts are too rare", (b) "**people
know *why* a spec changes but not *what to do*** about it", (c) "systems are fragmented". Converge → (b)
[traces F1–F3]; (a) set aside (relevance is a symptom), (c) set aside (a contributing cause, not the
core gap). Restate test: a teammate repeats it verbatim. 🟢 Committed.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "A dashboard is obviously what they need" | A solution baked into the statement pre-decides the fix; restate it as the gap the user faces, not the answer. |
| "Both problems are related, keep them together" | A compound statement scatters the team across two bets; split it and commit to exactly one problem. |
| "Everyone already agrees what the problem is" | Unspoken agreement is untraceable opinion; cite the finding IDs or the statement is just a confident guess. |
| "It's clear enough to me" | If a teammate can't restate it unaided in one sentence, it is too vague to align on; tighten it until they can. |

## Red Flags

- The statement contains a solution noun (dashboard, workflow, integration) instead of a gap
- Two distinct problems joined by "and" in one sentence
- No finding ID cited behind the statement
- A teammate restates it differently than it is written
- Competing framings were dropped silently with no reason recorded

## Verification

- [ ] The statement is exactly 1 sentence with no solution noun (read it aloud)
- [ ] A teammate restates it unaided within the 10-second test
- [ ] It cites ≥1 finding ID (grep the statement for `F#`)
- [ ] ≥2 competing framings are listed in `set_aside`, each with a reason
- [ ] ≥3 concrete numbers size the gap (baseline, cost, frequency)
- [ ] The committed framing is recorded **light-free** (no solution-light), with an owner + source finding IDs

## Failure modes

- **A solution hiding in the statement.** "Users need a unified dashboard" pre-decides the fix — restate
  as the gap, not the answer.
- **Two problems in one sentence.** A compound statement scatters the team — split and commit to one.
- **No evidence trace.** A statement off no findings is opinion — cite the finding IDs or send it back.
- **Fails the restate test.** If a teammate can't repeat it, it is too vague — tighten until they can.

## Eval signals

How you know it worked: (1) the statement is one sentence; (2) a teammate restates it unaided
(10-second test); (3) it cites ≥1 finding ID; (4) it contains no solution; (5) competing framings are
named and set aside with a reason. A statement that pre-decides the fix **fails** — re-frame as the gap.

## Output format

```markdown
## Problem Statement — <topic>
- Statement (one sentence, no solution): <…>  [traces: F1, F2, …]
- Set aside: <framing> — <reason>
- Restate test: <passed by whom>
```

## Micro-decisions

The small judgment calls that serve the problem-statement schema (decision points from the canonical Brief/PRD templates):

- **One crisp sentence, no solution words** — the statement matches the Design Brief verbatim or is a principled refinement. `[observed]`
- **Competing framings are set aside with reasons**, not deleted — the reader sees what was rejected and why. `[reported]`
- **The cost of the status quo is named** — a problem with no cost can't earn a build. `[assumed: method]`

## Related skills

- pain-point-mapper — maps the per-role pains under this statement
- hmw-opportunity-generator — opens the statement into opportunities
- jtbd-creator — the upstream job the statement serves
- Template: `../../references/templates/1-0-Understand_problem-frame.template.md` — the canonical problem frame
- Framework: extreme-clarity · evidence-tagging — the restate test + traced claims
- Library: `optional companion skill: problem-framing` — the people-problem grounding upstream
