---
name: harness-builder
title: Build the runnable harness that wires an agent to its eval
status: stable
description: Build the runnable harness that wires an agent's prompt, context, tools, and data into a loop that runs against the eval and logs every step for replay. The single-job split-out from agent-skills-creator. De-identified by construction. Use when an agent's prompt, context, and tools exist and a runnable scaffold is needed to run it end-to-end against its eval set; when every input, tool call, and intermediate state must be logged so a run is scoreable and replayable; when irreversible write-backs must be stubbed behind a gate so the harness never executes them for real; or when failures must be isolated per case — even without naming "harness."
metadata:
  phase: Execute
  duration: 1-2 days
  title: Build the runnable harness that wires an agent to its eval
  status: stable
  kind: module
  single_responsibility: Build the runnable harness that wires an agent to its eval and logs every step.
  when_to_load:
  - An agent's prompt + context + tools exist and a runnable scaffold is needed
  - An agent must be run against its eval set with full step logging
  done_when:
  - The harness runs the agent end-to-end against the eval set and emits a score
  - Every step (input, tool call, intermediate state) is logged for replay
  - Irreversible actions are stubbed/gated, never executed in the harness without a human gate
  applies-to: agent harness, runnable scaffold, observability
  subagent:
    dispatch_as: harness-builder-subagent
    reads: prompt spec + context spec + tool specs + eval spec
    emits: a runnable harness spec + step logs
    handoff_to: agent-harness-eval-assist
---

# Harness Builder

**TL;DR:** Wire the prompt, context, tools, and data into a runnable loop that executes against the eval
set and logs every step — with irreversible actions stubbed behind a gate — so a run is scoreable and
replayable, not a black box.

## Overview

Wires the prompt, context, tools, and data into a runnable loop that executes against the eval set and
logs every step, with irreversible actions stubbed behind a gate. It matters because a run you can't
score or replay is a black box, and a harness that executes a real write-back is dangerous.

## When to use

- The prompt, context, and tools exist and need a runnable scaffold.
- An agent must be run against its eval with full step logging.

## When NOT to use

- The eval itself is the need — that is `agent-harness-eval-assist`.
- The tool integrations are the need — that is `mcp-integration-designer`.
- You are hardening for production — that is `deployment-readiness-assist`.

## Method (steps)

1. **Assemble the loop.** Wire prompt + context + tools + data into the agent loop for the chosen
   pattern.
2. **Bind the eval (H11).** Point the harness at the eval set so a run produces a score, not just output.
3. **Log every step (H10).** Record inputs, tool calls, intermediate state, and outputs for replay.
4. **Stub the irreversibles (H13).** *If an action is irreversible (write-back, release, merge), stub or
   gate it* — the harness never executes it for real without a human gate.
5. **Make it re-runnable.** One command runs the whole set; failures are isolatable to a case.
6. **Hand off** the runs + logs to `agent-harness-eval-assist`.
7. **Tag the run's findings with evidence (H17).** Label each result `observed` / `reported` /
   `assumed`; the run summary carries **≥3** such tags so a pass/iterate call is auditable, not asserted.

## Heuristics

- **H10 observability `[GATE]`** — every step is logged and a run is replayable.
- **H11 eval-as-spec `[GATE]`** — the harness runs against the eval and emits a score.
- **H13 recoverable-vs-irrecoverable `[GATE]`** — irreversible actions are stubbed/gated in the harness.
- **H14 failure-mode design** — the harness handles partial completion, loops, and tool errors gracefully.

## Data structure

The configurable schema — a golden set + thresholds + guardrails, frozen before the build:

```yaml
eval:
  golden_set: [{case: G1, signal: <>, expected_agent: <>, expected_human: <>}]   # include a negative case (e.g. G2)
  upside: [{metric: <>, baseline: <>, target: <>}]
  guardrails: [{metric: <>, bound: <must not breach>}]
  kill: "< X% after N iterations OR any guardrail breached"
```

## HITL configuration

- **Human role:** the eng lead. **Decides:** approves running the harness against real (vs synthetic)
  data and lifts any stub. **Agent role:** builds and **recommends** the harness; the human authorizes
  real-data runs. **Override / default autonomy:** default = run-on-synthetic (level 1); raising to
  real-data or un-stubbing an irreversible action is an explicit human gate, never automatic.

## Worked example

Agent (de-identified CPG/beverage operator): spec-impact. Harness wires the prompt + 8k context + the
ontology/data tools into a routing→chaining loop, runs the 30-case eval set, and emits a pass rate. Every
step logged (input spec change → tool calls → impact decision → evidence refs) for replay. The
"write the action back to the spec system" step is **stubbed** — the harness records the intended write
but never executes it (irreversible → human gate). First run: 0.93 pass < 0.95 gate → does not proceed;
logs pinpoint 2 failing cases. 🟡 Iterate · trigger: ≥0.95 · expiry: this sprint. Handed to eval-assist.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "We can debug from the final output alone" | A run you can't replay can't be debugged; log inputs, tool calls, and state for every step. |
| "Let the harness do the real write-back" | A test that writes to production is dangerous; stub or gate every irreversible action. |
| "Just look at the output to see if it worked" | Running for vibes wastes the eval; bind the harness to the eval set and emit a number. |
| "If the run fails we'll see it in the logs" | A run that fails as a blob hides the cause; make failures isolatable to a single case. |

## Red Flags

- Steps that run without input/tool-call/state logging
- An irreversible action executed for real inside the harness
- A run that emits output but no score
- Failures that can't be traced to a specific case

## Verification

- [ ] One command runs the full eval set and emits a score (a number)
- [ ] 100% of steps are logged for replay — grep the logs for each step
- [ ] 0 irreversible actions execute without a human gate — confirm each is stubbed
- [ ] A failing run isolates to a specific case, not a blob
- [ ] The run summary carries **≥3** `observed`/`reported`/`assumed` evidence tags on its findings (grep for the tags)
- [ ] The `Harness Engineering Lead` owns replacement of any stub with a live adapter, and the final `Next handoff:` sends runs/logs to `agent-harness-eval-assist`

## Failure modes

- **No step logging.** A run you can't replay can't be debugged — log inputs, tool calls, and state for
  every step.
- **Executing irreversibles in the harness.** A test that writes to production is dangerous — stub/gate
  every irreversible action.
- **Output without a score.** Running for vibes wastes the eval — bind the harness to the eval set and
  emit a number.
- **Unisolatable failures.** A run that fails as a blob hides the cause — make failures traceable to a
  case.

## Eval signals

How you know it worked: (1) one command runs the full eval set and emits a score; (2) 100% of steps are
logged for replay; (3) 0 irreversible actions execute without a human gate; (4) failures isolate to a
case. A harness that emits output but no score, or executes a real write-back, **fails** — bind the eval
and stub the irreversible.

## Output format

```markdown
## Harness — <agent>
- Loop: prompt + context + tools + data (pattern: <named>)
- Eval bound: <set>, score: <n> vs gate <n>
- Logging: <steps logged>  ·  Replay: yes
- Irreversibles: <stubbed/gated list>
- Run decision: 🟢/🟡/🔴
- Owner: Harness Engineering Lead  ·  Next handoff: agent-harness-eval-assist
```

## Micro-decisions

The small judgment calls that serve the golden-set schema (structure from the SFO synthetic-field-ops eval spec):

- **The golden set includes a deliberate negative case** so the critic is tested, not just the happy path. `[observed]`
- **Every metric has a fail comparator** — a "must" with no test can't fail. `[reported]`
- **Thresholds are frozen before the run** so the harness can't move its own goalposts. `[assumed: method]`

## Related skills

- prompt-designer · context-engineer · mcp-integration-designer — the layers the harness wires
- agent-harness-eval-assist — the eval the harness runs against
- deployment-readiness-assist — hardens the harness for production
- Template: `../../references/templates/3-1-Build_test-plan.template.md` — the eval the harness runs
- Framework: long-horizon-execution — the executor↔reviewer loop, eval-gated
- Library: `optional companion skill: webapp-testing` — runnable test-harness patterns
