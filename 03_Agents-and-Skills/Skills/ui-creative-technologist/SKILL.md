---
name: ui-creative-technologist
title: Realize an approved journey as a traced prototype
status: stable
description: Generate a realistic, testable UI prototype from an approved spec, traced information architecture, concept, and design tokens. Select the interaction model that best serves the approved journey instead of imposing one shell; annotate routes and components with canonical requirement, interaction, and state IDs; expose a user-facing activity summary, rationale, evidence, confidence, and uncertainty rather than private reasoning. Build to a recoverable scratch branch, never auto-merge, and route behavior gaps back as spec change proposals. Use when an approved product-behavior contract and IA are ready for realistic prototyping in Execute.
metadata:
  phase: Execute
  duration: 1-3 days
  title: Realize an approved journey as a traced prototype
  status: stable
  kind: module
  single_responsibility: Generate a realistic prototype that realizes approved product behavior and states.
  when_to_load:
  - An approved spec, IA, concept, and design tokens exist
  - A realistic facade is needed to test the approved journey
  done_when:
  - The selected interaction model is justified by the approved journey and active P0 requirements
  - Routes/components declare implemented `REQ-*`, `UX-*`, and `STATE-*` IDs with no silent omissions
  - Behavior absent from the approved spec is recorded as a change proposal, not implemented
  - The prototype is realistic, recoverable, and generated to a scratch branch; merge remains human-gated
  applies-to: UI prototyping, creative technology, front-end generation
  subagent:
    dispatch_as: ui-creative-tech-subagent
    reads: approved _spec.md + content hash + traced IA + concept + design tokens
    emits: a traced prototype + conformance manifest on a scratch branch
    handoff_to: prototype-qa
---

# UI Creative Technologist

**TL;DR:** Select the interaction model that best serves the approved journey, realize every active P0
behavior and required state with realistic content, and emit a traceable prototype on a scratch branch.

## Authority

`_spec.md` owns approved product behavior. The PRD owns release planning. IA owns task/state structure.
This skill realizes those decisions; it does not invent new user outcomes. Record the approved spec ID,
version, and content hash before generating. A stale hash or behavior gap blocks implementation and becomes
a change proposal returned to `spec-driven-development`.

## Overview

Turns an approved behavior contract and traced IA into the smallest realistic prototype that can test
the selected journey. The skill protects product intent by making the interaction-model choice explicit,
preserving canonical IDs through routes and states, and separating user-facing transparency from private
reasoning. It generates recoverably; it never treats prototype polish as permission to change behavior.

## When to use

- The approved spec hash, traced IA, concept, and design tokens are available.
- A realistic prototype is needed to test one approved journey or P0 behavior.

## When NOT to use

- The behavior contract is draft, stale, or contradictory — return to `spec-driven-development`.
- The IA has orphan nodes or missing required states — return to `information-architecture-designer`.
- The task is QA of an existing prototype — use `prototype-qa`.

## Method

1. **Load the approved contract (H13).** Read the active P0 `REQ-*`, relevant `JNY-*`, `UX-*`, required
   `STATE-*`, `AC-*`, guardrails, and the approved content hash.
2. **Choose the interaction model from the job (H5).** Select a task-focused card, queue, form, monitor,
   direct-manipulation surface, conversational experience, or another justified model. A conversational
   pattern is appropriate for conversational investigation; it is not mandatory for queues, forms,
   monitoring, or direct-manipulation work.
3. **State the rationale.** Link the selected model to the approved journey steps and requirements.
   Do not choose a shell because it is fashionable or because the product uses AI.
4. **Realize the traced IA (H16).** Every route/component names the `IA-*`, `REQ-*`, `UX-*`, and `STATE-*`
   IDs it implements. Model recovery paths and permission/error states, not only the happy path.
5. **Show useful transparency.** Present a user-facing activity summary, rationale, attributed evidence,
   confidence, and uncertainty appropriate to the task. Never expose private internal reasoning.
6. **Keep human commitment explicit (H13 `[GATE]`).** Recommendations name an owner; irreversible or sending actions
   remain behind human approval, override, or escalation with rationale and audit evidence.
7. **Build realistically and recoverably.** Use realistic content on the path under test, generate to a
   scratch branch, and never auto-merge.
8. **Emit conformance.** If any active P0 requirement or required state is neither implemented nor
   PRD-deferred, fail the build note. Produce the manifest consumed by `check_execute_conformance.py`: approved spec
   hash, interaction model/rationale, IA nodes/actions, implemented IDs, deferred IDs with PRD rationale,
   state/recovery coverage, activity summary, and orphan report.

## Interaction Selection

| Journey need | Candidate model |
|---|---|
| Review one bounded case and decide | Task-focused card or form |
| Triage many comparable items | Queue/table with detail |
| Observe changing conditions | Monitor with drill-down |
| Manipulate spatial/visual objects | Direct manipulation |
| Ask exploratory questions and refine | Conversational |

This table is a prompt for judgment, not a universal template. The design lead approves the model.

## Heuristics

- **H5 journey-fit `[GATE]`** — interaction model follows the approved job and journey, not an AI trend.
- **H13 human-commit boundary** — irreversible and sending actions remain recommend-only until approval.
- **H16 state completeness** — every required state and recovery path remains visible in the realization.
- **H17 evidence transparency** — users see rationale, attributed evidence, confidence, and uncertainty.

## HITL Configuration

- **Human role:** design lead approves interaction-model choice and test readiness; merge remains a
  separate human gate.
- **Agent role:** generates and recommends on a scratch branch.
- **Default autonomy:** recoverable generation only; no automatic merge or irreversible action.

## Worked example

A case-review journey contains `JNY-030: Review → Decide`, one active `REQ-030`, and one success state.
The design lead selects a task-focused card rather than a chat shell `[observed]`: one attributed action
is adjacent to its evidence, confirmation remains human-owned, and the route declares `REQ-030`, `UX-030`,
and `STATE-030`. The conformance checker reports `0` orphan P0 requirements and `0` missing states, so the
prototype stays on `prototype/case-review` and proceeds to QA without merging.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "Every AI product should be conversational" | A queue, form, monitor, or direct-manipulation surface may fit the approved journey better; justify the model. |
| "We can add one useful action while prototyping" | New behavior is a spec change proposal, not prototype discretion. |
| "Error and permission states can come later" | Silent state omission breaks the approved contract; realize or explicitly defer each required state. |
| "Users need to see the model's reasoning" | Show a user-facing rationale and evidence, never private internal reasoning. |
| "It is only a prototype, so main is fine" | Recoverability is part of the test contract; generate on a scratch branch and gate merge. |

## Red Flags

- Interaction model chosen without a journey or requirement rationale.
- Route or component with no declared `REQ-*`, `UX-*`, or `STATE-*` coverage.
- Required error, permission, empty, or recovery state silently omitted.
- User-facing action absent from the approved spec and not recorded as a change proposal.
- Private reasoning exposed instead of a bounded activity summary and evidence.
- Prototype generated or merged directly onto main without a human gate.

## Verification

- [ ] Approved spec ID/version/hash are current.
- [ ] Interaction model has a journey/requirement rationale.
- [ ] Every active P0 `REQ-*` and required `STATE-*` is implemented or explicitly deferred in the PRD.
- [ ] Routes/components declare `REQ-*`, `UX-*`, and `STATE-*` coverage.
- [ ] Recovery paths land in declared states.
- [ ] User-facing activity summary includes rationale, evidence, confidence, and uncertainty where relevant.
- [ ] No behavior absent from `_spec.md` was implemented.
- [ ] Realistic content is used on the tested path; scratch branch and no-auto-merge controls hold.
- [ ] `check_execute_conformance.py` returns no findings.
- [ ] The output ends with `Next handoff: prototype-qa`; when upstream gaps block generation, name the same handoff as conditional on a traced scratch-branch prototype becoming available

## Eval signals

The prototype passes only when `100%` of active P0 requirements and required states are implemented or
explicitly PRD-deferred, the orphan report contains `0` nodes/P0 requirements/states, and the approved
spec hash matches. Any stale hash, unapproved behavior, missing required state, or non-empty orphan list
fails the conformance gate.

## Output Format

```yaml
execute_conformance:
  spec_ref: {id: SPEC-<slug>, version: <integer>, content_hash: sha256:<approved hash>}
  interaction_model: {kind: <selected model>, rationale: <journey/requirement reason>, journeys: [JNY-...]}
  ia:
    nodes: [{id: IA-001, label: <canonical>, journeys: [JNY-...], journey_step: <step>, requirements: [REQ-...], state_destinations: [STATE-...]}]
    actions: [{id: ACTION-001, node: IA-001, requirement: REQ-001, acceptance: [AC-001], destination: STATE-001}]
    recovery_paths: [{from: STATE-ERROR, to: STATE-READY}]
  prototype:
    routes: [{id: ROUTE-001, node: IA-001, requirements: [REQ-...], interactions: [UX-...], states: [STATE-...]}]
    deferred: [{id: REQ-..., rationale: <PRD-approved deferral>}]
    activity_summary: {rationale: <>, evidence: [EVID-...], confidence: <>, uncertainty: <>}
  orphan_report: {nodes: [], p0_requirements: [], required_states: []}
   next_handoff: prototype-qa
```

## Failure Modes

- **Universal shell.** One model is imposed regardless of the journey — compare candidate models and select from the approved task.
- **Behavior drift.** An outcome absent from the spec appears — stop implementation and file a change proposal.
- **Silent state omission.** Error, permission, empty, or recovery behavior disappears — restore it or record an approved deferral.
- **Opaque automation.** Evidence or uncertainty is hidden — add the bounded activity summary and attributed proof.
- **Unsafe execution.** An irreversible action runs without commitment — disable it until a named human approves.
- **Irrecoverable generation.** Work lands on main — move it to a scratch branch and require review before merge.

## Micro-decisions

- **Interaction model** — choose the pattern that minimizes friction for the approved journey. `[observed]`
- **Transparency depth** — show enough evidence and uncertainty for the user's decision, not internal reasoning. `[reported]`
- **Deferral boundary** — only the PRD can defer an approved P0 requirement or required state. `[assumed: governance]`

## Related Skills

- information-architecture-designer — supplies traced task/state structure and the orphan report
- prototype-qa — checks the generated prototype against canonical acceptance and state IDs
- diff-reviewer — reviews the change before gated merge
- figma-mcp-harness — supplies design tokens and component references
- Framework: ai-powered-workflows — prompt-to-prototype and code-to-canvas fluency
- Library: `optional companion skill: frontend-design` and `web-artifacts-builder`

- Governing library: [evidence discipline](../../../00_README/_frameworks/house-principles.md).
