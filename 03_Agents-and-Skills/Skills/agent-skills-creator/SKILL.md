---
name: agent-skills-creator
title: Route an agent-build need to the right stack module
status: stable
description: Thin router for the Execute-phase agent-build modules. Picks exactly one of prompt-designer, context-engineer, harness-builder, data-integration-designer, mcp-integration-designer, or ontology-graph-designer — not a 6-in-1 bundle, starting from the simplest pattern that works. Use when an agent or copilot must be built and you must choose which stack layer — prompt, context, harness, data, MCP, or ontology — to design first; when you want the simplest agentic pattern picked before building, or to decide whether the task even needs a full agent; when a subagent must be dispatched to exactly one agent-build capability; or whenever someone wants to build one layer at a time and asks where to begin — even if they never frame it as a routing decision.
metadata:
  phase: Execute
  duration: minutes (a routing + pattern decision)
  title: Route an agent-build need to the right stack module
  status: stable
  kind: router
  routes_to:
  - prompt-designer
  - context-engineer
  - harness-builder
  - data-integration-designer
  - mcp-integration-designer
  - ontology-graph-designer
  contract-exempt: Router — selects one agent-stack module; produces a routing decision and a pattern choice.
  when_to_load:
  - An agent must be built and one stack layer (prompt/context/harness/data/MCP/ontology) is the need
  - A subagent must be dispatched to exactly one agent-build capability
  applies-to: agent-build routing, pattern selection
---

# Agent-Skills Creator Router

**TL;DR:** Before building an agent, pick the simplest pattern that works, then route to the ONE stack
layer the moment needs — `prompt-designer`, `context-engineer`, `harness-builder`,
`data-integration-designer`, `mcp-integration-designer`, or `ontology-graph-designer` — so a caller
builds one layer at a time, not a 6-in-1 bundle.

## Overview

Routes an agent-build need to exactly one stack layer (prompt, context, harness, data, MCP, or ontology),
starting from the simplest pattern that works. It matters because loading all six layers at once defeats
atomicity and buries the one build decision that needs making now.

## When to use

- An agent must be built and you must choose which layer to work on next.
- A subagent must be dispatched to exactly one agent-build capability.

## When NOT to use

- The need is the human control surface — that is `hitl-interaction-designer`.
- The need is the eval — that is `agent-harness-eval-assist`.
- The data reality is unproven — go to `data-integration-flow-mapping` (Identify) first.

## Method (steps)

1. **Pick the simplest pattern (H6/H7).** Name the least-autonomous viable pattern (single call →
   workflow → agent); justify any escalation. Do not reach for a full agent by default.
2. **Name the layer needed.** Prompt, context, harness, data, MCP, or ontology.
3. **Route** to the one owning module and pass its full input contract, including existing upstream
  artifacts, data/source reality, constraints, token or latency budgets, and the question this layer
  must settle.
4. **Build one layer at a time and name the next handoff.** Do not load all six; name the ordered next
  layer without loading it. A context route normally hands to `harness-builder` after context rules,
  token budget, and state boundaries are approved.
5. **Record an in-scope pattern + route** with one valid traffic-light carrying owner, numeric trigger,
   expiry/revisit, and the set-aside alternative. A true route-away near miss abstains from all six
   stack modules, names the external owner, and carries no agent-build light.
6. **Ground the route in tagged evidence and numbers (evidence discipline) `[GATE]`.** The pattern +
   layer call cites at least three `[observed]` / `[reported]` / `[assumed]` claims and at least three
   concrete numbers (source count, coverage %, layer/step count) — so the route is measured, not asserted.

## Heuristics

- **H6 simplest-pattern `[GATE]`** — the least-autonomous viable pattern is chosen and justified.
- **H7 named-pattern `[GATE]`** — the agentic pattern is named (augmented-LLM / chaining / routing /
  parallelization / orchestrator-workers / evaluator-optimizer).
- **H18 traffic-light** — the pattern + route decision closes with one light.
- **H15 data-reality** — building is gated on data that actually exists.

## Data structure

The configurable schema — an agent mesh with a critic gate and an AI↔Human boundary:

```yaml
agents:
  - {id: AGT-1, role: <>, output: <>, confidence: 0-100}
critic_gate: {pass: approve-available, flag: approve-blocked-until-verify-or-override}
boundary: [{decision: <>, agent: scores|maps|none, human_owner: <>}]
autonomy: L1            # recommend; human commits; no auto-execute of irreversible actions
```

## HITL configuration

- **Human role:** the agent owner / eng lead. **Decides:** the pattern and which layer to build next.
  **Agent role:** recommends the simplest pattern + the route; the human commits. **Override / default
  autonomy:** default = recommend-pattern-and-route (level 1); the human may escalate/de-escalate the
  pattern or re-order layers. The pattern choice is a human-ratified call.

## Worked example

Need: *"Build the spec-impact agent for the action-bearing alert."* (de-identified CPG/beverage
operator). Pattern: **routing + chaining** (classify the spec change, then chain impact → action),
justified because the task pre-decomposes — not a free-roaming agent (H6). Route order:
`ontology-graph-designer` (the supplier/material/spec model) → `data-integration-designer` (the source
feeds) → `context-engineer` → `prompt-designer` → `mcp-integration-designer` → `harness-builder`. 🟢
Pattern + route logged: owner = eng lead; one layer at a time.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "Just build a full autonomous agent" | Autonomy is a cost, not a goal; pick the simplest pattern that works and justify any escalation. |
| "Load all six layers so nothing's missed" | Bundling the whole stack defeats atomicity; route to one layer per step. |
| "We can wire the data later" | An agent over data that doesn't exist is fiction; gate the build on confirmed data reality first. |
| "It's an agent, that's pattern enough" | "It's an agent" hides the design; name the specific pattern (chaining, routing, orchestrator-workers). |

## Red Flags

- A full agent chosen by default with no simplest-pattern justification
- All six stack modules loaded at once instead of one per step
- A route fired before `data-integration-flow-mapping` confirmed the data
- The routing decision names no agentic pattern

## Verification

- [ ] Exactly 1 stack layer is routed per step — count the modules loaded
- [ ] A named pattern carries a simplest-pattern justification — grep the decision for the pattern name
- [ ] The route is gated on confirmed data reality, not assumed sources
- [ ] The routing decision closes with one traffic-light
- [ ] The in-scope light is valid; a route-away abstains and carries no agent-build light
- [ ] Existing prompt/context artifacts and token/latency budgets are passed when relevant; the next handoff is named
- [ ] The route cites ≥3 `[observed]`/`[reported]`/`[assumed]` claims and ≥3 concrete numbers (grep the decision)

## Failure modes

- **Reaching for a full agent by default.** Autonomy is a cost, not a goal — pick the simplest pattern
  that works and justify any escalation.
- **Bundling all six layers.** Loading the whole stack defeats atomicity — route to one layer per step.
- **Building before data reality.** An agent over data that isn't there is fiction — gate on
  `data-integration-flow-mapping` first.
- **Unnamed pattern.** "It's an agent" hides the design — name the specific pattern.

## Eval signals

How you know it worked: (1) a named pattern is chosen with a simplest-pattern justification; (2) exactly
1 layer routed per step; (3) the route is gated on confirmed data reality; (4) the decision carries one
light. A route that names no pattern, or bundles layers, **fails** — re-route.

## Output format

```markdown
## Agent-Build Route — <agent>
- Pattern: <named> — justification: <why simplest that works>
- Layer: prompt | context | harness | data | mcp | ontology
- Module: <slug>  ·  Input contract passed: <…>
- Decision: 🟢/🟡/🔴
```

## Micro-decisions

The small judgment calls that serve the agent-mesh schema (structure from the SFO synthetic-field-ops agent spec):

- **A dedicated critic agent, not an inline self-check** — citation verification is isolated so a FLAG can hard-gate the human Approve. `[reported]`
- **Confidence is 0–100 + rationale, never a bare number** — the human needs the why to verify. `[observed]`
- **No auto-execute of irreversible actions** — the agent recommends; a named human commits. `[reported]`

## Related skills

- prompt-designer · context-engineer · harness-builder · data-integration-designer · mcp-integration-designer · ontology-graph-designer — the layers
- hitl-interaction-designer — the human control surface for the agent
- agent-harness-eval-assist — the eval the harness runs
- Template: `../../references/templates/2-3-Design_PRD.template.md` — the spec the agent build inherits
- Framework: long-horizon-execution — simplest-pattern + eval-gated build
- Library: `optional companion skill: mcp-builder` — the MCP server build method
