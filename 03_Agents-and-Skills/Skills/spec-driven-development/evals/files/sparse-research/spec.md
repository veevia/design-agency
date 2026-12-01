# Sparse research product contract

```yaml
spec:
  metadata:
    id: SPEC-sparse-research
    version: 1
    status: draft
    owner: Product Lead
    approved_by: null
    approved_at: null
    supersedes: null
    content_hash: null
  authority:
    product_behavior: _spec.md
    downstream_changes: change-proposal
    technical_plans: implementation-only
  objective:
    outcome: A reviewer can label a weak signal without treating it as verified fact.
    evidence: [EVID-010]
    metrics: []
  evidence:
    - id: EVID-010
      class: assumed
      claim: Reviewers need a bounded weak-signal label.
      owner: Research Lead
      validation_trigger: Validate with five reviewers before approval.
      expiry: "2026-08-15"
  jobs:
    - id: JTBD-010
      statement: When evidence is sparse, preserve uncertainty while deciding the next research step.
      evidence: [EVID-010]
  journeys:
    - id: JNY-010
      job: JTBD-010
      archetype: A1
      steps: [Label, Route]
      evidence: [EVID-010]
  serves:
    archetypes:
      - {id: A1, archetype: Research reviewer, primary: true}
    problem_classes:
      - {id: PC1, problem: Weak evidence can be mistaken for fact, felt_by: [A1]}
    jobs: [JTBD-010]
    journeys: [JNY-010]
  boundaries:
    always: [Label the claim as assumed and show its expiry.]
    ask_first: [Ask the Research Lead before approving the assumption.]
    never: [Never invent corroborating evidence.]
  inputs:
    - name: weak signal
      shape: attributed claim and capture date
      trust: weak-signal
      evidence: [EVID-010]
  design_decisions:
    - id: DD-010
      decision: Keep the unverified claim visible as an expiring assumption.
      alternatives: [Hide the claim until validation.]
      rationale: Preserve the research lead without laundering it into fact.
      traces: [EVID-010, JNY-010]
      approver: Product Lead
  requirements:
    - id: REQ-010
      status: active
      behavior: Show the assumption label, owner, validation trigger, and expiry.
      priority: P0
      owner: Product Lead
      traces: [DD-010]
      acceptance: [AC-010]
      metrics: []
      measurement_exemption:
        reason: Approval is blocked until qualitative validation completes.
        owner: Research Lead
  experience:
    interactions:
      - id: UX-010
        requirement: REQ-010
        journey: JNY-010
        journey_step: Label
        rule: Keep assumption status adjacent to the claim.
    states:
      - id: STATE-010
        requirement: REQ-010
        kind: success
        trigger: The reviewer opens the weak signal.
        response: Show the claim as assumed with owner, trigger, and expiry.
        recovery: []
        terminal: true
    state_disposition:
      - {kind: initial, disposition: not-applicable, rationale: The host research view is the entry point.}
      - {kind: loading, disposition: not-applicable, rationale: The bounded record is local and synchronous.}
      - {kind: empty, disposition: not-applicable, rationale: This flow begins from a captured weak signal.}
      - {kind: partial, disposition: not-applicable, rationale: Missing assumption fields block the contract.}
      - {kind: success, disposition: specified, rationale: STATE-010}
      - {kind: validation-error, disposition: not-applicable, rationale: This bounded flow is read-only.}
      - {kind: system-error, disposition: not-applicable, rationale: The host research view owns system recovery.}
      - {kind: offline, disposition: not-applicable, rationale: The host research view owns connectivity.}
      - {kind: unauthorized, disposition: not-applicable, rationale: The host research view owns authorization.}
      - {kind: destructive-confirmation, disposition: not-applicable, rationale: No destructive action is available.}
      - {kind: destructive-undo, disposition: not-applicable, rationale: No destructive action is available.}
      - {kind: stale-conflict, disposition: not-applicable, rationale: Expiry represents staleness for this bounded record.}
  acceptance_scenarios:
    - id: AC-010
      requirement: REQ-010
      given: An unverified attributed claim.
      when: The reviewer opens the weak-signal record.
      then: [The claim is labeled assumed., Owner, trigger, and expiry are visible.]
      state_refs: [STATE-010]
      interaction_refs: [UX-010]
      verifier:
        disposition: blocked
        reason: Five-reviewer validation has not completed.
        owner: Research Lead
  tests: []
  metrics: []
  agents: []
  guardrails:
    - name: no-invented-evidence
      target: Every displayed claim retains its declared evidence class.
      traces: [REQ-010]
  traceability:
    - {from: EVID-010, through: [DD-010, REQ-010, AC-010], to: []}
  stages:
    - id: 01-understand
      outputs: [EVID-010, JTBD-010, JNY-010]
      gate: {id: GATE-01, requires: [EVID-010, JTBD-010, JNY-010], owner: Research Lead, threshold: {protocol: Research Lead gap review, pass_condition: Assumption owner trigger and expiry are present.}, verifier: {kind: checklist, ref: CHECKLIST-ASSUMPTION-GAPS}}
    - id: 02-identify
      outputs: [DD-010, REQ-010, AC-010]
      gate: {id: GATE-02, requires: [DD-010, REQ-010, AC-010], owner: Product Lead, threshold: {protocol: python scripts/check_spec_contract.py _spec.md, pass_condition: Zero checker errors and approval remains blocked.}, verifier: {kind: command, ref: python scripts/check_spec_contract.py _spec.md}}
    - id: 03-execute
      outputs: [UX-010, STATE-010]
      gate: {id: GATE-03, requires: [UX-010, STATE-010], owner: Design Lead, threshold: {protocol: Design Lead conformance review, pass_condition: Assumption status and expiry are represented.}, verifier: {kind: checklist, ref: CHECKLIST-DESIGN-CONFORMANCE}}
    - id: 04-validate
      outputs: [AC-010]
      gate: {id: GATE-04, requires: [AC-010], owner: Research Lead, threshold: {protocol: Research Lead protocol review, pass_condition: Five reviewer protocols are scheduled.}, verifier: {kind: checklist, ref: CHECKLIST-REVIEWER-SCHEDULE}}
    - id: 05-ship
      outputs: [REQ-010]
      gate: {id: GATE-05, requires: [REQ-010], owner: Product Lead, threshold: {protocol: Product Lead approval review, pass_condition: Approval remains blocked until the validation trigger closes.}, verifier: {kind: checklist, ref: CHECKLIST-APPROVAL-BLOCK}}
  change_log:
    - version: 1
      date: 2026-07-15
      changed_ids: [SPEC-sparse-research, EVID-010, REQ-010]
      reason: Initial draft with one explicit assumption.
      evidence: [EVID-010]
      approved_by: null
```