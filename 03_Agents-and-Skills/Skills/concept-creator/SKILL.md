---
name: concept-creator
title: Turn a strategy into one concrete, testable concept
status: stable
description: Turns a strategic bet into a single concrete concept — one named experience, with a clear before/after for a specific user — and surfaces its riskiest assumption, tagged for testing, so there is something tangible to prototype before any build. The single-job split-out from strategy-assist. De-identified by construction. Use when a strategy, flywheel, or direction must become something a user can actually react to; when the team has a bet but nothing tangible to test and you need one experience to put in front of a user next week; when someone asks for a solution sketch or the core interaction "just enough to react to," not a feature list; or when the ask is to name the concept, write its before/after, and tag the belief that would sink it — even if they never say "concept."
metadata:
  phase: Identify
  duration: 0.5-1 day
  title: Turn a strategy into one concrete, testable concept
  status: stable
  kind: module
  single_responsibility: Turn a strategic bet into one concrete, testable concept with its riskiest assumption.
  when_to_load:
  - A strategy or flywheel must become a concrete concept a user could react to
  - The team has a direction but nothing tangible to test
  done_when:
  - The concept is one named experience with a clear before/after for a specific user
  - Its single riskiest assumption is surfaced and tagged for testing
  - It stays a concept (testable) — it does not smuggle in a full build spec
  applies-to: concept design, concept brief, solution sketch
  subagent:
    dispatch_as: concept-creator-subagent
    reads: the strategy / flywheel + POV
    emits: one concept brief with its riskiest assumption
    handoff_to: prototyping-assist
---

# Concept Creator

**TL;DR:** Turn the strategy into one concrete concept — a named experience with a clear before/after
for a specific user — and surface its single riskiest assumption, so there is something tangible to
prototype and test before any build.

## Overview

Turns a strategic bet into one named, concrete concept — a before/after experience for a specific user — and surfaces
its single riskiest assumption for testing. It matters because a feature list can't be tested and a concept with
nothing to disprove can't be learned from; one tangible experience with its riskiest belief tagged is what makes the
bet prototypable.

## When to use

- A strategy or flywheel must become a concrete thing a user could react to.
- The team has a direction but nothing tangible to put in front of a person.

## When NOT to use

- The strategy is not framed — go to `flywheel-mapper` / `known-unknown-mapper`.
- You are ready to build the prototype — that is `prototyping-assist`.
- You need the full spec — that is `prd-author`.

## Method (steps)

1. **Name the concept.** A short, memorable name for the experience (not a feature list).
2. **Write the before/after (H5).** For the specific user: what the moment looks like today vs with the
   concept.
3. **Sketch the core interaction (H6).** The one or two steps that carry the value — concrete enough to
   react to, not a full spec.
4. **Surface the riskiest assumption (H17).** The one belief that, *if wrong, sinks the concept* — tag it
   `assumed` and route it to a test.
5. **Keep it a concept.** Resist drifting into build detail; the goal is something testable, not
   buildable.
6. **Hand off** the concept brief to `prototyping-assist` / `validation-planner`.
7. **Stamp provenance on the concept.** Name the concept's **owner** (who advances it to prototype) and
   the **source** evidence IDs the before/after rests on (e.g. F1/F3), so the concept is traceable and its
   riskiest `assumed` belief is auditable back to a finding — not asserted from nowhere.

## Heuristics

- **H1 understand-before-solution** — the concept serves the POV's need, not a feature urge.
- **H5 human-centered** — the before/after is the user's experience, not the system's.
- **H17 evidence-tagging `[GATE]`** — the riskiest assumption is tagged `assumed`, not asserted.
- **H6 simplest-pattern** — the concept is the simplest experience that tests the bet.

## HITL configuration

- **Human role:** the design lead. **Decides:** which concept advances to prototype. **Agent role:**
  drafts the concept and **recommends** its riskiest assumption; the human selects. **Override / default
  autonomy:** default = draft-and-recommend (level 1); the human may re-scope the concept or name a
  different riskiest assumption. Advancing to prototype is a human call.

## Worked example

Strategy (de-identified CPG/beverage operator): the detect→act→learn flywheel. Concept = **"Action
Card"** — when a spec change fires, the reviewer gets one card stating trigger · impact · required
action · owner · due, with a one-tap "done / needs review". Before: 89% understand *why* but re-check
5 systems to find *what to do* [F1/F2, n=9]. After: the action is on the card; the human still confirms.
Riskiest assumption: **`[assumed]` reviewers will trust a card's stated action enough to act without
re-checking** → route to a wizard-of-oz test. Stayed a concept (no schema, no API). 🟢 Handed to
`prototyping-assist`.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "Here are the capabilities it will have" | A bullet list of features can't be put in front of a user; frame one named experience with a before/after. |
| "We're confident it'll work" | A concept with nothing to disprove can't be tested; surface and tag the single belief that would sink it. |
| "Let's spec the schema while we're here" | Drifting into APIs over-commits before any test; keep it a concept until a person reacts to it. |
| "It works for everyone" | A concept for everyone tests nothing; anchor the before/after to one specific role. |

## Red Flags

- A concept expressed as a list of capabilities
- No riskiest assumption named or tagged `assumed`
- Schemas, APIs, or data models appearing in the concept
- A "for everyone" user instead of one specific role

## Verification

- [ ] The concept is 1 named experience with a before/after
- [ ] It is anchored to one specific user role
- [ ] Its riskiest assumption is surfaced and tagged `assumed` (grep for the tag)
- [ ] It carries 0 build-spec detail (no schema/API)
- [ ] A test is named for the riskiest assumption
- [ ] The concept names an owner and the source evidence IDs (F#) its before/after traces to

## Failure modes

- **A feature list, not a concept.** Bullet points of capabilities don't test — frame one named
  experience with a before/after.
- **No riskiest assumption.** A concept with nothing to disprove can't be tested — surface and tag the
  belief that would sink it.
- **Build-spec creep.** Drifting into schemas and APIs over-commits before testing — keep it a concept.
- **Generic user.** "For everyone" tests nothing — anchor the before/after to one specific role.

## Eval signals

How you know it worked: (1) the concept is one named experience with a before/after; (2) it is anchored
to one specific user; (3) its riskiest assumption is surfaced and tagged `assumed`; (4) it carries no
build spec. A concept with no riskiest assumption **fails** — surface the belief that would sink it.

## Output format

Every completed concept names the accountable prototype/validation DRI and an explicit handoff to
`prototyping-assist` or `validation-planner`; "assign later" is not a completed handoff. A spec-shaped
near miss routes to `prd-author` or `spec-driven-development` without inventing implementation detail.

```markdown
## Concept — <name>
- For: <specific user>
- Before: <today>  →  After: <with the concept>
- Core interaction: <1-2 steps>
- Riskiest assumption: <…> [assumed] → test: <how>
```

## Micro-decisions

The small judgment calls that serve the concept schema (three-lens evaluation from the canonical concept practice):

- **Each concept is scored on three lenses** (desirability / feasibility / viability), not gut feel. `[observed]`
- **A concept names the JTBD it serves** + the pain it retires — traceable to evidence. `[reported]`
- **Weak concepts are killed early**, not carried for politeness. `[assumed: method]`

## Related skills

- flywheel-mapper · known-unknown-mapper — the strategy the concept makes concrete
- prototyping-assist — builds the concept into a testable prototype
- validation-planner — tests the riskiest assumption
- design-pov-author — the POV the concept must serve
- Template: `../../references/templates/2-2-Design_brief.template.md` — the brief the concept informs
- Framework: design-thinking-loop — the concept sits at the Design→Build seam
- Library: `optional companion skill: solution-sketch` · `crazy-8s` — divergent concept craft
