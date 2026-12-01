---
name: feedback-collector
title: Structure raw reactions into evidence-tagged signal
status: stable
description: 'Structure raw feedback that already exists: session notes, usability observations, participant comments, a heap of quotes, or a messy reaction dump. Use when collected reactions need themes, participant counts, evidence tags, and severity: tie each reaction to the exact prototype step, separate observed behavior from reported preference, and rate it as blocking, annoying, or cosmetic. Emit a themed evidence ledger with observed/reported tags and severity. This skill synthesizes collected user evidence; it does not plan a session, route an undecided feedback need, critique a UI, or decide the redesign. De-identified.'
metadata:
  phase: Learn
  duration: 0.5 day
  title: Structure raw reactions into evidence-tagged signal
  status: stable
  kind: module
  single_responsibility: Structure raw user reactions into evidence-tagged, themed signal tied to the prototype.
  when_to_load:
  - Raw reactions (session notes, comments) exist and must become structured signal
  - Feedback is a pile of quotes and needs theming + evidence tags before iteration
  done_when:
  - Reactions are clustered into themes, each tied to the prototype moment that triggered it
  - What users DID is separated from what they SAID (observed vs reported), each tagged
  - The signal names what to change next, with severity, ready for iteration-designer
  applies-to: feedback synthesis, reaction analysis, signal extraction
  subagent:
    dispatch_as: feedback-collector-subagent
    reads: raw reactions (session notes, comments)
    emits: themed, evidence-tagged feedback signal with severity
    handoff_to: iteration-designer
---

# Feedback Collector

**TL;DR:** Turn raw reactions into themed, evidence-tagged signal — separating what users *did*
(observed) from what they *said* (reported), each tied to the prototype moment — so the next iteration is
driven by signal with severity, not a pile of quotes.

## Overview

Turns raw user reactions into themed, evidence-tagged signal — separating what users did (observed) from
what they said (reported), each tied to the prototype moment and rated by severity — so the next
iteration is driven by signal, not a pile of quotes. It matters because trusting stated preference over
observed behavior, or shipping untagged quotes, mis-prioritizes the fix.

## When to use

- Raw reactions exist (session notes, comments) and must become structured signal.
- Feedback is an unsorted pile and needs theming + tags before iteration.

## When NOT to use

- The session isn't planned/run — that is `focus-group-planner`.
- You are designing the next iteration — that is `iteration-designer`.
- You need a structured expert critique — that is `design-critique-simulator`.

## Method (steps)

1. **Gather the raw reactions.** Session notes, comments, observed behaviors.
2. **Separate did vs said (H5).** What users *did* on the prototype (observed) vs what they *said*
   (reported) — tag each. *If observed and reported conflict, weight what they did.*
3. **Tie to the moment (H10).** Each reaction links to the prototype step that triggered it.
4. **Cluster into themes (H17).** Group reactions into a few themes; count supporting participants.
5. **Rate severity (H14).** Blocking (stops the task) vs annoying vs cosmetic.
6. **Name what to change.** Each theme yields a candidate change. Hand off to `iteration-designer`.
7. **Stamp provenance on the signal (H10/H17) `[GATE]`.** Close with a provenance footer that names the
   **Owner** accountable for the theming + severity, the **source/audit trail** every theme re-derives from
   (participant IDs → the prototype moment), and a dated **Revisit** for when the signal is re-checked
   against the next session round. *A feedback signal with no owner and no re-traceable source is a rumor.*

## Heuristics

- **H17 evidence-tagging `[GATE]`** — every reaction tagged observed/reported with a participant source.
- **H5 human-centered** — observed behavior outweighs stated preference where they conflict.
- **H10 observability** — each theme traces back to specific reactions + moments.
- **H14 failure-mode design** — blocking issues are separated from cosmetic ones by severity.

## Data structure

The configurable schema — a feedback signal (did vs said, tagged + sourced):

```yaml
feedback:
  observed: [<what users DID>]          # did outweighs said
  reported: [<what users SAID>]
  log: [{ts: <>, persona: <>, verb: confirm|approve|override|escalate, note: <>}]
  read: <observed behaviour outweighs the lone hesitation>
```

## HITL configuration

- **Human role:** the research lead. **Decides:** the final theming and severity, and which signal feeds
  iteration. **Agent role:** clusters and **recommends** themes + severity; the human ratifies. **Override
  / default autonomy:** default = cluster-and-recommend (level 1); the human may re-theme or re-rate
  severity. Deciding what changes next is a human call (owned by `iteration-designer`).

## Worked example

Reactions (de-identified CPG/beverage operator): 5 reviewers on the Action Card. **Observed:** 4/5 tapped
the required action without re-checking other systems [observed | P1,P2,P4,P5]; 1/5 still opened a
second system [observed | P3]. **Reported:** "I'd trust this if it showed the source" [reported | P3];
"finally tells me what to do" [reported | P2]. Themes: *trust-needs-evidence* (severity: blocking for
P3-like users — add source link); *action-clarity-works* (positive, keep). Tied to the card moment. 🟢
Signal → `iteration-designer`.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "What users told us is the clearest signal" | When said and did conflict, stated preference misleads; weight what users actually did on the prototype. |
| "These quotes speak for themselves" | Quotes with no observed/reported tag or source are noise that can't be acted on; tag and source each reaction. |
| "Every issue is roughly equally important" | Treating a blocking issue like a cosmetic one mis-prioritizes the fix; rate each theme blocking/annoying/cosmetic. |
| "The theme stands on its own without a moment" | A theme detached from the prototype step can't be acted on; tie each theme to the moment that triggered it. |
| "The lone hesitation is an outlier to ignore" | The single hesitation is exactly the signal that tests trust; report it, don't bury it. |

## Red Flags

- A stated preference is weighted over conflicting observed behavior
- Reactions sit untagged with no participant source
- Themes carry no severity rating
- A theme can't be traced to a specific prototype moment
- The one dissenting reaction is dropped instead of reported

## Verification

- [ ] 100% of reactions tagged observed/reported + source (`grep -c "\[observed\|reported"` >= reaction count)
- [ ] Did is separated from Said (two distinct lists present)
- [ ] Each theme ties to a prototype moment (`grep` each theme for the step that triggered it)
- [ ] Every theme carries a severity rating — blocking/annoying/cosmetic (severity count = theme count, 0 unrated)
- [ ] Observed behavior outweighs the lone conflicting "said" (read of the conflict resolution)
- [ ] A provenance footer names an **Owner**, a **source/audit trail** (participant IDs → moment), and a dated **Revisit** `[observed]`
- [ ] `Revisit` is an explicit ISO date; when participant evidence is incomplete, use a bounded evidence-recovery date rather than `TBD` or an undated placeholder

## Failure modes

- **Said over did.** Trusting stated preference over observed behavior misleads — when they conflict,
  weight what users did.
- **Untagged pile.** Quotes with no observed/reported tag or source are noise — tag and source each.
- **No severity.** Treating a blocking issue like a cosmetic one mis-prioritizes the fix — rate severity.
- **Themes with no moment.** A theme detached from the prototype step can't be acted on — tie each to
  the moment.

## Eval signals

How you know it worked: (1) 100% of reactions tagged observed/reported + source; (2) did vs said is
separated; (3) each theme ties to a prototype moment; (4) severity is rated. Feedback that weights "said"
over conflicting "did", or ships untagged, **fails** — re-tag and re-weight.

## Output format

```markdown
## Feedback Signal — <prototype>
- Observed: <4/5 acted unaided> [observed | P1,P2,P4,P5]
- Reported: <"trust needs source"> [reported | P3]
- Themes: <trust-needs-evidence (blocking)> · <action-clarity-works (keep)>
- Change candidates → iteration-designer
- Provenance: Owner <research lead> · Source <participant IDs → moment> · Revisit <YYYY-MM-DD>
```

## Micro-decisions

The small judgment calls that serve the feedback schema (structure from the SFO synthetic-field-ops feedback signal):

- **Did is separated from Said** — observed behaviour outweighs stated preference. `[observed]`
- **Every reaction is tagged + sourced** (persona + case) so a quote can't float free of its evidence. `[reported]`
- **The lone hesitation is reported, not buried** — it's the signal that tests trust. `[assumed: to test]`

## Related skills

- focus-group-planner — runs the session these reactions come from
- iteration-designer — turns this signal into a prioritized iteration plan
- design-critique-simulator — the expert-critique complement to user reactions
- Template: `../../references/templates/4-1-Learn_evidence-brief.template.md` — where this signal is written up
- Framework: evidence-tagging — the observed/reported discipline every reaction uses
- Library: `optional companion skill: research-synthesis` · `interview-debrief` — synthesize reactions into signal
