---
name: prd-author
title: Author a product requirements doc with non-goals and rollback
status: stable
description: Turn a committed POV and ranked scope into a PRD with explicit goals, non-goals, success metrics, and rollback triggers, ready for engineering handoff. The single-job split-out from prioritization-alignment-assist. Use when a committed POV and ranked scope must become a buildable spec, or an engineering team needs goals, non-goals, metrics, and rollback in writing instead of a vibe; when someone asks to write or draft the PRD, spec the success metrics and an owner per goal, name the rollback triggers before a launch can go wrong, trace every requirement to the POV or a finding, or fill an empty non-goals list so the build can't scope-creep on day one — even phrased as "give engineering something they can build from alone" without naming a PRD. Load in Identify→Execute. De-identified.
metadata:
  phase: Identify
  duration: 1-2 days
  title: Author a product requirements doc with non-goals and rollback
  status: stable
  kind: module
  single_responsibility: Author a buildable PRD with explicit goals, non-goals, metrics, and rollback.
  when_to_load:
  - A committed POV + ranked scope must become a buildable spec
  - An engineering team needs a handoff doc with non-goals and rollback, not a vibe
  done_when:
  - The PRD is a release projection of one candidate/approved `_spec.md` id, version, and content hash
  - Stories and rollout items reference canonical `REQ-*` and `AC-*` IDs; any new behavior is a change proposal
  - The PRD states goals, a NON-EMPTY non-goals list, success metrics, and specific rollback triggers
  - Every requirement traces to the POV / a finding; scope-out is non-empty
  - It carries the eval spec (or a link to it) so "define good" travels with the build
  applies-to: PRD authoring, requirements, engineering handoff
  subagent:
    dispatch_as: prd-author-subagent
    reads: committed POV + ranked scope + candidate/approved _spec.md + eval spec
    emits: a PRD release projection with spec hash, canonical references, goals/non-goals/metrics/rollback, and change proposals
    handoff_to: spec-driven-development for validation and human approval; /build only after approval
---

# PRD Author

**TL;DR:** Project a candidate or approved `_spec.md` into release scope, non-goals, metrics, rollout,
and rollback without creating a second source of product behavior.

## Overview

Turns a committed POV, ranked scope, and candidate or approved `_spec.md` into a buildable release projection.
The PRD owns goals, non-goals, dependencies, metrics, rollout, rollback, and engineering planning; `_spec.md`
alone owns approved product behavior. This prevents release planning from becoming a second requirements source.

## When to use

- A committed POV and ranked scope must become a buildable, handoff-ready spec.
- An engineering team needs goals, non-goals, metrics, and rollback in writing.
- A candidate or approved `_spec.md` exists with stable `REQ-*`, `AC-*`, `METRIC-*`, and content hash references.

## When NOT to use

- The POV is not committed — go to `design-pov-author`.
- Product behavior is not yet captured in `_spec.md` — go to `spec-driven-development` first.
- You need a lightweight time-box, not a full spec — that is `appetite-cycle`.
- You are designing the agent's internals — that is the `agent-skills-creator` cluster.

## Method (steps)

1. **Load the behavior authority.** Read the candidate or approved `_spec.md`; copy its spec ID, version,
  and content hash into `spec_ref`. A stale or contradictory reference blocks the PRD gate.
2. **Open with the POV (H20).** The PRD inherits the one-sentence POV as its north star.
3. **State goals.** What success looks like, tied to canonical `METRIC-*` IDs and an owner.
4. **State non-goals (H20).** What this explicitly will NOT do — a non-empty list (empty = scope creep on
   day one).
5. **Project requirements; never redefine them.** `requirement_refs` references canonical `REQ-*` and
  `AC-*` IDs. Every story and rollout item carries those IDs. Do not copy or edit behavior prose.
6. **Propose, do not smuggle, new behavior.** Any behavior absent from `_spec.md` becomes an explicit
  change proposal with affected IDs, owner, and `status: proposed`; return it to `spec-driven-development`.
7. **Carry the eval (H11).** Link canonical acceptance and metric IDs so "define good" travels with the build.
8. **Write rollback triggers (H13).** Specific conditions ("*if* unaided-action rate < 50% after two
  iterations"), not "if things go bad". Return to `spec-driven-development` for semantic validation
  and human approval; implementation handoff occurs only through `/build` after approval.
9. **Tag every load-bearing claim (evidence discipline) `[GATE]`.** Each baseline, target, and the pain
   the PRD addresses carries an `[observed]` / `[reported]` / `[assumed]` tag — at least three across the
   doc — so engineering can tell a measured number from an estimate before it builds on it.

## Heuristics

- **H20 extreme clarity `[GATE]`** — 10-second TL;DR; non-goals non-empty; rollback specific.
- **H11 eval-as-spec `[GATE]`** — the PRD carries the eval spec / metric + threshold.
- **H22 business-outcome linkage** — goals tie to an outcome + owner.
- **H21 handoff sufficiency** — an engineer can build from the doc alone.
- **H13 recoverable-vs-irrecoverable** — irreversible behaviors are flagged for the HITL gate.

## Data structure

The configurable schema — a full **PRD** per template 2-3 (metadata + background + users/JTBD + dual
metrics + user stories + requirements + rollout/rollback + risks), not a stub:

```yaml
prd:
  metadata: {version: v1.0, author: <>, based_on: [design-pov, jtbd], related_adrs: [<>]}
  spec_ref: {id: SPEC-<slug>, version: <integer>, content_hash: sha256:<approved hash>}
  background: {situation: <>, why_now: <>, strategic_fit: <>}
  problem: <one crisp paragraph; matches the brief verbatim>
  users: [{persona: P#, role_in_release: core|secondary, jtbd: J#}]
  goals: [<measurable outcome>]
  non_goals: [<explicitly out of scope>]            # never empty (empty = scope creep day 1)
  metrics:
    north_star: {metric: <>, baseline: <>, target: <>, window: <>, source: <>}
    supporting: [{metric: <>, baseline: <>, target: <>}]
    guardrails: [{metric: <>, must_not_exceed_or_fall_below: <>}]
  requirement_refs:
    - {requirement: REQ-001, acceptance: [AC-001], release_priority: P0 | P1 | P2}
  stories:
    - {id: STORY-001, requirement: REQ-001, acceptance: [AC-001]}
  nfr: {performance: <>, accessibility: WCAG-2.1-AA, security: <>, privacy: <>, compliance: <>}
  rollout:
    items: [{id: ROLLOUT-001, requirements: [REQ-001], acceptance: [AC-001], owner: <named human>}]
    approach: <staged>
    dependencies: [{dep: <>, owner: <>}]
    rollback: {trigger: <numeric>, mechanism: <>}
  change_proposals:
    - {id: CHANGE-001, proposed_behavior: <behavior absent from spec>, affected_ids: [REQ-001, AC-001], owner: <named human>, status: proposed}
  risks: [{risk: <>, likelihood: H|M|L, impact: H|M|L, mitigation: <>, owner: <>, light: green|yellow|red}]
```

The PRD is a release projection, not a second behavior contract. Any new behavior is a change proposal
to `_spec.md`; it cannot enter stories, rollout, or implementation until the spec is updated and approved.
Run `scripts/check_prd_projection.py --spec <_spec.md> --prd <prd.yaml>` before handoff.

## HITL configuration

- **Human role:** the product owner + eng lead. **Decides:** approves the spec and owns the rollback
  triggers. **Agent role:** drafts the PRD and **recommends** goals/non-goals/metrics/rollback; the
  humans approve. **Override / default autonomy:** default = draft-and-recommend (level 1); the humans
  may tighten scope, add non-goals, or set rollback thresholds. Sign-off is a human gate.

## Worked example

POV (de-identified CPG/beverage operator): the action-bearing alert. **Goal:** raise unaided-action
completion from ≈11% to ≥80% (owner: product lead). **Non-goals:** does NOT auto-write spec changes back
to source systems; does NOT replace the human disposition decision; does NOT cover non-spec alerts.
**Metric:** unaided-action rate ≥ 80% on the golden set. **Rollback trigger:** if the rate < 50% after
two iterations, or any incorrect auto-action reaches a user, pull to draft-only. Eval spec linked. 🟢
Returned to `spec-driven-development` for trace validation and human approval, then handed to `/build`.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "We'll figure out non-goals as we go" | Empty non-goals means scope creep on day one; force a non-empty list of what this explicitly won't do. |
| "Rollback is obvious — pull it if it breaks" | "If things go bad" can't be triggered; write a specific, numeric, measurable rollback condition. |
| "This requirement is nice to have anyway" | A requirement off no POV/finding is gold-plating; trace each requirement to evidence or cut it. |
| "Engineering knows what good looks like" | Building on "we'll know it when we see it" has no spec; embed or link the eval so define-good travels with the build. |

## Red Flags

- An empty or missing non-goals list
- A rollback trigger phrased as "if things go bad"
- A requirement with no traced POV or finding
- A `REQ-*` or `AC-*` reference absent from the referenced spec
- A PRD `spec_ref` whose ID, version, or content hash differs from the candidate/approved spec
- Behavior prose copied into `requirement_refs` instead of an explicit change proposal
- No eval spec or metric carried in the doc
- A TL;DR that fails the 10-second test

## Verification

- [ ] The non-goals list has ≥1 explicit out-of-scope item
- [ ] Rollback triggers are specific and numeric (e.g. rate < 50% after two iterations)
- [ ] Every requirement traces to the POV or a finding (grep for traces)
- [ ] `spec_ref` exactly matches the candidate/approved spec ID, version, and content hash
- [ ] Every requirement, story, and rollout item references declared `REQ-*` and `AC-*` IDs
- [ ] Any new behavior is a `status: proposed` change proposal returned to `spec-driven-development`
- [ ] The eval spec is embedded or linked
- [ ] The TL;DR passes the 10-second test
- [ ] Every load-bearing claim (baseline, target, the pain addressed) carries an `[observed]`/`[reported]`/`[assumed]` tag — at least three across the PRD (grep for the tags)

## Failure modes

- **Empty non-goals.** No non-goals means scope creep on day one — force a non-empty list.
- **Vague rollback.** "If things go bad" can't be triggered — write specific, measurable conditions.
- **Orphan requirements.** A requirement off no POV/finding is gold-plating — trace each or cut it.
- **No eval in the spec.** Building with "we'll know it when we see it" — embed or link the metric +
  threshold so define-good travels with the build.

## Eval signals

How you know it worked: (1) non-goals list is non-empty; (2) rollback triggers are specific and
measurable; (3) every requirement traces to the POV / a finding; (4) the eval spec is carried;
(5) the TL;DR passes the 10-second test. A PRD with empty non-goals or vague rollback **fails** — fix
before handoff.

## Output format

When an approved spec projection is supplied, emit the complete PRD rather than routing back upstream:
TL;DR, inherited POV, users, goals, non-goals, canonical requirement/acceptance references, metric and
eval link, dependencies, rollout, numeric rollback, risks, and named Product Lead plus Engineering Lead
handoff. Route to `spec-driven-development` only when behavior authority is genuinely absent or stale.

```markdown
## PRD — <product>
- TL;DR: <one sentence>  ·  POV: [user] needs [need] because [insight]
- Goals: <…> (metric, owner)
- Non-goals: <≥1 explicit out-of-scope item>
- Requirements: R1 <…> [traces POV/Fx]
- Success metric: <number>  ·  Eval: <linked>
- Rollback triggers: <specific, measurable>
```

## Micro-decisions

The small judgment calls that serve the PRD schema (decision points lifted from the canonical PRD template):

- **North-star + guardrail metrics each carry baseline / target / window / source** — measurable after shipping. `[observed]`
- **Non-goals is the hardest, never-empty section** — it's what stops the PRD becoming everything. `[reported]`
- **Rollback is a specific numeric trigger**, and material scope changes version-bump, never silently edit. `[assumed: method]`
- **Security / Privacy / Compliance NFRs are binary 🟢/🔴 sign-offs** — no half-states on risk. `[reported]`

## Related skills

- design-pov-author — supplies the POV the PRD inherits
- agent-harness-eval-assist — the eval spec the PRD carries
- `/build` — begins implementation only after the referenced spec is approved and its content hash is current
- deployment-readiness-assist — re-uses the rollback triggers as production gates
- Template: `../../references/templates/2-3-Design_PRD.template.md` — north-star metric + NFRs + rollout/rollback
- Framework: extreme-clarity — 10-second TL;DR, non-goals non-empty, specific rollback
- Library: `optional companion skill: canonical-artifacts` — the deliverable shape + quality bar
