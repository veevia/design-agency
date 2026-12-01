# REQ-030 Implementation Plan

## Receiver

- Framework: `superpowers`
- Entry point: `subagent-driven-dev`
- Sole router owner: `superpowers`

## Build Sequence

1. Read the frozen spec, PRD, design-system, trust-architecture, design, prototype, Execute conformance, Verify report, and `WI-030` work item.
2. Implement exactly `REQ-030`: `Show one evidence-backed action.`
3. Preserve `AC-030` and its canonical `test` verifier disposition.
4. Run the unchanged `GATE-04` verifier and retain all five canonical gates.
5. Return implementation evidence without reopening product or design decisions.

## Stop Conditions

- Stop when any required input is absent, empty, symlinked, outside the repository, or hash-mismatched.
- Stop when the contract target, entry point, requirement, metric, verifier, or gate differs from the frozen handoff.