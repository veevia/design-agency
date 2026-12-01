---
name: prompt-designer
title: Design an agent's prompt with role, constraints, and examples
status: stable
description: Design one agent's prompt — role, task, constraints, output contract, and worked examples — tuned to the named pattern and mistake-proofed against common failures. The single-job split-out from agent-skills-creator. De-identified by construction. Use when an agent's pattern is chosen and its prompt must be written or tightened, or a prompt is producing inconsistent output and needs constraints plus examples; when someone asks to write the system prompt with role and a typed output contract, add a refusal/needs_review fallback and always/never constraints, give it a worked example and a list of what NOT to do, or make the prompt return the same output every run — even phrased as "the agent invents answers" without naming prompt design.
metadata:
  phase: Execute
  duration: 0.5-1 day
  title: Design an agent's prompt with role, constraints, and examples
  status: stable
  kind: module
  single_responsibility: Design one agent's prompt with role, constraints, output contract, and examples.
  when_to_load:
  - An agent's pattern is chosen and its prompt must be written or tightened
  - A prompt is producing inconsistent output and needs constraints + examples
  done_when:
  - The prompt states role, task, explicit constraints, and an output contract
  - It carries >=1 worked example (input → expected output) and names what NOT to do
  - It is mistake-proofed (enums/required fields) so common errors are structurally hard
  applies-to: prompt design, instruction authoring
  subagent:
    dispatch_as: prompt-designer-subagent
    reads: the chosen pattern + task + output contract + context spec
    emits: a prompt spec (role, constraints, examples, output contract)
    handoff_to: harness-builder
---

# Prompt Designer

**TL;DR:** Write the agent's prompt as role + task + explicit constraints + an output contract + worked
examples, mistake-proofed so the common errors are structurally hard — so the agent behaves the same way
every run.

## Overview

Writes an agent's prompt as role + task + explicit constraints + a typed output contract + worked
examples, mistake-proofed so common errors are structurally hard. It matters because a prompt with
free-form output and no refusal path invents answers and breaks downstream parsing.

## When to use

- The pattern is chosen and the agent's prompt must be authored or tightened.
- Output is inconsistent and the prompt needs constraints and examples.

## When NOT to use

- What the agent remembers between steps is the question — that is `context-engineer`.
- The agent's tools are the need — that is `mcp-integration-designer`.
- You need to run and score it — that is `harness-builder` / `agent-harness-eval-assist`.

## Method (steps)

1. **State the role + task (H7).** One clear role, one task, scoped to the pattern (don't ask a routing
   prompt to also plan).
2. **List explicit constraints.** What it must always/never do; the safety boundaries.
3. **Define the output contract (H8).** The exact shape of the output (fields, format) so downstream
   parsing is deterministic.
4. **Add worked examples.** ≥1 input→expected-output pair, including a tricky case and a refusal case.
5. **Mistake-proof it (poka-yoke, H9).** Require enums/typed fields; forbid free-form where a list will
   do; *if the model is unsure, return `needs_review` rather than guess.*
6. **Tie to the eval.** The output contract matches what `agent-harness-eval-assist` scores. Hand off to
   `harness-builder`.
7. **Ground every constraint in evidence `[GATE]`.** Each always/never constraint and refusal path
   traces to *why* it exists — tag the ground `observed` (seen in a run), `reported` (a stakeholder said
   it), or `assumed` (a hypothesis to test). The spec carries **≥3 evidence-tagged grounds** so the
   constraints are defensible, not decorative; an `assumed` ground names the test that will retire it.

## Heuristics

- **H8 tool ergonomics `[GATE]`** — the prompt's output contract is typed and exampled.
- **H9 poka-yoke** — common mistakes are made structurally hard (enums, required fields, fallback).
- **H7 named-pattern** — the prompt embodies the chosen pattern, stated.
- **H16 context/state discipline** — the prompt states what context it expects and ignores the rest.

## HITL configuration

- **Human role:** the agent owner. **Decides:** approves the prompt before it runs on real data.
  **Agent role:** drafts and **recommends** the prompt; the human ratifies. **Override / default
  autonomy:** default = draft-and-recommend (level 1); the human may tighten constraints or add a
  refusal case. A prompt that can trigger an irreversible action is gated to human approval each release.

## Worked example

Agent (de-identified CPG/beverage operator): spec-impact. Role: *"classify a spec change and emit its
downstream impact"*. Constraints: never invent an affected material; if a required field is missing,
return `needs_review` not a guess. Output contract: `{change_type: enum, affected[]: {entity, reason,
evidence_ref}, required_action: enum, confidence: 0-1}`. Example: input "allergen threshold lowered" →
output with `change_type=regulatory`, two affected ingredient specs, `required_action=re-test`. Refusal
example: missing source → `needs_review`. Mistake-proofed: `change_type`/`required_action` are enums;
`evidence_ref` required. 🟢 Handed to harness.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "Let the model just write the answer in prose" | Free-form output breaks downstream parsing; define a typed output contract with enums. |
| "If it's unsure it'll do its best" | A prompt with no "if unsure" path invents answers; add a needs_review fallback. |
| "One prompt can classify and plan" | One prompt doing two jobs blurs behavior; scope it to the pattern's single job. |
| "A happy-path example is enough" | Examples of only the happy path fail at the edges; include a tricky and a refusal case. |

## Red Flags

- A prompt emitting free-form prose where a typed contract belongs
- No needs_review or "if unsure" fallback stated
- One prompt covering two jobs (e.g. classify and plan)
- Worked examples covering only the happy path

## Verification

- [ ] The output contract is typed with enums or required fields
- [ ] ≥1 worked example plus a refusal example are present — grep for needs_review
- [ ] A fallback ("if unsure → needs_review") is stated explicitly
- [ ] The output contract matches the eval's expected shape, verified against the golden set
- [ ] Each constraint/refusal is grounded with an `observed`/`reported`/`assumed` tag — ≥3 grounds total

## Failure modes

- **Free-form where structure belongs.** Prose output breaks downstream parsing — define a typed output
  contract with enums.
- **No refusal path.** A prompt with no "if unsure" invents answers — add the `needs_review` fallback.
- **Role creep.** One prompt doing classification AND planning blurs behavior — scope to the pattern's
  one job.
- **Examples only of the happy path.** Without a tricky/refusal example the agent fails at the edges —
  include both.

## Eval signals

How you know it worked: (1) the output contract is typed (enums/required fields); (2) ≥1 worked example
plus a refusal example exist; (3) a fallback ("if unsure") is stated; (4) the contract matches the eval's
expected shape. A prompt with free-form output and no refusal path **fails** — add structure and a
fallback.

## Output format

```markdown
## Prompt Spec — <agent>
- Role / task: <…>  ·  Pattern: <named>
- Constraints (always/never): <…>
- Output contract: { <typed fields, enums> }
- Examples: happy <in→out> · tricky <in→out> · refusal <in→needs_review>
- Poka-yoke: <enums, required fields, fallback>
```

## Micro-decisions

The small judgment calls that serve the prompt schema:

- **Each prompt states its role, inputs, and output contract** — not a vibe. `[observed]`
- **Failure modes carry a corrective** — what to do when the model is uncertain. `[reported]`
- **The prompt is tested against a golden set**, not eyeballed once. `[assumed: method]`

## Related skills

- context-engineer — what the prompt's context window holds
- harness-builder — runs the prompt against the eval
- mcp-integration-designer — the tools the prompt may call
- agent-harness-eval-assist — scores the prompt's output contract
- Template: `../../references/templates/2-3-Design_PRD.template.md` — the spec the prompt implements
- Framework: ai-powered-workflows — structured output + tool fluency
- Library: `optional companion skill: mcp-builder` · `skill-creator` — prompt/skill authoring craft
