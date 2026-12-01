---
name: data-integration-designer
title: Design how an agent reads and writes its data sources
status: stable
description: Design the agent's data-integration layer — which sources it reads, the access path and freshness of each, and how writes are gated — grounded in proven data reality. The single-job split-out from agent-skills-creator. De-identified by construction. Use when an agent's data sources must be wired with explicit access paths, owners, and freshness; when a write-back path must be designed and every irreversible write gated to a human; when the plumbing must run on sources that actually exist rather than assumed ones; or when someone asks how the agent should behave when a source is stale or unavailable — even without naming "data integration."
metadata:
  phase: Execute
  duration: 1-2 days
  title: Design how an agent reads and writes its data sources
  status: stable
  kind: module
  single_responsibility: Design an agent's data-source read/write integration grounded in proven data reality.
  when_to_load:
  - An agent's data sources must be wired with explicit access paths and freshness
  - A write-back path must be designed with the right gates
  done_when:
  - Every source the agent reads has a named access path, owner, and freshness
  - Every write is classified recoverable/irrecoverable; irreversible writes are gated to a human
  - The integration is grounded in the data-reality map (no assumed source survives)
  applies-to: data integration, source wiring, write-back design
  subagent:
    dispatch_as: data-integration-subagent
    reads: the data-reality map + ontology + agent task
    emits: a data-integration spec (reads/writes/freshness/gates)
    handoff_to: harness-builder
---

# Data Integration Designer

**TL;DR:** Wire the agent's reads and writes to real sources — each with an access path, owner, and
freshness — and gate every irreversible write to a human, so the agent runs on data that exists, not data
it assumes.

## Overview

Wires an agent's reads and writes to real sources — each with an access path, owner, and freshness — and
gates every irreversible write to a human. It matters because an agent running on assumed sources
fabricates confidence on data that may not exist.

## When to use

- An agent's data sources must be wired with explicit access paths and freshness.
- A write-back path must be designed with the correct gates.

## When NOT to use

- Data reality is unproven — go to `data-integration-flow-mapping` (Identify) first.
- The transport/tool protocol is the need — that is `mcp-integration-designer`.
- The formal model is the need — that is `ontology-graph-designer`.

## Method (steps)

1. **Confirm data reality (H15).** Start from the `data-integration-flow-mapping` output; no assumed
   source survives without a named access path.
2. **List the reads.** Each source the agent reads, with access path (API/table/feed), owner, and
   freshness (real-time / daily / stale).
3. **List the writes (H13).** Each thing the agent would write, classified recoverable vs irrecoverable.
4. **Gate the irreversibles.** *If a write is irrecoverable (record update, release), put it behind a
   pre-execution human gate* — never auto-write.
5. **Handle staleness.** State what the agent does when a source is stale or unavailable (degrade, not
   guess).
6. **Hand off** the integration spec to `harness-builder`.
7. **Close with an owned recommendation and tagged evidence (decision + evidence discipline) `[GATE]`.**
   End with an explicit recommendation/verdict (wire-now vs gate) naming the accountable **Owner:
   <Role>**, and tag at least three read/freshness claims `[observed]` / `[reported]` / `[assumed]` — so
   the integration carries a decision *and* its evidence, not a table alone.

## Heuristics

- **H15 data-reality `[GATE]`** — every assumed capability maps to a real, accessible, fresh-enough source.
- **H13 recoverable-vs-irrecoverable `[GATE]`** — every write classified; irreversible ones gated.
- **H10 observability** — reads/writes are logged for audit.
- **H14 failure-mode design** — stale/unavailable sources degrade gracefully, not silently.

## HITL configuration

- **Human role:** the data owner + eng lead. **Decides:** approves each write-back path and the gate on
  irreversible writes. **Agent role:** designs and **recommends** the integration; the human authorizes
  writes. **Override / default autonomy:** default = read-real-write-stubbed (level 1); enabling a real
  irreversible write is an explicit human gate, never automatic. Stale-source behavior is human-approved.

## Worked example

Agent (de-identified CPG/beverage operator): spec-impact. Reads: the specification system (API,
owner=spec team, daily), the supplier-audit system (feed, owner=quality, weekly), the regulatory-
intelligence feed (real-time). Writes: *append an impact note* (recoverable) → allowed; *update the
material specification* (irrecoverable) → **gated to the spec approver, never auto-written**. Staleness:
if the regulatory feed is >24h stale, the agent flags `low-confidence` rather than scoring. Grounded in
the data-reality map (no assumed table). 🟢 Handed to harness.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "We'll wire the source even if the path isn't confirmed" | A source with no named access path is fiction; ground every read in the data-reality map. |
| "Let the agent just update the record directly" | Auto-updating an irreversible record can't be undone; gate every irrecoverable write to a human. |
| "Stale data is close enough to score on" | Scoring on stale data fabricates confidence; degrade to low-confidence and flag it instead. |
| "Someone owns the source, that's good enough" | A source with no named owner can't be trusted or fixed; name the owner per source. |

## Red Flags

- A read wired to a source with no named access path
- An irreversible write that fires without a human gate
- An agent scoring on a stale source with no degradation
- A source listed with no owner

## Verification

- [ ] 100% of reads carry an access path, owner, and freshness
- [ ] 100% of writes are classified recoverable vs irrecoverable
- [ ] Every irreversible write is gated to a human — grep the spec for the gate
- [ ] Stale-source behavior degrades to low-confidence, verified against the data-reality map
- [ ] The spec closes with an explicit recommendation/verdict naming an **Owner:** and carries ≥3 `[observed]`/`[reported]`/`[assumed]` tags
- [ ] The final `Next handoff:` names `harness-builder` as the consumer of the approved read/write contract

## Failure modes

- **Assumed sources.** Wiring a source whose access path isn't named is fiction — ground every read in
  the data-reality map.
- **Ungated irreversible writes.** Auto-updating a record can't be undone — gate every irrecoverable
  write to a human.
- **Silent staleness.** Scoring on stale data fabricates confidence — degrade to `low-confidence` and
  flag it.
- **No owner per source.** A source with no owner can't be trusted or fixed — name the owner.

## Eval signals

How you know it worked: (1) 100% of reads have an access path + owner + freshness; (2) 100% of writes are
classified; (3) every irreversible write is gated; (4) stale-source behavior is defined. An integration
with an assumed source or an ungated irreversible write **fails** — ground it and gate it.

## Output format

```markdown
## Data Integration — <agent>
| Source | Read/Write | Access path | Owner | Freshness | Class | Gate |
|---|---|---|---|---|---|---|
| <spec system> | read | API | spec team | daily | — | — |
| <spec system> | write | API | spec team | — | irrecoverable | human gate |
- Stale behavior: <degrade + flag>
- Next handoff: harness-builder
```

## Micro-decisions

The small judgment calls that serve the integration schema (authoritative-system model from the canonical JTBD key-signals):

- **Each source declares its authoritative system** — one field, one system of record. `[observed]`
- **Provenance travels with the data** so a value can be traced back. `[reported]`
- **Conflicts surface, not silently resolve** — the human sees which system disagreed. `[assumed: design]`

## Related skills

- data-integration-flow-mapping — proves data reality before this build
- mcp-integration-designer — the protocol the integration speaks
- ontology-graph-designer — the model the data maps to
- harness-builder — runs the agent over these sources
- Framework: long-horizon-execution — recoverable-vs-irreversible write gating
- Library: `optional companion skill: mcp-builder` — source/tool wiring patterns
- Reference: your project's live MCP integrations

- Governing library: [evidence discipline](../../../00_README/_frameworks/house-principles.md).
