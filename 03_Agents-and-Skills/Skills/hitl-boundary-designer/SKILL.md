---
name: hitl-boundary-designer
title: Draw an agent's human-in-the-loop boundary by reversibility
status: stable
description: Classifies every action an agent can take as auto-run (cheap, reversible) or human-commits (consequential, irreversible) — including composed-irreversibility chains where individually reversible steps yield an irreversible whole — so a named human owns every consequential commit. The boundary the whole trust model is built on; upstream of confidence, provenance, and the critic. De-identified. Use when an agent or copilot will take actions with consequences (it can spend, send, or delete) and the auto-run vs. human-commit line isn't drawn yet; when actions are classified one-by-one but the composed sequence never has been; when an agent is auto-approving by confidence alone and needs the reversibility line drawn instead; or when someone asks where the line sits between what the agent does on its own and what needs a human — even without naming HITL.
metadata:
  phase: Execute
  duration: 0.25-0.5 day
  title: Draw an agent's human-in-the-loop boundary by reversibility
  status: stable
  kind: module
  single_responsibility: Draw an agent's human-in-the-loop boundary by classifying every action's reversibility (auto-run vs human-commit), including composed chains.
  when_to_load:
  - An agent will take actions with consequences and the auto-run vs human-commit line is not drawn
  - Actions are classified one-by-one but the composed sequence has never been classified
  done_when:
  - Every action is classified reversible/irreversible and auto-run/human-commits, with a named owner
  - At least one composed sequence of reversible steps with an irreversible outcome is classified human-commits
  subagent:
    dispatch_as: hitl-boundary-subagent
    reads: an agent/copilot concept + its action list and data sources
    emits: boundary[] (action · reversibility · mode · owner)
    handoff_to: confidence-calibrator
---

# HITL Boundary Designer

**TL;DR:** Draw an agent's human-in-the-loop boundary by **reversibility**: list every action it can take,
classify each *auto-run* (cheap, reversible) or *human-commits* (consequential, irreversible), and classify
the **composed sequence** too — because a chain of "reversible" steps can yield an irreversible whole. The
boundary is the foundation the confidence threshold, provenance ledger, and critic are all built on.

## Overview

This module owns ONE job: the `boundary[]` — the line between what an agent may do on its own and what a
named human must commit. It draws that line by *reversibility*, not by confidence, because a confident wrong
action on an irreversible operation is exactly how an agent does real damage. It also owns the
*composed-irreversibility* definition: a sequence of individually reversible reads or writes (paging,
exfiltrating, cascading) that together cannot be undone. Get this boundary wrong and every downstream trust
control is gating the wrong thing.

## When to use

- An agent or copilot will take actions with consequences (a spend, a send, a delete, a deploy).
- Actions are being auto-approved by confidence alone, with no reversibility line drawn.
- A per-action boundary exists but no one has classified the composed sequence of actions.

## When NOT to use

- The agent is read-only with no consequential action — there is no boundary to draw.
- You are calibrating the confidence threshold — that is `confidence-calibrator` (this module is upstream).
- You are building the gate that enforces the boundary — that is `grounding-critic-designer`.

## Method (steps)

1. **Enumerate every action the agent can take (H13).** One row per action — reads, writes, sends, spends,
   deletes — including tool calls and chained sub-actions. An unlisted action is an ungoverned action.
2. **Classify each by reversibility.** Mark each *reversible* (cheaply, fully undoable) or *irreversible*.
   *If an action cannot be cleanly undone within the product, it is irreversible by default* — and an
   irreversible action is **human-commits**, never auto-run, regardless of how confident the agent is.
3. **Classify the composed sequence, not only each step (H-compose `[GATE]`).** Walk the worst-case chain:
   when a series of individually "reversible" steps together exfiltrates data or produces an irreversible
   outcome, classify the **whole sequence** as human-commits. Worst case governs, not the average step.
4. **Name an owner for every human-commits action (H5).** Each consequential commit has a named human
   role that owns it — accountability is a person, not "the system".
5. **Close with a decision the boundary commits to (H5 · traffic-light) `[GATE]`.** End the output with an
   explicit recommendation — which actions **auto-run** vs **human-commit** — stated as a 🟢🟡🔴
   traffic-light decision that carries a named **owner**, a **numeric rollback trigger** (the reversibility
   threshold at which the auto-run lane reverts to all-human-commit), a dated **revisit/expiry**, and the
   **dissent or trade-off** that was set aside. A boundary with no owned, reversible, time-boxed decision is
   a draft, not a commitment — and a near-miss task is routed with a `Recommend:` handoff, not a fake light.

## Heuristics

- **H13 recoverable-vs-irrecoverable `[GATE]`** — reversibility draws the boundary; an irreversible action
  is human-commits and is never auto-run.
- **H-compose composed-irreversibility `[GATE]`** — classify the chain, not only each step; reversible
  steps can compose into an irreversible whole.
- **H15 data-reality** — classify by what an action *actually* does to real data and systems, not by its
  optimistic label ("it's just a draft").
- **H5 human-centered** — a named human owns every consequential commit; the agent recommends, the human
  commits.

## Data structure

The configurable schema this module emits:

```yaml
boundary:
  - action: <name>                       # one row per action the agent can take
    reversibility: reversible | irreversible
    mode: auto-run | human-commits       # irreversible ⇒ human-commits, always
    owner: <role>                        # the named human who commits (human-commits rows)
    composed_of: [<action>, ...]         # set when this row classifies a chain, not a single step
```

## HITL configuration

- **Role:** the named action-owner (the accountable human). **Decides:** which actions are *human-commits* —
  every such commit is **gated** on that human's explicit confirmation; the agent may not proceed without it.
  **Agent role:** recommends and may **auto-run** only reversible, low-risk actions. **Override / default
  autonomy:** default = recommend-only on any consequential or irreversible action (level 1); autonomy rises
  only where reversibility holds, and a named human may always reclassify an action to human-commits.

## Worked example

Concept (de-identified document-ops copilot): the agent can *draft a reply* (reversible → auto-run), *send
the reply* (irreversible → human-commits, owner = the account lead), and *bulk-archive 200 threads*. Each
single archive looks reversible, but the **composed** sequence — archive 200 → purge-after-30-days policy
fires — is irreversible, so the chain is classified **human-commits** with the same owner. Result:
`boundary[]` has 3 rows, 2 of them human-commits; 1 is a composed chain. `[observed | one synthetic run]`

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "Auto-apply the action when the agent is confident" | Confidence is not the boundary; reversibility is — a confident irreversible action still commits to a human. |
| "Classify each action on its own; the chain is fine" | A series of reversible steps can compose into an irreversible whole; you must classify the sequence, not just the steps. |
| "There's an undo button, so it's reversible" | Some undos are illusory (a sent message, a fired webhook, a downstream cascade); test the undo before trusting it. |
| "This action is usually reversible, so auto-run it" | Worst case governs a safety boundary, not the average case; one irreversible outcome is enough to require human-commits. |

## Red Flags

- An irreversible action classified auto-run because the agent's confidence is "high"
- A boundary that lists single actions but never the composed sequence of them
- A human-commits action with no named owner ("the system approves it")
- An "undo" relied on for reversibility that was never actually tested
- New agent actions shipped without a row added to the boundary

## Verification

- [ ] Every action the agent can take has a `boundary[]` row (count rows == count actions; `grep` the spec)
- [ ] Every irreversible action is mode `human-commits` (filter the table; zero irreversible auto-run rows)
- [ ] At least one composed chain of reversible steps is classified human-commits (trace one end to end)
- [ ] Every human-commits row names a human owner (no empty owner field)
- [ ] A simulated "undo" on a reversible row actually restores prior state (run it; state matches)
- [ ] The output **closes with a 🟢🟡🔴 decision** that names the auto-run/human-commit split, an owner, a numeric rollback trigger, a dated revisit, and the captured dissent (read the last block; all five present)
- [ ] The final `Next handoff:` names `confidence-calibrator` as the consumer of the approved boundary

## Output format

```markdown
## HITL Boundary — <agent/copilot>
| Action | Reversibility | Mode | Owner | Composed of |
|---|---|---|---|---|
| <action> | reversible/irreversible | auto-run / human-commits | <role> | <chain or —> |
- Note: irreversible ⇒ human-commits, always. Worst case governs the composed chain.
- Next handoff: confidence-calibrator
```

## Micro-decisions

The small judgment calls that serve the boundary schema:

- **Reversibility, not confidence, draws the line** — a confident irreversible action still commits to a human. `[observed]`
- **Worst case governs the composed chain** — one irreversible outcome makes the whole sequence human-commits. `[reported]`
- **Every human-commits action names a person** — "the system approves" is no owner. `[assumed: method]`

## Failure modes

- **Boundary drawn by confidence.** Auto-running an irreversible action because the score is high is the
  classic agent harm — classify by reversibility first, never by confidence.
- **Per-action blindness.** Classifying each step alone misses composed irreversibility — always walk the
  worst-case chain and classify the sequence as a whole.
- **Owner-less commit.** A human-commits action with no named owner is unaccountable — assign a named human
  role to every consequential commit before shipping.

## Eval signals

How you know it worked: (1) 100% of actions have a `boundary[]` row and every irreversible one is
human-commits; (2) at least one composed chain is classified human-commits; (3) it **fails** if any
irreversible action is marked auto-run (zero is the only acceptable count). A boundary drawn by confidence,
or one that never classifies a chain, fails — redraw it by reversibility.

## Related skills

- confidence-calibrator — calibrates the threshold that gates autonomy *within* the reversible side
- grounding-critic-designer — the gate that enforces this boundary at run time
- agentic-trust-architecture — the router that sequences this module first and assembles the trust model
- Framework: `../../references/frameworks/traffic-light-decisions.md` — the decision discipline the boundary records
- Library: `optional companion skill: evidence-tagging` — grades the evidence each classification rests on
