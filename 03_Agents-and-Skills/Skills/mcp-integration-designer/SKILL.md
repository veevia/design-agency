---
name: mcp-integration-designer
title: Design an agent's tools as well-formed MCP contracts
status: stable
description: Design an agent's tools as Model Context Protocol contracts — typed inputs, clear descriptions, example calls, edge cases, and explicit boundaries between sibling tools — mistake-proofed by construction. The single-job split-out from agent-skills-creator. Use when an agent needs its tools exposed as MCP contracts with typed inputs and sibling boundaries, or its tools are ambiguous and it keeps misusing them; when someone asks to spec typed args and example calls for a tool, mistake-proof tool inputs with enums and absolute paths, draw the boundary so the agent can't call the wrong sibling, or design the agent-computer interface properly — even phrased as "the agent keeps misfiring on its tools" without naming MCP.
metadata:
  phase: Execute
  duration: 1-2 days
  title: Design an agent's tools as well-formed MCP contracts
  status: stable
  kind: module
  single_responsibility: Design an agent's tools as typed, mistake-proofed MCP contracts.
  when_to_load:
  - An agent needs tools exposed as MCP contracts with typed inputs and boundaries
  - Existing tools are ambiguous and the agent misuses them
  done_when:
  - Each tool has a clear description, typed inputs, an example call, and named edge cases
  - Sibling tools have explicit boundaries (when to use this one vs that one)
  - Inputs are mistake-proofed (enums, absolute paths, validated args)
  applies-to: MCP tools, tool contracts, ACI design
  subagent:
    dispatch_as: mcp-integration-subagent
    reads: the agent task + data-integration spec
    emits: MCP tool contracts (typed, exampled, bounded)
    handoff_to: harness-builder
---

# MCP Integration Designer

**TL;DR:** Expose the agent's tools as MCP contracts with typed inputs, clear descriptions, example
calls, edge cases, and explicit sibling boundaries — mistake-proofed so the agent can't misuse them —
because the agent-computer interface deserves as much care as the human one.

## Overview

Designs an agent's tools as MCP contracts with typed inputs, descriptions, example calls, edge cases, and
explicit sibling boundaries — mistake-proofed so the agent can't misuse them. It matters because the
agent-computer interface, left ambiguous, is the number-one cause of tool misuse.

## When to use

- An agent needs its tools exposed as well-formed MCP contracts.
- An agent misuses ambiguous tools and the contracts need tightening.

## When NOT to use

- The data sources themselves are the need — that is `data-integration-designer`.
- The prompt is the need — that is `prompt-designer`.
- You need to run the tools — that is `harness-builder`.

## Method (steps)

1. **List the tools** the agent's pattern needs — no more (every extra tool is a misuse risk).
2. **Write each contract (H8).** Clear description (what + when), typed inputs, return shape.
3. **Add an example call.** A concrete input→output for each tool, including a tricky case.
4. **Name edge cases.** Empty results, errors, rate limits — and what the agent should do.
5. **Draw sibling boundaries.** State explicitly when to use this tool vs a similar one (the #1 cause of
   misuse).
6. **Mistake-proof inputs (H9).** Enums, absolute paths, validated args; *if a tool acts irreversibly,
   don't expose it — expose a `propose` and gate the write.* Hand off to `harness-builder`.
7. **Ground each boundary in evidence `[GATE]`.** Tag why each tool, enum, and sibling boundary exists —
   `observed` (a real misuse seen in traces), `reported` (an eng said it), or `assumed` (a hypothesis to
   test in the harness) — carry **≥3 evidence-tagged grounds** so the contract is defensible, not
   decorative.

## Heuristics

- **H8 tool ergonomics (ACI) `[GATE]`** — every tool has description, types, example, edge cases, boundaries.
- **H9 poka-yoke** — inputs are enums/validated/absolute so common mistakes are hard.
- **H7 named-pattern** — the toolset fits the chosen pattern, no orphan tools.
- **H13 recoverable-vs-irrecoverable** — tools that act irreversibly are marked and gated.

## HITL configuration

- **Human role:** the eng lead. **Decides:** approves the tool surface and any tool that acts
  irreversibly. **Agent role:** designs and **recommends** the contracts; the human ratifies the surface.
  **Override / default autonomy:** default = read/query tools auto, action tools gated (level 1); the
  human may enable an action tool behind a confirmation. Irreversible-action tools always carry a gate.

## Worked example

Agent (de-identified CPG/beverage operator): spec-impact. Tools: `get_material(material_id)` →
`{material, specs[]}` (typed; example `get_material("M-1042")`); `find_affected(change, scope: enum
[ingredient|packaging|both])` → `affected[]` (edge case: empty → return `[]`, not an error);
`propose_action(material_id, action: enum)` → draft only (**irreversible sibling** `write_spec` is NOT
exposed to the agent — write-back is a gated human step). Boundary stated: use `find_affected` for impact,
never `get_material` in a loop. Poka-yoke: `scope`/`action` enums; `material_id` validated. 🟢 Handed to
harness.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "The description explains the tool well enough" | A described-but-unexampled tool gets called wrong; add a concrete input→output example. |
| "Two similar tools, the agent will figure it out" | Sibling tools with no boundary cause misuse; state explicitly when to use each. |
| "String arguments are flexible" | Free-form string args invite malformed calls; use enums, validated, absolute-path inputs. |
| "Give the agent the real write tool" | Exposing a real irreversible tool risks an un-undoable action; expose only `propose` and gate the write. |

## Red Flags

- A tool with a description but no example call
- Two sibling tools with no stated usage boundary
- Free-form string args where an enum would fit
- An irreversible action tool exposed un-gated to the agent

## Verification

- [ ] Every tool has a description, typed inputs, an example call, and edge cases
- [ ] Sibling boundaries are stated — grep each contract for the "use vs" rule
- [ ] Inputs are mistake-proofed with enums or validation, verified per arg
- [ ] 0 irreversible tools are exposed un-gated — confirm only `propose` is reachable
- [ ] Each tool/boundary choice is evidence-tagged (`observed`/`reported`/`assumed`) — ≥3 grounds
- [ ] The contract names one accountable tool-surface owner, defines rate-limit/retry behavior for every remote sibling, and ends with `Next handoff: harness-builder`

## Failure modes

- **Tool with no example.** A described-but-unexampled tool gets called wrong — add a concrete input→
  output.
- **Ambiguous siblings.** Two similar tools with no boundary cause misuse — state when to use each.
- **Free-form args.** String args invite malformed calls — use enums, validated, absolute-path inputs.
- **Exposing an irreversible tool.** Giving the agent a real write tool risks an un-undoable action —
  keep write-back a gated human step, expose only `propose`.

## Eval signals

How you know it worked: (1) every tool has description + types + example + edge cases; (2) sibling
boundaries are stated; (3) inputs are mistake-proofed (enums/validated); (4) no irreversible tool is
exposed un-gated. A tool with free-form args and no example **fails** — type it and example it.

## Output format

```markdown
## MCP Tools — <agent>
- tool: <name>(<typed args, enums>) → <return shape>
  - description: <what + when>  ·  owner: <accountable role>  ·  example: <in→out>  ·  edge: <empty/error/rate-limit → retry/backoff or stop>
  - boundary: use vs <sibling> when <…>  ·  poka-yoke: <enums/validated>
- irreversible tools: <gated / not exposed>
- Next handoff: harness-builder
```

## Micro-decisions

The small judgment calls that serve the integration schema:

- **Each tool declares inputs / outputs / side-effects** — the contract is explicit. `[observed]`
- **A destructive action requires human confirmation** — no silent irreversible calls. `[reported]`
- **Errors return a reason the agent can act on**, not a bare failure. `[assumed: design]`

## Related skills

- data-integration-designer — the sources the tools reach
- prompt-designer — the prompt that calls these tools
- harness-builder — runs the agent with these tools
- hitl-interaction-designer — designs the gate on action tools
- Framework: ai-powered-workflows — MCP design-to-code, structured tool context
- Library: `optional companion skill: mcp-builder` — the canonical MCP server build method
- Reference: your project's live MCP servers to model the contracts on

- Governing library: [evidence discipline](../../../00_README/_frameworks/house-principles.md).
