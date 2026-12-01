---
name: context-engineer
title: Design what an agent retains, retrieves, and forgets
status: stable
description: Design an agent's context discipline — what it retains, what it retrieves just-in-time, what it forgets, and how durable state is externalized — within a stated token budget. The single-job split-out from agent-skills-creator. De-identified by construction. Use when an agent's prompt is set and its context or state discipline must be designed; when a long-running agent's context grows unbounded and degrades and needs a token budget with an eviction policy; when durable state must move to a scratchpad or store instead of a swelling prompt; or when someone asks how a copilot should manage what it remembers across a multi-step run — even without naming "context engineering."
metadata:
  phase: Execute
  duration: 0.5-1 day
  title: Design what an agent retains, retrieves, and forgets
  status: stable
  kind: module
  single_responsibility: Design what an agent retains, retrieves, and forgets within a token budget.
  when_to_load:
  - An agent's prompt is set and its context/state discipline must be designed
  - A long-running agent's context is growing unbounded and must be budgeted
  done_when:
  - The spec states what is retained, retrieved just-in-time, and forgotten between steps
  - Durable state is externalized (scratchpad/store), not held in a growing prompt
  - A token budget is named and the retrieval keys are defined
  applies-to: context engineering, state design, retrieval
  subagent:
    dispatch_as: context-engineer-subagent
    reads: the prompt spec + ontology + data sources
    emits: a context/state spec (retain/retrieve/forget + budget)
    handoff_to: harness-builder
---

# Context Engineer

**TL;DR:** Decide what the agent keeps, what it retrieves just-in-time, and what it forgets — externalize
durable state and name a token budget — so the agent stays coherent over long runs instead of drowning
in its own history.

## Overview

Designs what an agent keeps in-context, retrieves just-in-time, and forgets — externalizing durable state
within a named token budget. It matters because an agent that appends every tool output drowns in its own
history and degrades over long runs.

## When to use

- The prompt is set and the agent's context/state discipline must be designed.
- A long-running agent's context grows unbounded and degrades.

## When NOT to use

- The prompt itself is the need — that is `prompt-designer`.
- The formal domain model is the need — that is `ontology-graph-designer`.
- The data plumbing is the need — that is `data-integration-designer`.

## Method (steps)

1. **List what each step needs.** The minimal context each step of the pattern requires.
2. **Decide retain vs retrieve (H16).** Keep only what every step needs; *if a step needs data only
   occasionally, retrieve it just-in-time by key rather than retain it.*
3. **Decide what to forget.** Drop raw tool output once distilled; keep the distillation, not the dump.
4. **Externalize durable state (H10).** Write decisions/progress to a scratchpad or store; don't grow
   the prompt.
5. **Name a token budget (H15).** State the budget and what gets evicted first when it's hit.
6. **Define retrieval keys.** The keys/queries used to pull context back. Hand off to `harness-builder`.
7. **Stamp provenance (H17).** The context spec names an **owner** who ratifies the budget, the
   **source** each retained/retrieved field traces to, and a **revisit** trigger (e.g. when the budget
   or schema changes) — so the spec is auditable, not anonymous.

## Heuristics

- **H16 context/state discipline `[GATE]`** — retain/retrieve/forget is explicit; state is externalized.
- **H10 observability** — context decisions are logged so a run is replayable.
- **H8 tool ergonomics** — retrieval keys are typed and predictable.
- **H15 data-reality** — retrieved context maps to data that actually exists.

## HITL configuration

- **Human role:** the eng lead. **Decides:** approves the budget and eviction policy. **Agent role:**
  drafts and **recommends** the context spec; the human ratifies. **Override / default autonomy:**
  default = draft-and-recommend (level 1); the human may tighten the budget or change what is retained.
  Context that includes regulated/sensitive data is gated to human review.

## Worked example

Agent (de-identified CPG/beverage operator): spec-impact. Retain: the current spec change + the active
material's ontology neighborhood (≤2 hops). Retrieve just-in-time: a supplier's history, market MRLs —
by `material_id`/`market`. Forget: raw source-system payloads once the impact is distilled (keep the
distilled impact, not the dump). Externalize: the impact decision + evidence refs to a scratchpad.
Budget: 8k tokens of working context; evict retrieved history first. Keys: `material_id`, `market`,
`supplier_id`. 🟢 Handed to harness.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "Just keep appending everything to the prompt" | An unbounded growing prompt exhausts context and degrades quality; forget raw dumps, keep distillations, set a budget. |
| "Hold all the data in context to be safe" | Retaining rarely-used data wastes the budget; retrieve it just-in-time by key instead. |
| "The prompt itself is fine for state" | State held only in the prompt is lost on compaction; externalize durable decisions to a scratchpad or store. |
| "We don't need an eviction rule yet" | Hitting the budget with no eviction policy corrupts the run; name what gets evicted first. |

## Red Flags

- A prompt that grows unbounded across steps
- Rarely-used data retained in-context instead of retrieved by key
- Durable decisions living only in the prompt, not externalized
- No token budget or eviction order named

## Verification

- [ ] Retain / retrieve / forget are each stated explicitly — grep the spec for all three
- [ ] A token budget (e.g. 8k tokens) and an eviction order are named
- [ ] Durable state is externalized to a scratchpad/store, not the prompt
- [ ] Retrieval keys are typed and defined — verify each maps to a real source
- [ ] The context spec carries provenance — a named owner, the source each field traces to, and a revisit trigger (grep owner/source/revisit)

## Failure modes

- **Unbounded growing prompt.** Appending every tool output exhausts context and degrades quality —
  forget raw dumps, keep distillations, set a budget.
- **Retaining what should be retrieved.** Holding rarely-used data in-context wastes budget — retrieve
  it just-in-time by key.
- **State only in the prompt.** Losing durable decisions on compaction — externalize to a scratchpad/
  store.
- **No eviction policy.** Hitting the budget with no rule corrupts the run — name what gets evicted first.

## Eval signals

How you know it worked: (1) retain/retrieve/forget is explicit; (2) a token budget + eviction order are
named; (3) durable state is externalized (not in-prompt); (4) retrieval keys are defined. A context spec
with an unbounded prompt and no budget **fails** — externalize state and set the budget.

## Output format

```markdown
## Context Spec — <agent>
- Retain (every step): <…>
- Retrieve JIT (by key): <… by material_id/market>
- Forget: <raw dumps once distilled>
- Externalize: <scratchpad/store>
- Budget: <n tokens>  ·  Evict first: <…>  ·  Keys: <…>
```

## Micro-decisions

The small judgment calls that serve the context schema:

- **Only the context the task needs is loaded** — just-in-time retrieval over eager dumping. `[observed]`
- **Each context source is cited**, so a claim is traceable to its origin. `[reported]`
- **Stale context is pruned**, not carried — the window is a budget. `[assumed: method]`

## Related skills

- prompt-designer — the prompt the context feeds
- ontology-graph-designer — the model the retained neighborhood comes from
- data-integration-designer — the sources retrieval pulls from
- harness-builder — runs the agent within this context budget
- Framework: long-horizon-execution — externalize durable state; keep distillations, not dumps
- Library: `optional companion skill: mcp-builder` — tool + context design patterns
- Reference: `the host's optional wiki-retrieval integration` — the workspace's just-in-time retrieval engine

- Governing library: [evidence discipline](../../../00_README/_frameworks/house-principles.md).
