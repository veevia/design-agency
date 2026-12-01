---
name: spec-driven-development
title: Write a product spec that drives the end-to-end build before any code
status: stable
description: Write the `_spec.md` that drives an end-to-end feature or agentic product before code starts. Use when no product spec exists, the team lacks an agreed input/output contract, work spans Understand through Ship, or one gated source of truth is needed for evaluation. Conclude the spec from persona archetypes and problem classes; define objective, input and output schemas, coverage matrix, agents, guardrails, Always / Ask first / Never boundaries, and a checkable decision gate between every stage. This is the people×problem product contract for the whole pipeline, not a PRD, implementation task, test-first coding pass, or individual agent-skill authoring job. De-identified.
metadata:
  phase: Identify
  duration: 30-90 min
  title: Write a product spec that drives the end-to-end build before any code
  status: stable
  kind: module
  single_responsibility: Author the product spec (I/O schemas + artifacts + gates) that drives the E2E.
  when_to_load:
  - A new feature or agentic product is starting and no spec exists yet
  - The work spans multiple stages and needs an agreed input/output contract + decision gates
  done_when:
  - The spec is concluded from a persona×problem map — every primary archetype + top problem is served
  - The spec names an objective, an input schema, an output schema (the artifacts), agents, guardrails, and boundaries
  - Every spec element traces to an archetype or problem (coverage matrix), and every stage has a checkable decision gate
  - A human has reviewed and approved the spec; it is saved as the run's `_spec.md`
  applies-to: spec-driven development, product specs, I/O contracts, stage gates, decision points
  subagent:
    dispatch_as: spec-driven-subagent
    reads: the brief + the use case + the canonical artifact templates
    emits: a `_spec.md` (objective + I/O schemas + artifacts + boundaries + per-stage gates)
    handoff_to: prd-author
---

# Spec-driven development

**TL;DR:** Before building, **conclude the spec from the people and problems** — the objective, the
persona×problem **coverage** it must serve, the **input schema**, the **output schema** (the artifacts that
are the contract), the **agents + guardrails** derived from the problems, the boundaries (Always / Ask first
/ Never), and the **decision gate** between every stage — then keep that spec the single source of truth the
whole end-to-end engagement is evaluated against. A spec built for one archetype is a partial spec.

## Overview

A spec forces clarity *before* code: it makes the inputs, the outputs, and the gates explicit so the
end-to-end run is navigable and the eval has real decision points to check. Critically, a good spec is
**concluded from the research** — the persona archetypes and problem classes it must serve — not invented
from the brief; every boundary, agent and guardrail **traces** to a person or a problem. It matters because
an agentic product that starts from "just build it" has no contract to verify against, and one built for a
single archetype silently mis-serves the rest — the spec is what turns a vibe into a gated, evaluable,
*covering* pipeline.

## When to use

- A new feature, agentic product, or significant change is starting and no spec exists.
- The work spans the Understand → Ship lifecycle and needs an agreed I/O contract + gates.

## When NOT to use

- A trivial change with obvious acceptance criteria — a two-line spec is enough.
- The detailed release spec — that is `prd-author` (this skill frames the E2E contract the PRD sits in).
- Recording a single decision — that is `design-decision-articulator`.

## Method (steps)

1. **State the objective and the boundaries (H17).** One sentence on what this builds and why; then the
   three-tier boundary — **Always do / Ask first / Never do**. *If a boundary is missing, the agent will
   improvise past it — write all three tiers.*
2. **Conclude from the people and problems, not the brief (H-cover).** Before the I/O schema, list the
   **persona archetypes** the spec must serve and the **problem classes** it must address (from the research
   synthesis). The spec is *concluded from* this map. *If a primary archetype or a top problem isn't served
   by the spec, the spec is partial — finish the map first.*
3. **Define the input schema.** Name every input the pipeline consumes (the brief, the data sources, the
   evidence) with its shape — so a stage knows exactly what it receives.
4. **Define the output schema — the artifacts are the contract.** List the key design artifacts each stage
   emits (research report → persona → JTBD → journey → problem frame → POV → PRD → design system → agent
   spec → prototype → tests → launch) and the decision points each must carry.
5. **Derive the agents and guardrails from the problems (H-cover).** Each agent answers a problem class;
   each guardrail enforces a boundary an archetype needs. Name them in the spec so the build and the eval
   share one list.
6. **Set a decision gate per stage `[GATE]` (H13).** For each stage, write what must be true to advance —
   the checkable condition the eval asserts. *If a gate can't be checked by a test or a marker, rewrite it
   until it can.*
7. **Trace every spec element to evidence (H-cover) `[GATE]`.** Build the coverage matrix: every boundary,
   input, agent, guardrail and gate maps to ≥1 archetype or problem class. *A spec element with no trace is
   scope creep; an archetype or problem with no spec element is a gap — close both before sign-off.*
8. **Make it human-reviewed and living.** A named human approves the spec; *when a requirement changes,
   update the spec first*, then the build — the spec never goes stale silently.
9. **Save and hand off.** Save as the run's `_spec.md`; hand off to `prd-author` for the release detail.

## Heuristics

- **H-cover conclude-from-coverage `[GATE]`** — the spec is concluded from the persona×problem map; every
  spec element traces to an archetype or a problem, and every primary archetype + top problem is served.
- **H13 gate-every-stage `[GATE]`** — no stage advances without a checkable decision gate.
- **H17 boundaries-first** — Always / Ask first / Never is written before any build starts.
- **H8 contract-not-vibe** — inputs and outputs are schemas, not adjectives.
- **H5 human-approved** — a named human signs off the spec before code.

## Authority model

`_spec.md` is the only authority for approved product behavior, experience boundaries, acceptance,
measurement, and stage gates. The PRD may own release context, priority, dependencies, rollout, and
rollback; design artifacts may realize approved `UX-*` and `STATE-*` items; technical plans may choose
architecture and implementation. None may silently redefine a user outcome or acceptance behavior. A
downstream conflict emits a change proposal and blocks the affected item until the named approver updates
and re-approves `_spec.md`.

Declare that local contract under `spec.authority` exactly as shown below. The Slice FDE075-100 checker
validates this declaration only; it does not pretend to inspect later PRDs, designs, plans, or tests before
those artifacts exist.

## Data structure

The run's `_spec.md` is raw `.yaml` / `.yml`, or Markdown containing exactly one fenced `yaml` contract.
Entity IDs are stable and unique: `EVID-*`, `JTBD-*`, `JNY-*`, `DD-*`, `REQ-*`, `UX-*`, `STATE-*`,
`AC-*`, `TEST-*`, `METRIC-*`, and `GATE-*`. Wording may change without changing an ID; removed behavior is
retired in the change record, never deleted and reused.

```yaml
spec:
  metadata:
    id: SPEC-<slug>
    version: <positive integer>
    status: draft | approved | superseded
    owner: <named human>
    approved_by: <named human or null>
    approved_at: <ISO date or null>
    supersedes: <previous integer version or null>
    content_hash: <sha256:... after approval, otherwise null>
  authority:
    product_behavior: _spec.md
    downstream_changes: change-proposal
    technical_plans: implementation-only
  objective:
    outcome: <one observable user outcome>
    evidence: [EVID-...]
    metrics: [METRIC-...]
  evidence:
    - id: EVID-001
      class: observed | reported | assumed
      source: <path or attributed source for observed/reported evidence>
      owner: <required for assumed evidence>
      validation_trigger: <required for assumed evidence>
      expiry: <required for assumed evidence>
  jobs:
    - { id: JTBD-001, statement: <when/want/so-that job>, evidence: [EVID-...] }
  journeys:
    - { id: JNY-001, job: JTBD-001, archetype: A1, steps: [<step>], evidence: [EVID-...] }
  serves:
    archetypes: [{ id: A1, archetype: <essence>, primary: true }, ...]
    problem_classes: [{ id: PC1, problem: <class>, felt_by: [A1, ...] }, ...]
    jobs: [JTBD-...]
    journeys: [JNY-...]
  boundaries:
    always: [<rule>, ...]
    ask_first: [<rule>, ...]
    never: [<rule>, ...]
  inputs:
    - { name: <source>, shape: <fields / format>, trust: <trust class>, evidence: [EVID-...] }
  design_decisions:
    - id: DD-001
      decision: <committed product-design decision>
      alternatives: [<considered alternative>]
      rationale: <why this option>
      traces: [EVID-..., JNY-...]
      approver: <named human>
  requirements:
    - id: REQ-001
      status: active | retired
      behavior: <atomic observable implementation-neutral behavior>
      priority: P0 | P1 | P2
      owner: <named human>
      traces: [DD-...]
      acceptance: [AC-...]
      metrics: [METRIC-...]
      measurement_exemption: { reason: <why measurement is blocked>, owner: <named human> } # optional
  experience:
    interactions:
      - { id: UX-001, requirement: REQ-001, journey: JNY-001, journey_step: <step>, rule: <interaction rule> }
    states:
      - id: STATE-001
        requirement: REQ-001
        kind: initial | loading | empty | partial | success | validation-error | system-error | offline | unauthorized | destructive-confirmation | destructive-undo | stale-conflict
        trigger: <observable trigger>
        response: <observable response>
        recovery: [STATE-...]
        terminal: false
    state_disposition:
      - { kind: <canonical kind>, disposition: specified | not-applicable, rationale: <state ID or reason> }
  acceptance_scenarios:
    - id: AC-001
      requirement: REQ-001
      given: <observable precondition>
      when: <observable action or event>
      then: [<observable outcome>]
      state_refs: [STATE-...]
      interaction_refs: [UX-...]
      verifier: { disposition: test, test: TEST-001 }
      # Alternatives: golden + golden_case; human + protocol + owner; blocked + reason + owner.
  tests:
    - { id: TEST-001, acceptance: [AC-001], kind: unit | integration | e2e | golden, evidence_path: <path>, result: planned | passed | failed }
  metrics:
    - { id: METRIC-001, requirements: [REQ-001], measure: <measure>, baseline: <value>, target: <value>, window: <window>, source: <source> }
  agents:
    - { name: <agent>, problem_classes: [PC1], authority: <bounded authority> }
  guardrails:
    - { name: <guardrail>, target: <checkable target>, traces: [REQ-...] }
  traceability:
    - { from: EVID-001, through: [DD-001, REQ-001, AC-001], to: [TEST-001, METRIC-001] }
  stages:
    - id: 01-understand
      outputs: [EVID-001, JTBD-001, JNY-001]
      gate: { id: GATE-01, requires: [EVID-001, JTBD-001, JNY-001], owner: <named human>, threshold: { protocol: <named protocol>, pass_condition: <descriptive pass condition> }, verifier: { kind: checklist, ref: <checklist artifact path or ID> } }
    - id: 02-identify
      outputs: [DD-001, REQ-001, AC-001]
      gate: { id: GATE-02, requires: [DD-001, REQ-001, AC-001], owner: <named human>, threshold: { protocol: <checker command>, pass_condition: Zero checker errors. }, verifier: { kind: command, ref: <checker command> } }
    - id: 03-execute
      outputs: [UX-001, STATE-001]
      gate: { id: GATE-03, requires: [UX-001, STATE-001], owner: <named human>, threshold: { protocol: <named protocol>, pass_condition: <descriptive pass condition> }, verifier: { kind: checklist, ref: <checklist artifact path or ID> } }
    - id: 04-validate
      outputs: [TEST-001]
      gate: { id: GATE-04, requires: [TEST-001], owner: <named human>, threshold: { protocol: <test command>, pass_condition: All required tests pass. }, verifier: { kind: command, ref: <test command> } }
    - id: 05-ship
      outputs: [METRIC-001]
      gate: { id: GATE-05, requires: [METRIC-001], owner: <named human>, threshold: { metric: METRIC-001, operator: ">=", value: <target> }, verifier: { kind: checklist, ref: <launch checklist artifact path or ID> } }
  change_control:                       # required when --previous is supplied
    previous_content_hash: <prior approved sha256:...>
    changed_ids: [SPEC-<slug>, REQ-..., UX-..., STATE-..., AC-..., TEST-..., METRIC-..., GATE-...]
    retired_ids: [<IDs newly changed to status: retired; empty list when none>]
    downstream_status: stale
  change_log:
    - { version: <integer>, date: <ISO date>, changed_ids: [<affected IDs>], reason: <why>, evidence: [EVID-...], approved_by: <named human or null> }
```

Every evidence class, requirement priority/status, test kind/result, and gate operator is a scalar string;
collections or mappings are schema errors. `observed` and `reported` evidence requires a non-empty string
`source`; `assumed` evidence requires non-empty string `owner`, `validation_trigger`, and `expiry`.
Requirement status is exactly `active | retired`, and a retired ID remains immutable and cannot be reused.

Every `AC-*` is owned by exactly one `REQ-*`. Each `state_refs` entry and each `interaction_refs` entry
must belong to that same requirement; represent a cross-requirement transition with separate acceptance
scenarios and recovery edges rather than borrowing another requirement's state or interaction ID.

Every P0 `REQ-*` resolves backward through `DD-*` to `EVID-*` or `JNY-*`, and forward to an `AC-*`
with a verifier disposition plus a schema-valid `METRIC-*` or an owned measurement exemption. A metric
requires `measure`, `baseline`, `target`, `window`, `source`, and a non-empty unique `requirements` list.
Baseline and target are either both finite numbers or both non-empty strings; booleans, mixed types, and
collections are invalid. A hollow metric cannot satisfy P0 measurement.

Every canonical state kind has exactly one `specified` or `not-applicable` disposition with rationale.
For `specified`, `rationale` is the ID of a declared state with that exact kind. For `not-applicable`,
`rationale` is a non-empty reason rather than a state ID. Every nonterminal declared state has at least
one valid recovery reference; use `terminal: true` only when no recovery path exists by design.
Exactly stages `01`–`05` exist, with one `GATE-*` each. A threshold is exactly
`{metric, operator, value}` or `{protocol, pass_condition}`. The metric variant requires a declared
`METRIC-*`, an operator from `== | != | > | >= | < | <=`, and a finite numeric non-boolean value. The
protocol variant requires non-empty descriptive strings but does not own machine authority. Every gate's
machine authority is exactly `verifier: {kind: command | checklist, ref: <non-empty executable command or checklist artifact>}`.

The checker validates acceptance as deterministic Given / When / Then structure and validates the full
verifier disposition contract: `test`, `golden`, `human`, or `blocked`. It does not guess whether prose is
implementation-neutral. Name a human reviewer in the review protocol to make that judgment before
approval.

## Change control

For a draft, keep `content_hash: null`. On approval, record the named approver and date, then set
`content_hash` to `sha256:` plus SHA-256 of deterministic JSON produced from the parsed contract: mapping
keys sorted, list order preserved, dates normalized to ISO, and **only** `spec.metadata.content_hash`
removed. No other metadata is excluded.

When changing an approved spec, run the checker with `--previous <approved-spec>` and satisfy all of these
before downstream work resumes: increment the integer version by exactly one; set `supersedes` to the prior
version; retain retired IDs instead of deleting or reusing them; list every materially affected ID in both
`change_control.changed_ids` and the latest `change_log`; list exactly the newly retired IDs in
`change_control.retired_ids` (an empty list when none); copy the prior approved hash into
`previous_content_hash`; mark prior downstream artifacts `stale`; produce a different canonical hash; and
obtain explicit reapproval whose ISO date is strictly later than the previous approval date.

`--previous` is mandatory for any version greater than 1, any non-null `supersedes`, or any
`change_control` marker. Deleting markers cannot turn a known successor into a standalone contract. The
current and previous path/hash identities must differ. `changed_ids`, latest-log `changed_ids`, and
`retired_ids` are lists of unique non-empty strings; mappings, scalars, duplicates, and non-string members
fail closed. Material comparison covers the full canonical contract while excluding approval metadata,
`change_control`, and `change_log`; entity changes use their stable IDs and other contract changes use the
`SPEC-*` ID. Both impact lists must exactly match the computed set. Comparison still validates controls
when no material delta exists, and rejects the no-op rather than returning early. A missing, stale, or
unchanged hash blocks the contract.

```bash
python scripts/check_spec_contract.py _spec.md
python scripts/check_spec_contract.py _spec.md --previous previous-approved-spec.yaml --json
```

## HITL configuration

- **Human role:** the product lead. **Decides:** approves the spec (objective, I/O, boundaries, gates)
  before the build starts and re-approves on change. **Agent role:** drafts the spec and **recommends**
  it; the human commits it. **Override / default autonomy:** default = draft-and-recommend (level 1); a
  change to a boundary or a gate always requires explicit human re-approval.

## Worked example

De-identified SFO engagement (a CPG / food-&-beverage operator): the spec sets the objective ("anticipate
supplier-risk and route the right action with a human in the loop"), the input schema (a spec system, an
ERP, a LIMS, a supplier-audit system, a regulatory feed + a manual weak-signal channel), the output
artifacts per stage, and the gates (e.g. Execute advances only when the prototype renders the HITL surface
and a critic flag disables the human commit). Boundaries: **Never** auto-execute an irreversible action;
**Ask first** before sending any notification; **Always** show provenance. Each **agent** traces to a
problem class and each **guardrail** to an archetype's boundary in a `coverage:` block — so no spec element
is unjustified and no primary archetype is unserved. 🟢 Approved, saved as `_spec.md`.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "The spec is obvious from the brief" | The brief is one telling; the spec is *concluded* from the full persona×problem map — skip it and you build for one archetype and miss the rest. |
| "One persona is enough to spec for" | A spec built for one archetype mis-serves the SME who validates, the governance owner who gates, and the engineer who extends — cover the field. |
| "This is simple, it doesn't need a spec" | Simple work still needs acceptance criteria; a two-line spec is fine, but the I/O contract must be explicit. |
| "I'll write the spec after I build it" | That is documentation, not specification; the spec's value is forcing clarity before code. |
| "The spec will slow us down" | A short spec prevents hours of rework; an agreed contract is cheaper than debugging a wrong build. |
| "Requirements will change anyway" | That is why the spec is living; an updated spec beats no spec, and it stays the source of truth. |
| "The gates are obvious" | An obvious gate that is never written is never checked; a gate an eval can't assert is not a gate. |

## Red Flags

- The spec serves one archetype and silently drops the SME / governance / builder roles
- A spec element (agent, guardrail) traces to no archetype or problem — it is scope creep
- A primary archetype or top problem class has no spec element serving it
- A build starting with no written objective or boundaries
- A stage with no checkable decision gate
- Inputs and outputs described with adjectives instead of schemas
- The spec and the build disagree and nobody updated the spec
- "Never do" boundaries missing for irreversible or sending actions

## Verification

- [ ] The spec is concluded from a persona×problem map — `serves.archetypes` + `serves.problem_classes` are named `[observed]`
- [ ] Every primary archetype + top problem class is served by ≥1 spec element (the `coverage` matrix is complete) `[observed]`
- [ ] Every agent + guardrail traces to a problem class or archetype — no untraced element `[observed]`
- [ ] The spec names an objective, typed inputs, stable trace entities, acceptance, metrics or exemptions, and stage outputs
- [ ] `python scripts/check_spec_contract.py _spec.md` reports no findings; for an approved change, add `--previous <approved-spec>`
- [ ] All three boundary tiers (Always / Ask first / Never) are non-empty
- [ ] A named human approved the spec and its canonical content hash matches
- [ ] The spec is saved as the run's `_spec.md` (`test -f _spec.md` passes)

## Output format

```markdown
## Product spec — <name>
- Objective: <one sentence>
- Serves: archetypes [A1…] · problem classes [PC1…]
- Boundaries: Always [...] · Ask first [...] · Never [...]
- Inputs: <schema> · Agents: [AGT-…] · Guardrails: [<target>…]
- Coverage: every boundary / agent / guardrail / gate → an archetype or problem
- Stages: 01→05, each with outputs + a checkable decision gate
- Approved by: <human> · 🟢 / 🟡 / 🔴
```

## Micro-decisions

The small judgment calls that serve the spec schema:

- **The artifacts ARE the contract** — the output schema is the list of design artifacts + their decision
  points, not a prose wish. `[reported]`
- **Every gate has explicit verifier authority** — a command or checklist artifact decides the gate; `pass_condition` prose only explains the intended result. `[observed]`
- **Boundaries are three-tier** — Always / Ask first / Never; the Never tier covers irreversible actions. `[assumed: safety]`

## Failure modes

- **A spec written after the build.** It is documentation, not specification — write the contract before
  code and let it drive the stages.
- **A prose-authorized gate.** Descriptive text cannot decide a stage — name the executable command or
  checklist artifact in the structured verifier.
- **Missing Never boundaries.** Without them the agent may auto-execute — always write the Never tier,
  covering irreversible and sending actions.
- **A stale spec.** The build drifted and the spec didn't — update the spec first, then the build.

## Eval signals

How you know it worked: (1) the spec has an objective + input schema + output schema + boundaries;
(2) the number of decision gates equals the number of stages; (3) all three boundary tiers are non-empty;
(4) the **coverage matrix is complete** — every primary archetype + top problem is served, and every agent +
guardrail traces to one. It **fails** if any stage lacks a checkable gate, if the Never boundary tier is
empty, or if a primary archetype or top problem has no spec element.

## Related skills

- prd-author — the release detail that sits inside this spec
- problem-statement-builder — the problem frame the spec's objective rests on
- agentic-eval-harness — asserts the spec's decision gates as golden checks
- **Framework:** traffic-light-decisions — each gate closes with a 🟢/🟡/🔴; extreme-clarity keeps the spec checkable
- **Template:** `../../references/templates/2-3-Design_PRD.template.md` — the PRD this spec frames
- **Library:** `optional companion skill: design-thinking-loop` — the phase gates the spec encodes
