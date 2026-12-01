---
name: framework-handoff
title: Hand a grounded design off to an engineering framework without router collision
status: stable
description: Transition an approved, verified product contract from design to delivery without redefining behavior. Use when someone asks to freeze an approved spec for engineering, hand verified work to agent-skills or superpowers, compose with an in-house build loop, map canonical requirements to work items and acceptance verifiers, or declare the sole build router. Emit the exact machine-readable handoff contract, reject stale hashes or incomplete canonical gates, and prove a zero-re-ask cold start. De-identified.
metadata:
  phase: Ship
  duration: 2-4 hours
  title: Hand a grounded design off to an engineering framework without router collision
  status: stable
  kind: module
  single_responsibility: Produce a clean handoff that lets an engineering framework build the spec'd product without re-deciding the design or colliding routers.
  when_to_load:
  - The design is grounded and specified and the build will happen in another framework or by an eng team
  - Two process frameworks could run at once and you must declare which owns the build loop
  done_when:
  - The approved spec, PRD, Execute conformance manifest, and Verify report pass their canonical validators
  - Every frozen and work artifact is a non-empty contained regular file bound by its exact raw-byte SHA-256
  - Every active P0 requirement, P0 acceptance disposition, and canonical gate is mapped exactly once in one frozen handoff contract
  - The receiver runner binds every required input, the implementation plan, one router, and zero re-asks or blockers in fde.handoff-cold-start/v1 evidence
  - scripts/check_framework_handoff.py returns zero findings against the supplied frozen inputs
  subagent:
    dispatch_as: framework-handoff-subagent
    reads: the approved spec + valid PRD projection + valid Execute conformance + valid Verify report + design artifacts + prototype
    emits: the exact frozen handoff contract with requirement work items, acceptance verifiers, five gates, cold-start proof, and one router owner
    handoff_to: external (agent-skills / superpowers / in-house build loop)
---

# Framework Handoff

**TL;DR:** Freeze one approved spec version and hash with its valid PRD, design, prototype, Execute, and
Verify artifacts; map every active P0 requirement and acceptance to delivery work; carry all five canonical
gates unchanged; and transfer the build loop to exactly one router with zero cold-start re-asks.

## Overview

This skill produces the immutable boundary between the design toolkit and a build-centric framework. The
approved `_spec.md` remains the sole behavior authority. The PRD, Execute conformance, Verify report, work
items, and verifiers may project or implement canonical IDs but may not add behavior fields. A stale input,
missing P0 mapping, altered gate, hidden unresolved item, or second router blocks the handoff.

## When to use

- The source spec is approved and implementation moves to another framework or an engineering team.
- You're composing with `agent-skills` (hand at its PLAN/BUILD) or `superpowers` (hand at writing-plans /
  subagent-driven-dev) and must avoid router collision.
- Canonical `REQ-*`, `AC-*`, `TEST-*`, and `GATE-*` identities must survive into delivery work.

## When NOT to use

- The spec is draft, superseded, stale, or fails `check_spec_contract.py`.
- The PRD, Execute conformance manifest, or Verify report fails its canonical checker.
- The same team continues in this toolkit with no framework switch — no handoff seam is needed.
- You need to render or measure the product — that is `ui-creative-technologist` / `agentic-eval-harness`.

## Method (steps)

1. **Validate upstream first (H21).** Run the canonical spec, PRD projection, Execute conformance, and Verify
  coverage validators. Continue only when the spec is approved and all four return Green.
2. **Freeze exact bytes (H17).** Record each path with its lowercase 64-character raw-byte `sha256`. Copy the
  source spec `id`, integer `version`, and semantic `content_hash` exactly in addition to its path/hash. Include
  exactly one `design-system` and one `trust-architecture` artifact, plus `implementation-plan.md`, the design,
  prototype, PRD, Execute conformance, and Verify report. Every file is non-empty, regular, non-symlinked, and
  contained in the repository.
3. **Map delivery work (H11).** Include every active P0 `REQ-*` exactly once. Give each requirement at least one
  globally unique `WI-*` work item with an existing path/hash, a non-empty delivery owner, and
  `planned|in-progress|done` status.
4. **Map acceptance proof.** Include every P0 `AC-*` exactly once. Copy its canonical verifier mapping
  unchanged, whether `test`, `golden`, `human`, or `blocked`; do not invent a universal `TEST-*` field. Select a
  canonical `GATE-*` and copy that gate's verifier and owner exactly into separate fields.
5. **Carry all gates unchanged.** Include `GATE-01` through `GATE-05` exactly once. Copy each canonical
  threshold, verifier, and owner exactly; a missing or altered field blocks.
6. **Expose unresolved work.** Preserve every upstream open residual risk, blocking defect, and Execute
  deferral as `OPEN-<upstream-id>`. Each row has exact keys and a non-empty owner and resolution path. Use an
  empty list only with a non-empty `no_open_items_reason`. Canonical IDs and all `HANDOFF-*`, `OPEN-*`, and
  `WI-*` IDs share one collision-free registry.
7. **Transfer one router (H6).** Use only the approved framework/entry combinations and set `router_owner`
  equal to `target.framework`. If a second router remains active, block the transfer; this toolkit steps
  aside only after one owner is explicit.
8. **Run the receiver and decide.** Run `scripts/run_cold_start.py` against the draft contract. It validates
  the implementation plan and every frozen/work input and emits `fde.handoff-cold-start/v1` JSON. Bind that
  evidence by path/hash. Record one owned decision: Green requires pass with no opens/re-asks/blockers; Yellow
  requires a trigger and future ISO date; Red requires a trigger and failed/non-transferred cold start.

## Heuristics

- **H21 handoff-sufficiency `[GATE]`** — the receiver starts with zero re-asked questions; a handoff that
  forces re-grounding has failed.
- **H6 simplest-pattern `[GATE]`** — exactly one process router owns the build loop; running two collides.
- **H11 eval-as-spec** — acceptance gates travel with the handoff; quality is enforced downstream, not
  assumed.
- **H22 business-outcome** — the handoff names the outcome the build must achieve, not just the artifacts.
- **H17 evidence-tagging** — frozen decisions and open assumptions are distinguished (decided vs. `[assumed]`).

## Data structure

Emit this exact schema as `.yaml` or `.yml`. No sibling keys, aliases, duplicate keys, or extra behavior
fields are allowed:

```yaml
handoff_contract:
  metadata:
    id: HANDOFF-<id>
    version: 1
    owner: <owner>
    status: frozen
  frozen:
    spec: {id: SPEC-<id>, version: 1, content_hash: sha256:<semantic digest>, path: <repo-relative path>, sha256: <raw-byte digest>}
    prd: {path: <repo-relative path>, sha256: <raw-byte digest>}
    design_artifacts:
      - {kind: design-system, path: <repo-relative design-system.md>, sha256: <raw-byte digest>}
      - {kind: trust-architecture, path: <repo-relative trust-architecture.md>, sha256: <raw-byte digest>}
      - {kind: design, path: <repo-relative design artifact>, sha256: <raw-byte digest>}
      - {kind: other, path: <repo-relative implementation-plan.md>, sha256: <raw-byte digest>}
    prototype: {path: <repo-relative path>, sha256: <raw-byte digest>}
    conformance: {path: <repo-relative path>, sha256: <raw-byte digest>}
    verification: {path: <repo-relative path>, sha256: <raw-byte digest>}
  open_items:
    - {id: OPEN-001, item: <item>, why_open: <reason>, how_to_resolve: <resolution>, owner: <owner>, status: open|resolved}
  no_open_items_reason: null
  requirement_work_items:
    - requirement: REQ-001
      work_items:
        - {id: WI-001, path: <repo-relative path>, sha256: <raw-byte digest>, owner: <delivery owner>, status: planned|in-progress|done}
  acceptance_verifiers:
    - acceptance: AC-001
      requirement: REQ-001
      gate: GATE-04
      owner: <canonical GATE-04 owner>
      acceptance_verifier: {disposition: test, test: TEST-001} # or exact golden|human|blocked mapping
      gate_verifier: {kind: command|checklist, ref: <canonical GATE-04 verifier ref>}
  acceptance_gates:
    - {id: GATE-01, threshold: <canonical mapping>, verifier: {kind: command|checklist, ref: <canonical ref>}, owner: <canonical owner>}
    - {id: GATE-02, threshold: <canonical mapping>, verifier: {kind: command|checklist, ref: <canonical ref>}, owner: <canonical owner>}
    - {id: GATE-03, threshold: <canonical mapping>, verifier: {kind: command|checklist, ref: <canonical ref>}, owner: <canonical owner>}
    - {id: GATE-04, threshold: <canonical mapping>, verifier: {kind: command|checklist, ref: <canonical ref>}, owner: <canonical owner>}
    - {id: GATE-05, threshold: <canonical mapping>, verifier: {kind: command|checklist, ref: <canonical ref>}, owner: <canonical owner>}
  target:
    framework: agent-skills|superpowers|in-house
    entry_point: PLAN|BUILD|writing-plans|subagent-driven-dev|plan
    router_owner: <exact target.framework value>
  cold_start:
    evidence: {path: <repo-relative cold-start.json>, sha256: <raw-byte digest>}
    required_inputs_present: true
    reasked_questions: []
    unresolved_blockers: []
    result: pass
  outcome: {requirement: REQ-001, metric: METRIC-001, statement: <exact canonical REQ-001 behavior>}
  decision: {light: green|yellow|red, owner: <named owner>, trigger: null, expiry: null}
```

When `open_items` is empty, set `no_open_items_reason` to a non-empty string. When rows exist, set it to
`null`. Green requires null trigger/expiry, no open rows, and pass evidence with empty re-ask/blocker lists.
Yellow requires a non-empty trigger and an ISO `YYYY-MM-DD` expiry later than the current date. Red requires
a non-empty trigger, permits a null or ISO expiry, and requires failed receiver evidence so ownership does not
transfer.

## HITL configuration

- **Human role:** the design lead + the receiving eng lead. **Decides:** that the frozen set is truly
  settled and that router ownership transfers — a **gated** joint sign-off. **Agent role:** assembles the
  contract, maps entry points, and **proposes** the handoff; it does not silently freeze a still-open
  decision. **Override / default autonomy:** default = assemble-and-propose (level 1); the transfer of
  router ownership is always an explicit human decision, never automatic.

## Worked example

The valid bounded fixture freezes `SPEC-approved-change-request` v1 and every artifact's exact raw bytes,
projects `REQ-030` to `WI-030`, copies AC-030's canonical `test` disposition and GATE-04 verifier separately,
and targets `superpowers` at `subagent-driven-dev` with `router_owner: superpowers`. It includes durable
design-system, trust-architecture, and implementation-plan inputs. The receiver emits ten bound required inputs,
zero re-asks/blockers, and `result: pass`; Green names Product Lead and has null trigger/expiry.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "Just point them at the docs folder" | A pile of artifacts is not a handoff; the receiver needs frozen identity, P0 work/verifier maps, an entry point, and canonical gates. |
| "Run our loop and their framework together" | Two process routers fight over the same turn; declare one owner of the build loop and have the other step aside. |
| "The engineering team will reconstruct the gates" | Reconstructed gates drift; copy all five canonical thresholds, verifiers, and owners exactly. |
| "This decision is basically settled, freeze it" | A 'basically settled' decision built as final is a defect waiting to surface; put anything still moving in open-items with a resolution path. |
| "They can ask us if they have questions" | A handoff that depends on re-asking wasted the grounding; verify a cold start with zero re-asked questions. |

## Red Flags

- A frozen/work path or raw SHA-256 differs from the supplied or referenced file bytes
- A file is empty, a symlink, outside the repository, or missing from receiver evidence
- The design-system, trust-architecture, or implementation plan is missing
- Any canonical upstream validator returns a finding
- An active P0 requirement or acceptance is absent, duplicated, or orphaned
- A gate lacks or changes its canonical threshold, verifier, or owner
- A repo path traverses, is missing, is a directory, or crosses a symlink
- An upstream unresolved item is omitted, relabeled, assigned to another owner, or marked resolved
- Both this toolkit's router and the build framework's are left running at once
- The receiver re-asks a grounded question or starts with an unresolved blocker

## Verification

- [ ] The approved spec and full PRD, Execute, and Verify validators return Green.
- [ ] Frozen spec identity, supplied CLI paths, and raw-byte hashes match exactly; every file is non-empty, regular, contained, and non-symlinked.
- [ ] Design artifacts include exactly one design-system and one trust-architecture row plus `implementation-plan.md`.
- [ ] Every active P0 requirement and acceptance appears exactly once with its canonical verifier disposition.
- [ ] `acceptance_gates` covers all five canonical gates with exact threshold, verifier, and owner.
- [ ] Exactly one `router_owner` equals `target.framework`, and the framework/entry mapping is allowed.
- [ ] The structured outcome exactly copies one canonical requirement behavior and linked metric.
- [ ] Receiver evidence binds the target, contract ID/hash, implementation plan, all required inputs, zero re-asks/blockers, and `result: pass`.
- [ ] The receiver and strict checker exit zero:

```bash
python scripts/run_cold_start.py \
  --handoff <handoff.yaml> \
  --output <cold-start.json>
```

Insert the output file's raw SHA-256 into `cold_start.evidence.sha256`, then run:
- [ ] The strict checker exits zero:

```bash
python scripts/check_framework_handoff.py \
  --spec <approved-spec.yaml> \
  --prd <valid-prd.yaml> \
  --conformance <valid-execute-conformance.yaml> \
  --verification <valid-verification-report.yaml> \
  --handoff <handoff.yaml> \
  --json
```

## Output format

Return the YAML `handoff_contract` shown above and the checker result. Do not substitute a prose summary for
the contract. In JSON mode, success is `[]`; any finding is a blocking non-zero exit.

## Micro-decisions

The small judgment calls that serve the handoff schema:

- **The approved spec remains behavior authority** — no handoff row may add behavior. `[observed]`
- **Exactly one router owns the build loop** — the other steps fully aside, no shared turn. `[observed]`
- **Frozen and open are never blurred** — a moving decision lives in open-items, not the frozen set. `[reported]`
- **Canonical acceptance gates travel unchanged** — downstream quality is checked, not reconstructed. `[assumed: method]`

## Failure modes

- **Stale handoff.** A copied path with an old spec hash silently builds superseded behavior — reject any
  path, ID, version, or hash mismatch before ownership transfers.
- **Lossy trace.** Missing P0 work or verifier rows force engineering to infer scope — require exact coverage
  of every active P0 requirement and acceptance.
- **Two routers at once.** Our process loop and the build framework's collide over the turn — declare one
  owner of the build loop and have this toolkit step aside.
- **Gates dropped or rewritten.** Downstream quality drifts — copy all five canonical gate records exactly.

## Eval signals

Green means the checker accepts the valid handoff, rejects stale or zero-byte artifacts and same-path byte
swaps, proves exact active-P0 work and all verifier dispositions, and parses receiver-run evidence with no
re-asks. Stale identity/evidence, missing design/trust/plan inputs, free outcome prose, colliding IDs, expired
Yellow, inconsistent Green/Red posture, altered gates, orphan IDs, or a second router fails.

## Related skills

- spec-driven-development — produces the frozen spec the handoff freezes
- agentic-trust-architecture — the trust model whose critic-gate becomes an acceptance gate
- agentic-eval-harness — the eval thresholds that travel as acceptance gates
- shipping-and-launch — the launch the receiving framework drives after the build
- Framework: `../../references/frameworks/traffic-light-decisions.md` — the decision discipline the ownership seam records
- Library: `optional companion skill: extreme-clarity` — the repeat-back bar a cold-start handoff must pass
