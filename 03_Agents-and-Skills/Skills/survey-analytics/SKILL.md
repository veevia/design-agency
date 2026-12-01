---
name: survey-analytics
title: Turn survey responses into evidence-tagged findings
status: stable
description: Analyze raw survey responses into findings that each carry an observed/reported/assumed tag and a source, with honest small-n confidence and illustrative figures marked. Use when survey or questionnaire responses exist and must be synthesised into sourced findings, or a readout must separate what was observed from what was reported from inference; when someone shares a response CSV or export and asks to pull out the themes, says "the data's back — what can we actually claim?", worries about overclaiming "users want X" on a small n, or wants decision-critical findings flagged for a human gate — even without naming survey analysis. Load in Understand.
metadata:
  phase: Understand
  duration: 0.5-1 day
  title: Turn survey responses into evidence-tagged findings
  status: stable
  kind: module
  single_responsibility: Turn raw survey responses into evidence-tagged findings with honest small-n confidence.
  when_to_load:
  - Survey responses exist and must be analyzed into sourced findings
  - A readout must separate what was observed from what was reported from inference
  done_when:
  - Every finding carries observed/reported/assumed + a source; no bare claims survive
  - Small-n is reported honestly (n + confidence); no "users want" off a handful
  - Any figure not from a real run is marked [illustrative] and never tagged observed/reported
  - Decision-critical findings carry a DESIGNED human gate (role + evidence + recommend/commit split)
  applies-to: survey analysis, response synthesis, finding extraction
  subagent:
    dispatch_as: survey-analytics-subagent
    reads: raw survey responses (quantitative + open-text)
    emits: evidence-tagged findings with IDs + sources
    handoff_to: persona-archetype-creator
---

# Survey Analytics

**TL;DR:** Convert raw responses into findings that each carry an `observed`/`reported`/`assumed` tag
and a source, report small-n honestly, and design the human gate on anything decision-critical — so the
team acts on sourced signal, not on a vivid number.

## Overview

Converts raw survey responses into findings that each carry an observed/reported/assumed tag and a source,
reports small-n honestly, and designs the human gate on anything decision-critical. It matters because
nine vivid responses dressed as proof, or an inference promoted to data, drives the team to act on noise
instead of sourced signal.

## When to use

- Survey responses (quantitative + open-text) exist and must become findings.
- A readout must distinguish what you saw, what people said, and what you inferred.

## When NOT to use

- No responses yet — build the instrument with `survey-creator` first.
- You need a model (persona/JTBD) from findings that already exist — go downstream.
- You want reactions to a shipped thing — that is `uxr-feedback-assist` (Learn).

## Method (steps)

1. **Compute the quantitative read.** Distributions, segments, and confidence — never overclaim on
   small n (H2). Report the denominator with every percentage. *If n < 10, report findings as
   directional and never say "most users" — say "6 of 9".*
2. **Code the open-text.** Cluster open responses into themes; count how many sources support each.
3. **Evidence-tag every finding (H17).** `observed` (what you saw) / `reported` (what people said) /
   `assumed` (your inference). Separate the three; *if you cannot name the source line, the claim is
   `assumed` until you can.*
4. **Mark illustrative figures.** Any figure not from a real run is `[illustrative]` and is never the
   support a finding rests on — the weight comes from a cited source, not a count.
5. **Design the gate on decision-critical findings (H12).** For any finding that will drive an
   irreversible/human-accountable decision, write the one-line gate: named deciding **role** + the
   **evidence** (finding IDs + source trail) + the **recommend/commit split** (the analysis recommends;
   the role commits; the agent never commits).
6. **Hand off** the finding IDs to `persona-archetype-creator`, `analysis-report-formatter`, or the named
  research-outcome owner. A route-away to `survey-creator` passes the research question, participant
  profile, target n, and research lead owner rather than leaving those fields unresolved.
7. **Stamp provenance on the readout (H10/H17) `[GATE]`.** Close with a provenance footer that names the
   **Owner** accountable for the readout, the **source/audit trail** every finding re-derives from (the
   export + the row-level source, by finding ID), and a dated **Revisit** for when the open assumptions get
   re-sampled. Keep the read **numeric** — every finding and theme carries its count and denominator. *A
   finding with no owner and no re-derivable trail is an opinion with a percent sign.*

## Heuristics

- **H2 evidenced-job `[GATE]`** — findings tie to a real job; unsupported claims labeled assumptions.
- **H17 evidence-tagging `[GATE]`** — every finding carries a tag + source; placeholders are `[illustrative]`.
- **H12 HITL checkpoints `[GATE]`** — decision-critical findings carry a designed human gate.
- **H10 observability** — the trail from raw response → finding is inspectable and re-derivable.

## HITL configuration

- **Human role:** the decision owner the finding serves (e.g. a delivery sponsor). **Decides:** any
  irreversible action the finding recommends (greenlight, change a flow, commit budget). **Agent role:**
  produces tagged findings and **recommends**; never commits the action. **Override / default autonomy:**
  default = analyze-and-recommend (autonomy level 1); the human may raise to auto-publish a read-only
  readout or lower to review each finding's tag. A finding with no source is escalated, not published.

## Worked example

Responses (de-identified CPG/beverage operator, **n=9**): **F1: 89% understand what *triggers* a spec
change [reported | survey n=9]**; **F2: 89% say the notification does not make the *action* clear
[reported | survey n=9]**; **F3: 78% do not receive *relevant* notifications [reported | survey n=9]**;
top risk = specification inconsistencies, **6/9 [reported]**. Synthesis: detection works; the
signal-to-action workflow is the gap **[assumed → to test]**. Any worked tally beyond the cited
percentages is **[illustrative]**. Designed gate: **F2 *recommends* a workflow redesign; the program
sponsor *commits* the change, deciding on F1–F3's response trail — the agent never commits.**

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "The percentage tells the story without the n" | A percentage with no denominator hides a small-n claim; report n with every figure and say "6 of 9", never "most users". |
| "This pattern is clearly what users want" | Promoting an assumed inference to observed fabricates certainty; tag it `assumed` and route it to a test. |
| "A representative count makes the finding land" | A made-up tally is weak provenance the finding can't rest on; mark any non-real figure `[illustrative]` and cite a real source. |
| "We carried the key finding to HITL" | "Carried to HITL" is not a gate; write the role + evidence + recommend/commit split or the decision has no owner. |
| "Nine responses is enough to call it" | A handful of responses is directional signal, not proof; report findings as directional and never overclaim. |

## Red Flags

- A percentage appears with no denominator (n)
- An `assumed` inference is stated as `observed` fact
- A finding rests on an `[illustrative]` figure rather than a cited source
- A "human gate" is named but has no role + evidence + recommend/commit split
- The readout says "most users" off fewer than ten responses

## Verification

- [ ] 100% of findings carry an observed/reported/assumed tag + source (`grep -c "\[observed\|reported\|assumed"` >= finding count)
- [ ] Every percentage reports its denominator (`grep` for "n=" / "of 9")
- [ ] 0 illustrative figures are tagged observed/reported (`grep "\[illustrative\]"` cross-check)
- [ ] Every decision-critical finding carries a designed gate with role + recommend/commit split
- [ ] No finding rests on an invented count — each traces to a quoted source line
- [ ] A provenance footer names an **Owner**, a **source/audit trail** (finding IDs → export), and a dated **Revisit** `[observed]`
- [ ] Sourced finding IDs hand to a named downstream owner; route-away names target n and research lead

## Failure modes

- **Small-n overclaiming.** Nine responses is a signal, not a proof — report n and confidence; never
  "users want" off a handful. Detect by: every percentage in the readout shows its denominator.
- **Inference dressed as data.** Promoting an `assumed` to `observed` fabricates certainty — tag it
  `assumed` and route it to a test. Detect by: each finding's tag traces to a quoted source line.
- **Invented counts carrying a finding.** A made-up "6 of 9" as the support is weak provenance — mark
  any non-real figure `[illustrative]` and rest the finding on a cited source.
- **Naming a gate without designing it.** "Carried to HITL" is not a gate — write role + evidence +
  recommend/commit split.

## Eval signals

How you know it worked: (1) 100% of findings carry an observed/reported/assumed tag + source;
(2) every percentage reports its denominator (n); (3) 0 illustrative figures are tagged observed/
reported; (4) every decision-critical finding carries a designed gate. A readout with any untraceable
finding **fails** — re-source or demote to `assumed`/`[illustrative]`.

## Output format

```markdown
## Findings — <topic> (n=<n>)
- F1: <finding>. [observed | <src>]
- F2: <what people said>. [reported | <src>]
- F3: <inference, to test>. [assumed]
- (no real run: every figure [illustrative]; no finding rests on it)
- Gate (designed): <Fid> recommends; <named role> commits <action>, deciding on <evidence> — agent never commits
```

## Micro-decisions

The small judgment calls that serve the survey-findings schema:

- **Every metric reports its n** — a percentage without a denominator is a hidden claim. `[observed]`
- **Findings separate `did` from `said`** — behavioural signal outweighs stated preference. `[reported]`
- **A low-n finding is flagged `assumed`**, never stated as fact. `[assumed: small-n]`

## Related skills

- survey-creator — built the instrument these responses came from
- persona-archetype-creator · jtbd-creator — model the job from these findings
- research-outcome-hub — the synthesis home for the findings
- Template: `../../references/templates/1-1-Understand_research-report.template.md` — where these findings are written up
- Framework: evidence-tagging — the observed/reported/assumed discipline every finding uses
- Library: `optional companion skill: research-synthesis` — pattern-find across responses, then decide
