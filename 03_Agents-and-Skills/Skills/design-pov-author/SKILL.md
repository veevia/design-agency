---
name: design-pov-author
title: Author a single-sentence design point of view
status: stable
description: Distill research into one design POV — "[user] needs [need] because [insight]" — that commits the team to a user-centered bet. The single-job split-out from prioritization-alignment-assist. De-identified by construction. Use when a prioritized bet must become a shared, citable point of view; when the team is aligned on what to build but not on why or for whom; when someone wants a sharp, provocative stance from the research instead of a neutral summary of every opinion; when you must name what we're FOR and what we're AGAINST, the non-obvious thing we believe about these users, or the win-when condition that proves us right; or when the ask is to draft a design thesis the team can rally around — even if they never say "POV."
metadata:
  phase: Identify
  duration: 0.5 day
  title: Author a single-sentence design point of view
  status: stable
  kind: module
  single_responsibility: Author one user-centered design POV statement traced to research.
  when_to_load:
  - A prioritized bet must become a shared, citable point of view
  - The team is aligned on what to build but not on why, for whom
  done_when:
  - The POV is one statement of the form [user] needs [need] because [insight]
  - Each clause traces to research (finding/JTBD IDs); the insight is non-obvious
  - It commits to one user and one need, not a committee compromise
  applies-to: design POV, point-of-view statement, alignment
  subagent:
    dispatch_as: design-pov-author-subagent
    reads: the prioritized bet + findings + JTBDs
    emits: one design POV statement traced to evidence
    handoff_to: prd-author
---

# Design POV Author

**TL;DR:** Distill the bet into one POV — "[user] needs [need] because [insight]" — where each clause
traces to research and the insight is non-obvious, so the team commits to one user-centered reason, not
a feature.

## Overview

Distills the prioritized bet into one POV — [user] needs [need] because [insight] — where each clause traces to
research and the insight is non-obvious. It matters because a team aligned on what to build but not on why-for-whom
builds a feature; a sharp POV commits everyone to one user-centered reason.

## When to use

- A prioritized bet must become the shared "why, for whom" the team rallies behind.
- Alignment exists on what to build but not on the user-centered reason.

## When NOT to use

- The bet is not chosen — go to `pathfinder-prioritizer`.
- You need the decision recorded — that is `traffic-light-decider`.
- You need the build spec — that is `prd-author`.

## Method (steps)

1. **Name the one user (H3).** A single role, not "all stakeholders".
2. **State the need.** The outcome they are trying to make progress on (from the JTBD), not a feature.
3. **Name the insight (H17).** The non-obvious "because" the research revealed — the reason the need is
   unmet today.
4. **Compose one statement (H20).** "[user] needs [need] because [insight]." One sentence.
5. **Trace every clause.** Cite the finding/JTBD IDs behind user, need, and insight.
6. **Pressure-test.** *If the insight is obvious or the user is a committee, re-sharpen.* Hand off to
   `prd-author`.
7. **Close with a provenance-valid light, or none.** *If the POV closes with a commitment light
   (🟢/🟡/🔴), it MUST carry all four fields or it is invalid per the workspace traffic-light-decisions
   framework: an **owner** (the committing design/product DRI); a **numeric** rollback/kill trigger that
   would re-open the POV (e.g. "reframe if <8/10 users pick the right next action unaided"); an
   **expiry/revisit** (a date or vN/sprint); and a **captured dissent/tradeoff** (the competing framing set
   aside, with names). Authoring a POV is not deciding the build — if you cannot fill all four, emit no
   bare light and hand the open call to `traffic-light-decider`.*

## Heuristics

- **H3 convergence `[GATE]`** — one user, one need, one POV — not a compromise.
- **H1 understand-before-solution** — the POV names a need, never a feature.
- **H17 evidence-tagging `[GATE]`** — every clause traces to research.
- **H5 human-centered** — the POV is about the user's progress, not the product.

## Data structure

The configurable schema — a POV per template 2-1 (one provocative stance, picks a side):

```yaml
pov:
  statement: "We believe <persona> needs <change> because <insight>"
  win_when: <observable + numeric outcome>
  design_for: <one named user>
  design_against: <the tempting wrong path>
  insight: <non-obvious; the data contradicts the instinct>
  status: {light: green|yellow|red, rationale: <commit / challenge / block>}
```

## HITL configuration

- **Human role:** the design/product lead. **Decides:** the committed POV. **Agent role:** drafts and
  **recommends** the POV; the human commits. **Override / default autonomy:** default = draft-and-
  recommend (level 1); the human may re-sharpen the user/need/insight or reject an obvious insight. The
  committed POV is a human call.

## Worked example

Bet (de-identified CPG/beverage operator): the action-bearing alert. POV: **"The ingredient-quality
reviewer needs to know exactly what action a spec-change alert requires, because today the trigger is
understood (89%) but the required action is not (only 11% find alerts actionable) — so they re-check
several systems by hand."** [traces F1, F2, n=9; JTBD-reviewer]. One user, one need, a non-obvious
insight (detection works; action is the gap). 🟢 Committed; handed to `prd-author`.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "They need a dashboard, that's the need" | A feature in the need clause is a solution; restate it as the user's outcome, not the product. |
| "All stakeholders need this" | A committee user commits to no one; name the single role the POV designs for. |
| "Because it's slow is the insight" | An obvious because adds nothing; surface the non-obvious insight the research revealed. |
| "The POV speaks for itself" | A POV off no evidence is a slogan; cite the finding/JTBD behind user, need, and insight. |

## Red Flags

- A feature noun sitting in the need clause
- "All stakeholders" or a committee named as the user
- An insight a stranger could guess without the research
- A POV clause with no traced finding or JTBD
- No traffic-light closing the commitment

## Verification

- [ ] The POV is one sentence in [user]-[need]-[insight] form
- [ ] Each of the 3 clauses cites a finding or JTBD ID (grep for IDs)
- [ ] Exactly 1 user and 1 need are named
- [ ] The insight is non-obvious — a teammate confirms it contradicts the instinct
- [ ] The win condition is numeric with a measurement window
- [ ] If the POV closes with a light, it is provenance-valid: owner + a numeric rollback/kill trigger + an expiry/revisit + a captured dissent/tradeoff — otherwise emit no bare light and route the call to `traffic-light-decider`

## Failure modes

- **A feature masquerading as a need.** "Needs a dashboard" is a solution — restate as the user's
  outcome.
- **A committee user.** "All stakeholders need…" commits to no one — name the single user.
- **An obvious insight.** "Because it's slow" adds nothing — find the non-obvious "because" from research.
- **Untraced clauses.** A POV off no evidence is a slogan — cite the finding/JTBD behind each clause.

## Eval signals

How you know it worked: (1) the POV is one sentence in [user]-[need]-[insight] form; (2) each clause
cites research; (3) it names exactly one user and one need; (4) the insight is non-obvious. A POV that
names a feature or a committee **fails** — re-sharpen to one user and one need.

## Output format

```markdown
## Design POV — <bet>
- [user] needs [need] because [insight].
  - user: <role> [JTBD/Fx]  ·  need: <outcome> [Fx]  ·  insight: <non-obvious> [Fx]
```

## Micro-decisions

The small judgment calls that serve the POV schema (decision points lifted from the canonical Design-POV template):

- **The POV is one sentence** — "We believe <persona> needs <change> because <insight>" + "We will win when <observable>." `[observed]`
- **Exactly one persona in FOR, a named tempting path in AGAINST** — a POV that fits any product isn't a POV. `[reported]`
- **The win condition is numeric, with a measurement window** — adjectives are banned. `[observed]`
- **The POV closes with a Traffic Light** (commit / challenge / block) so the stance is decided, not floated. `[assumed: method]`

## Related skills

- pathfinder-prioritizer — supplies the prioritized bet
- prd-author — turns the POV into a build spec
- jtbd-creator — the job model the need is drawn from
- traffic-light-decider — records the commitment to the POV
- Template: `../../references/templates/2-1-Design_POV.template.md` — the canonical POV artifact (FOR/AGAINST, insight)
- Framework: house-principles — "have a POV" + evidence > opinion
- Library: `optional companion skill: pov-statement` — the sprint-craft POV method
