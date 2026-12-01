---
name: observability-and-instrumentation
title: Instrument a change with logs, metrics, traces, and alerts
status: stable
description: 'Instruments a change so it is observable in production: structured (JSON) logging with correlation IDs, RED metrics (Rate, Errors, Duration), OpenTelemetry tracing across service hops, and symptom-based alerting wired to a runbook. For an agentic product it also instruments the agent itself — decision, confidence score, human override, and a trace of signal → inform → risk — so you can answer "what did the agent do and why" after the fact. Use when a change ships to production, an incident had no signal, an alert is noisy, or an agent decision needs an audit trail. De-identified.'
metadata:
  phase: Ship
  duration: 45-90 min
  title: Instrument a change with logs, metrics, traces, and alerts
  status: stable
  kind: module
  single_responsibility: Instrument a change with logs, metrics, traces, and alerts.
  when_to_load:
  - A change ships to production and must be observable (logs, RED metrics, traces, alerts)
  - An incident had no signal, an alert is noisy, or an agent decision needs an audit trail
  done_when:
  - The critical path emits structured logs, RED metrics, and end-to-end traces
  - Alerts are symptom-based with a runbook, and agent decisions/confidence/overrides are instrumented
  subagent:
    dispatch_as: observability-subagent
    reads: a change + its critical paths + the agent decision flow (signal → inform → risk)
    emits: an instrumentation plan (logs/metrics/traces) + symptom alerts with runbooks
    handoff_to: shipping-and-launch
---

# Observability And Instrumentation

**TL;DR:** Instrument the change with structured logs, RED metrics, OpenTelemetry traces, and symptom-based alerts wired to runbooks — and for the agent, log every decision, confidence score, and override — so production failures are visible and an agent's "why" is auditable.

## Overview

Makes a change observable before it ships: structured logs, RED metrics, distributed traces, and alerts
that fire on user-facing symptoms, not internal noise. It matters because an agentic product makes
confident decisions, and without instrumentation you can't tell a correct recommendation from a hallucinated
one after it has reached a user.

## When to use

- A change ships to production and must be observable (logs, RED metrics, traces, alerts).
- An incident had no signal, an alert is noisy, or an agent decision needs an audit trail.

## When NOT to use

- You are gating the change in CI — that is `ci-cd-and-automation`.
- You are hardening it against attack — that is `security-and-hardening`.
- You are running the rollout — that is `shipping-and-launch` (it consumes these signals).

## Method (steps)

1. **Emit structured logs with a correlation ID (H4).** JSON logs, one event per line, a request/trace ID
   threaded through every hop so a single user action is reconstructable. *If a log line has no
   correlation ID, it is unjoinable noise — add one.*
2. **Instrument RED metrics on every critical path (H5).** Rate, Errors, Duration per endpoint and per
   agent step; a latency histogram, not just an average. *When a path has no error counter, you cannot
   alert on it — instrument before you ship.*
3. **Trace end-to-end with OpenTelemetry (H8).** Spans across service hops; for the agent, span the
   `signal → inform → risk` flow so a slow or wrong recommendation is traceable to its stage.
4. **Instrument the agent decision (H14).** Log decision, confidence (0-100), provenance, and any human
   override as a first-class event — an override is the highest-signal training data you have.
5. **Alert on symptoms with a runbook (H6) `[GATE]`.** Alerts fire on user-facing symptoms (error rate,
   p99 latency) with a linked runbook. *If an alert has no runbook, it is a page with no answer — block
   it until the runbook exists.*
6. **Tag the signal evidence (evidence discipline) `[GATE]`.** Every threshold and baseline (the p99
   target, the error-rate trigger, the confidence floor) is marked `[observed]` / `[reported]` /
   `[assumed]` — at least three tags — so a responder can tell a measured baseline from a guessed one.

## Heuristics

- **H6 symptom-alert-with-runbook `[GATE]`** — alert on user-facing symptoms; every alert links a runbook.
- **H4 structured-logs** — JSON logs with a correlation ID, so one action is reconstructable end-to-end.
- **H5 RED-metrics** — Rate/Errors/Duration on every critical path, latency as a histogram not a mean.
- **H14 instrument-the-agent** — decision + confidence + override are logged as first-class events.

## Data structure

The configurable instrumentation spec:

```yaml
logs: {format: json, correlation_id: required, level: info|warn|error}
metrics:                               # RED, per critical path + per agent step
  rate: req/s
  errors: count + ratio
  duration: histogram (p50/p95/p99)
agent_events:                          # the agentic audit trail
  - {decision: <>, confidence: 0-100, provenance: [<citation>], override: {by: <>, rationale: <>}}
traces: {provider: opentelemetry, spans: [signal, inform, risk]}
alerts: [{symptom: error-rate|p99|saturation, threshold: <>, runbook: <link>}]   # runbook required
```

## HITL configuration

- **Human role:** the on-call owner (the responder). **Decides:** approves the alert thresholds and owns
  the runbook each alert links. **Agent role:** proposes instrumentation and **recommends** thresholds;
  the human commits. **Override / default autonomy:** default = propose-and-wire (level 1); a human may
  tune a threshold with a logged reason, but shipping an alert with no runbook is not an allowed override.

## Worked example

On a CPG / food-&-beverage operator's agentic platform, a risk recommendation reached a user wrong and
the team had **zero signal** — no trace, no confidence logged. Instrumenting it: JSON logs with a trace
ID, RED metrics per agent step, an OTel span over `signal → inform → risk`, and a decision event capturing
confidence (this one fired at **38/100**, below the 70 threshold) plus the analyst's override and
rationale. A symptom alert ("agent error-rate > 2% over 5 min") now links a runbook. Post-change, the
same failure is traceable to the `risk` span in seconds, and the 38/100 low-confidence event would have
auto-escalated. 🟢 Observable and auditable.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "The logs are fine, we can grep them" | Unstructured logs with no correlation ID cannot be joined across hops, so one user action is unrecoverable during an incident. |
| "An average latency number is enough" | An average hides the p99 tail where real users are actually timing out and churning. |
| "We'll add tracing if we ever need it" | You need it precisely when production is on fire, which is the worst possible time to start instrumenting. |
| "The agent's confidence score isn't worth logging" | Confidence and overrides are the only evidence that distinguishes a good recommendation from a confident hallucination. |
| "Alert on every internal error" | Alerting on internal noise trains responders to ignore pages, so the one real symptom alert gets muted too. |

## Red Flags

- Log lines with no correlation/trace ID, so events can't be joined across services
- A critical path with no error counter or latency histogram
- An alert that fires with no linked runbook telling the responder what to do
- An agent decision reaching a user with no confidence score or provenance logged
- Alerts tuned to internal causes (CPU, a specific exception) instead of user-facing symptoms

## Verification

- [ ] Every critical path emits RED metrics (query the metrics dashboard for rate/errors/duration)
- [ ] A single user action is reconstructable end-to-end by correlation ID (grep one trace ID across logs)
- [ ] A distributed trace spans signal → inform → risk for an agent decision (open the trace in the UI)
- [ ] Each alert links a runbook and fires on a symptom threshold, e.g. error-rate > 2% (review alert config)
- [ ] An agent decision event logs decision + confidence (0-100) + any override (inspect the event payload)
- [ ] Each threshold/baseline rationale carries an `[observed]`/`[reported]`/`[assumed]` tag — at least three (grep the spec)
- [ ] Verified live signals end with `Next handoff: shipping-and-launch`; a pre-deployment plan names the same handoff as conditional on instrumentation verification

## Output format

```markdown
## Instrumentation — <change>
- Logs: JSON · correlation_id · levels  ·  Metrics (RED): rate · errors · duration(p50/p95/p99)
- Traces: OpenTelemetry · spans signal → inform → risk
- Agent events: decision · confidence 0-100 · provenance · override(by + rationale)
- Alerts: <symptom> threshold <n> → runbook <link>  (runbook required)
- Observable: 🟢/🟡/🔴
- Next handoff: shipping-and-launch
```

## Micro-decisions

- **What to log vs sample** — errors always; high-volume success paths are sampled. `[observed]`
- **Alert threshold** — set to the user-pain point (p99/error-rate), not the internal cause. `[reported]`
- **Confidence floor for auto-escalate** — below a set score the decision escalates to a human. `[assumed: tuned-in-Learn]`

## Failure modes

- **Unstructured logs.** Free-text lines with no correlation ID can't be joined — emit JSON with a trace
  ID threaded through every hop.
- **Average-only metrics.** A mean hides the p99 tail where users churn — record latency as a histogram
  and alert on the tail.
- **Runbook-less alert.** A page with no answer burns out on-call — block any alert until it links a
  runbook with the first step.
- **Opaque agent.** A decision with no confidence or provenance can't be audited — log decision,
  confidence, and override as first-class events.

## Eval signals

A critical path with no error metric **fails** the readiness check; an alert with no runbook is **rejected**
at the gate; and an agent decision logged with no confidence score (0-100) **kills** observability sign-off
until it is instrumented — the low-confidence example fired at 38/100, below the 70 threshold.

## Related skills

- ci-cd-and-automation — ships the instrumentation through the pipeline as a gated change
- shipping-and-launch — consumes these metrics and alerts as the rollout's go/no-go signals
- security-and-hardening — ensures no secret or personal data leaks into a log line
- **Framework:** evidence-tagging — a logged decision is `observed` evidence; a missing one is an `assumed` gap
- **Template:** `../../references/templates/4-1-Learn_evidence-brief.template.md` — the metrics this instrumentation feeds into Learn
- **Library:** `optional companion skill: house-principles` — "evidence > opinion" — a dashboard, not a hunch, says it works
