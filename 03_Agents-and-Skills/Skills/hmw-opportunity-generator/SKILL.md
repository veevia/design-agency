---
name: hmw-opportunity-generator
title: Convert pain points into open How-Might-We opportunities
status: stable
description: Reframes ranked pain points into open "How Might We" opportunity statements — broad enough to invite many solutions, narrow enough to act on — de-duplicated and clustered, each traceable to its pain and source finding, so the solution space opens without pre-deciding the answer. The single-job split-out from problem-definition-assist. Use when pains are mapped and the solution space must be opened as opportunities; when the team is jumping straight to features and the problem needs reopening as an open question; when you want opportunity statements broad enough to invite ideas yet still actionable; or when someone says "we keep locking the first solution — reframe these complaints as opportunities without baking in the fix," even if they never say "How Might We."
metadata:
  phase: Identify
  duration: 0.5 day
  title: Convert pain points into open How-Might-We opportunities
  status: stable
  kind: module
  single_responsibility: Convert mapped pain points into open How-Might-We opportunity statements.
  when_to_load:
  - Ranked pains exist and the solution space must be opened as opportunities
  - A team is jumping to features and needs the problem re-opened as HMW
  done_when:
  - Each top pain becomes an HMW that is neither too broad (un-actionable) nor too narrow (a solution)
  - Every HMW traces to a pain and its source finding
  - HMWs are de-duplicated and clustered so prioritization has clean candidates
  applies-to: opportunity framing, How-Might-We generation
  subagent:
    dispatch_as: hmw-generator-subagent
    reads: ranked pain map
    emits: clustered HMW opportunity statements
    handoff_to: hypothesis-creator
---

# HMW Opportunity Generator

**TL;DR:** Reframe each top pain as an open "How Might We…" — broad enough to invite many solutions,
narrow enough to act on — so the team explores the space instead of locking the first feature.

## Overview

Reframes each ranked pain into an open How-Might-We — broad enough to invite many solutions, narrow enough to act on
— and clusters them for prioritization. It matters because a team that jumps straight to features locks the first
idea; calibrated HMWs keep the solution space open while staying traceable to evidence.

## When to use

- Pains are mapped and ranked, and you want to open the solution space as opportunities.
- A team is racing to features and the problem needs re-opening.

## When NOT to use

- Pains are not yet mapped — go to `pain-point-mapper`.
- You need a testable bet, not an open question — that is `hypothesis-creator`.
- You need to rank opportunities for build — that is `pathfinder-prioritizer`.

## Method (steps)

1. **Take the ranked pains.** Start from the top of the pain map.
2. **Reframe each as HMW (H1).** "How might we [enable outcome] for [role] so [pain dissolves]?" Keep the
   verb open — no baked-in mechanism.
3. **Calibrate the aperture.** *If an HMW names a mechanism it's a solution — broaden it; if it could
   read "HMW improve quality" it's un-actionable — narrow it.* Aim for the middle.
4. **Trace each HMW (H17)** to its pain and source finding.
5. **De-dupe and cluster.** Merge near-duplicates; group HMWs into themes so prioritization gets clean
   candidates.
6. **Hand off** the clustered HMWs to `hypothesis-creator` / `pathfinder-prioritizer`.
7. **Stamp provenance on the promoted HMWs (H17).** Each HMW promoted toward the POV names an **owner**
   who carries it forward, the **source** finding/pain it traces to, and a **revisit** trigger — so the
   top opportunities are auditable, not anonymous.

## Heuristics

- **H3 problem-framing convergence** — opportunities stay tied to the one problem, not a new scatter.
- **H1 understand-before-solution `[GATE]`** — HMWs open the space; they do not name the fix.
- **H17 evidence-tagging `[GATE]`** — each HMW traces to a pain + finding.
- **H5 human-centered** — each HMW is framed around a role's outcome, not a feature.

## Data structure

The configurable schema — the HMW funnel (one HMW per ranked pain, 1–3 promoted to the POV):

```yaml
hmws:
  - {id: HMW-1, hmw: "How might we <>?", from_pain: P#, source: F#, priority: high|med|low}
funnel: {generate: <n>, vote: <method>, promote_to_pov: [HMW-#]}   # generate many → validate → prioritise → commit
```

## HITL configuration

- **Human role:** the design lead. **Decides:** which HMW clusters advance to prioritization. **Agent
  role:** generates and clusters HMWs; **recommends** the set, the human curates. **Override / default
  autonomy:** default = generate-and-recommend (level 1); the human may re-aperture an HMW (broaden/
  narrow) or reject one as a smuggled solution. Advancing clusters is a human call.

## Worked example

From the pain map (de-identified CPG/beverage operator): P1 "alert doesn't say the action" → **"HMW make
every spec-change alert action-bearing — trigger · impact · action · owner · due — for the role that
must act?"** [traces P1, F2]. P3 "can't see blast radius" → **"HMW show the end-to-end blast radius of a
spec change across suppliers, sites, and markets?"** [traces P3]. Calibration check: neither is "improve
quality" (too broad) nor "add a button" (too narrow). Clustered under *signal-to-action* and *impact-
visibility*. 🟢 Handed to hypothesis + prioritization.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "How might we improve compliance covers it" | An HMW that broad can't be acted on; narrow it to a specific role and outcome. |
| "How might we add a dashboard is a good HMW" | Naming a mechanism pre-decides the fix; reframe to the outcome so the option space stays open. |
| "This opportunity is obviously worth pursuing" | An HMW off no pain is invention; cite the pain and source finding or drop it. |
| "More HMWs is always better" | Ten near-identical HMWs drown prioritization; de-dupe and cluster before handing off. |

## Red Flags

- An HMW that names a mechanism or feature instead of an outcome
- An HMW so broad it reads like a mission statement
- An HMW with no traced pain or finding ID
- A pile of near-duplicate HMWs handed to prioritization unclustered

## Verification

- [ ] Every HMW traces to a pain + finding ID (grep the output for `P#`/`F#`)
- [ ] 0 HMWs name a mechanism — all stay solution-agnostic
- [ ] HMWs are de-duped and grouped into ≥1 named cluster
- [ ] Each HMW passes the not-too-broad / not-too-narrow check
- [ ] Each promoted HMW names an owner, traces to its source finding/pain, and carries a revisit trigger (provenance on the top HMWs)

## Failure modes

- **HMW too broad.** "HMW improve compliance" can't be acted on — narrow to a role and an outcome.
- **HMW that is a solution.** "HMW add a dashboard" pre-decides the fix — reframe to the outcome.
- **Untraced HMW.** An opportunity off no pain is invention — cite the pain + finding.
- **Duplicate sprawl.** Ten near-identical HMWs drown prioritization — de-dupe and cluster first.

## Eval signals

How you know it worked: (1) every HMW traces to a pain + finding; (2) 0 HMWs name a mechanism (all stay
open); (3) HMWs are de-duped and clustered; (4) each passes the not-too-broad / not-too-narrow check. An
HMW that smuggles a solution **fails** — reframe to the outcome.

## Output format

Every completed HMW set names the design owner who curates it and explicitly hands 1–3 deduplicated,
source-traced opportunities to `hypothesis-creator` or `pathfinder-prioritizer`. Missing pain rows block
artifact completion; provided eval/source rows must be used rather than replaced with an intake checklist.

```markdown
## HMW Opportunities — <problem>
- Cluster: signal-to-action
  - HMW <…>? [traces: P1, F2]
- Cluster: impact-visibility
  - HMW <…>? [traces: P3]
```

## Micro-decisions

The small judgment calls that serve the HMW schema (funnel from the canonical journey-map template):

- **One HMW per ranked pain / challenge** — preserves traceability (C# → HMW); nothing invented. `[reported]`
- **Phrasing stays solution-agnostic** ("state the action", not "add a button") to keep the option space open. `[observed]`
- **The HMW funnel ends in 1–3 promoted to the POV** — generate many, validate, prioritise, commit. `[assumed: method]`

## Related skills

- pain-point-mapper — supplies the ranked pains
- hypothesis-creator — turns an HMW into a testable bet
- pathfinder-prioritizer — ranks the HMW clusters for build
- problem-statement-builder — the statement the HMWs open
- Template: `../../references/templates/1-4-Understand_journey-map.template.md` — the opportunity column HMWs populate
- Framework: evidence-tagging — each HMW traces to a pain + finding
- Library: `optional companion skill: how-might-we` · `how-might-we-voting` — canonical HMW craft + selection
