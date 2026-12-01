---
name: analysis-report-formatter
title: Format a concept or analysis report with a finding→opportunity spine
status: stable
description: Shapes an evidence-tagged synthesis into a stakeholder-ready report with a finding→opportunity spine — a one-sentence TL;DR, the core gap in three numbers, who/what/how sections, every finding paired with an opportunity — and lays it out as a single-source-of-truth cockpit read through lenses (persona / theme / exec) with a Persona × Pain matrix and a ranked prioritization leaderboard, every claim evidence-tagged. The structure an html-report-generator then renders. Use when a research or analysis synthesis must become a report stakeholders actually read; when leadership keeps replying "too long, what's the point?" to a readout; when you have findings (or evidence tags) but no spine and need a who/what/how arc; or when someone asks for an exec one-pager, a TL;DR-plus-numbers summary, a Persona × Pain matrix, or a ranked leaderboard of what to fix first — before the report is built.
metadata:
  phase: Understand
  duration: an hour
  title: Format a concept or analysis report with a finding→opportunity spine
  status: stable
  kind: module
  single_responsibility: Format a concept or analysis report with TL;DR, numbers, and a finding→opportunity spine.
  when_to_load:
  - A synthesis must be shaped into a stakeholder-ready report before it is built
  - Findings need to be paired with opportunities under a clear spine
  done_when:
  - The report opens with a one-sentence TL;DR and the core gap in 3 numbers
  - Every finding is paired with an opportunity; every claim is evidence-tagged
  - The spine is who/what/how (or equivalent) and skimmable in 10 seconds
  - A single-source-of-truth cockpit lays the evidence out through lenses (persona/theme/exec) with a Persona × Pain matrix + a ranked prioritization leaderboard
  subagent:
    dispatch_as: analysis-report-formatter-subagent
    reads: evidence-tagged findings + the audience
    emits: a structured report outline (markdown)
    handoff_to: html-report-generator
---

# Analysis Report Formatter

**TL;DR:** Shape a synthesis into a report a stakeholder gets in ten seconds — a one-sentence TL;DR, the
core gap in three numbers, who/what/how sections, every finding paired with an opportunity — AND lay it out
as a **single source of truth read through lenses** (a Persona × Pain matrix, a ranked prioritization
leaderboard, an exec cockpit), every claim evidence-tagged — the structure an `html-report-generator` then
renders.

## Overview

Shapes an evidence-tagged synthesis into a 10-second-skimmable report — a one-sentence TL;DR, the core
gap in three numbers, and every finding paired with an opportunity — so the `html-report-generator`
renders a structure stakeholders actually read. It matters because a report that leads with adjectives or
leaves findings unpaired buries the decision the research earned.

## When to use

- A research/analysis synthesis must become a stakeholder-ready report.
- Findings need a clear spine and an opportunity attached to each.

## When NOT to use

- You are building the HTML itself — that is `html-report-generator`.
- You only need a one-line decision — that is `design-decision-articulator`.

## Method (steps)

1. **Open with a one-sentence TL;DR.** The whole story if the reader stops after one line.
2. **State the core gap in three numbers (H11).** *If you reach for an adjective, replace it with a
   number from the data — "fast" becomes "0.9s".*
3. **Structure the spine.** who feels it · what the data says · how we act (or an equivalent skimmable arc).
4. **Pair every finding with an opportunity (H1).** *If a finding has no "How Might We", it is trivia —
   cut it or open it into an opportunity.*
5. **Tag every claim (H17).** observed / reported / assumed, with a source.
6. **Map it horizontally + make it one source of truth (H-cockpit).** Beyond the linear report, lay the
   evidence out as a **single source of truth read through lenses** — a **persona lens** (a Persona × Pain
   matrix: roles × pains, intensity-marked, read *across* to the shared spine), a **theme lens** (findings →
   opportunities), and an **exec cockpit** (KPIs · a heatmap · a **ranked prioritization leaderboard** · who /
   what matters / what's at risk / how). *If stakeholders can't see who feels what and what to solve first on
   one screen, the synthesis isn't decision-ready — build the matrix and the leaderboard.*
7. **Name the synthesis owner and hand off the completed Markdown outline.** The synthesis owner
  approves fidelity; `html-report-generator` owns rendering. When the outline is already approved and
  the request is interactive HTML, route it without reframing and name the design/implementation owner.

## Heuristics

- **H-cockpit single-source-of-truth `[GATE]`** — the synthesis is laid out as one truth read through lenses
  (persona / theme / exec), with a Persona × Pain matrix and a ranked prioritization leaderboard, so
  who-feels-what and what-to-solve-first are legible on one screen.
- **H17 evidence-tagging `[GATE]`** — every claim carries observed/reported/assumed + a source.
- **H11 eval-as-spec `[GATE]`** — the core gap is stated in numbers, not adjectives.
- **H1 understand-before-solution `[GATE]`** — findings precede opportunities; each finding earns its HMW.
- **H5 human-centered** — the reader gets the takeaway in 10 seconds (the repeat-back test).

## HITL configuration

- **Human role:** the synthesis owner. **Decides:** whether the spine and framing are faithful and
  approves the outline. **Agent role:** drafts the structure + the finding→opportunity pairs and
  **recommends** the framing; the human commits. **Override / default autonomy:** default =
  draft-and-recommend (level 1); the human may re-order the spine or reject an over-claimed finding.

## Worked example

De-identified CPG/beverage operator: the spec-change readout. TL;DR "people know *why* a spec changes,
not *what to do*"; core gap in **89% / 11% / 78%**; spine who(6 roles)/what(confidence + risk + alert
scores)/how(5 finding→**How Might We** bets); every claim tagged `[observed | F#]`. Handed to
`html-report-generator` to render.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "A linear report is enough" | A flat list of findings hides who-feels-what and what-to-solve-first; lay the evidence out as a single source of truth read three ways — a Persona × Pain matrix and a ranked leaderboard — so prioritization is legible on one screen. |
| "Adjectives read fine — the numbers are in the appendix" | The reader stops at the headline; if the core gap isn't in three numbers up front, the finding lands as opinion, not evidence. |
| "This finding is interesting even without an opportunity" | A finding with no How-Might-We is trivia that wastes the reader; pair every finding with an opportunity or cut it. |
| "Everyone knows where this claim came from" | A claim with no observed/reported/assumed tag and source can't be trusted or audited; tag every one before it ships. |
| "The TL;DR can run a few sentences" | A multi-sentence TL;DR fails the 10-second repeat-back test; compress the whole story into one sentence a stakeholder can repeat. |
| "We can order findings the way we collected them" | Collection order buries the strongest evidence; order findings by signal strength so the reader meets the strongest first. |

## Red Flags

- The synthesis is a flat list with no Persona × Pain matrix or ranked prioritization leaderboard
- "Who feels what" and "what to solve first" can't be seen on one screen
- The report opens with "fast", "low", or "confusing" instead of a number from the data
- A finding sits with no paired How-Might-We opportunity
- A claim appears with no observed/reported/assumed tag or source line
- The TL;DR runs more than one sentence and can't be repeated back
- The core gap is stated in zero or one number rather than three

## Verification

- [ ] A single-source-of-truth cockpit lays the evidence out through lenses (persona/theme/exec) `[observed]`
- [ ] A Persona × Pain matrix (roles × pains) + a ranked prioritization leaderboard are present `[observed]`
- [ ] The report opens with a one-sentence TL;DR (exactly one sentence)
- [ ] The core gap is stated in >=3 numbers, not adjectives (`grep` the gap section for digits)
- [ ] Every finding has a paired How-Might-We opportunity (1:1 finding-to-opportunity count)
- [ ] Every claim carries an evidence tag (`grep -c "\[observed\|reported\|assumed"` >= claim count)
- [ ] The synthesis owner is named and the completed Markdown outline hands to html-report-generator

## Failure modes

- **Adjectives, not numbers.** "Confidence is low" persuades no one — lead with the number from the data.
- **A finding with no opportunity.** A finding that goes nowhere wastes the reader — pair each with a How-Might-We.
- **Untagged claims.** A claim with no source can't be trusted — tag every one observed/reported/assumed.

## Eval signals

How you know it worked: (1) a one-sentence TL;DR opens the report; (2) the core gap is stated in ≥ 3
numbers; (3) every finding has an opportunity; (4) every claim is evidence-tagged. A report that leads
with adjectives instead of numbers **fails** — restate the gap in figures from the data.

## Output format

```markdown
# <Report> · TL;DR (one sentence)
## The core gap — 3 numbers
## Who feels it · ## What the data says · ## How we act (finding → How Might We)
## Single source of truth (lenses): Persona × Pain matrix · ranked prioritization leaderboard · exec cockpit (KPIs · heatmap · who / what matters / what's at risk / how)
```

## Micro-decisions

The small judgment calls that serve the findings schema:

- **Each finding is one row with a single evidence tag** (`observed`/`reported`/`assumed` + source) so a claim can't outrun its data. `[observed]`
- **Findings are ordered by signal strength**, not collection order — the reader meets the strongest evidence first. `[reported]`
- **A finding with no source is held back**, never promoted to a headline. `[assumed: discipline]`

## Related skills

- html-report-generator — renders this structure as a branded HTML report
- research-synthesis — supplies the evidence-tagged findings
- Template: `../../references/templates/1-1-Understand_research-report.template.md`
- Framework: extreme-clarity (numbers not adjectives) + evidence-tagging
- Library: `optional companion skill: research-synthesis`
