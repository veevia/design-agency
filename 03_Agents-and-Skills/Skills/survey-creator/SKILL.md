---
name: survey-creator
title: Draft a non-leading survey instrument
status: stable
description: Build a survey instrument whose every item traces to one research question, with neutral wording, balanced scales, and a neutral midpoint, piloted before launch. The single-job split-out from uxr-assist. Use when a research question needs a breadth instrument and no survey exists yet, or an existing survey must be screened for leading / loaded / double-barreled items before it ships; when someone asks to draft a survey or questionnaire, write the items to validate something across many users or regions, balance the scales, or ask "what do you do today" instead of "would you want our feature" — even phrased as "we need a broad pulse" or "ask 200 people" without naming a survey instrument. Load in Understand, not when an analysis or a time-boxed sprint is the need. De-identified by construction.
metadata:
  phase: Understand
  duration: 0.5-1 day
  title: Draft a non-leading survey instrument
  status: stable
  kind: module
  single_responsibility: Draft a non-leading survey instrument whose every item traces to a research question.
  when_to_load:
  - A research question needs a breadth instrument and no survey exists yet
  - An existing survey must be reviewed for leading / double-barreled items before launch
  done_when:
  - Every item traces to the single research question; no orphan items survive review
  - No leading, loaded, or double-barreled items remain; scales are balanced
  - The instrument is piloted with 2-3 people before launch and the target n + participant profile are named
  - Any decision-critical item is flagged so survey-analytics can design the downstream human gate
  applies-to: survey design, questionnaire authoring, instrument review
  subagent:
    dispatch_as: survey-creator-subagent
    reads: research question + participant profile + target n
    emits: survey instrument (items + scales + pilot note)
    handoff_to: survey-analytics
---

# Survey Creator

**TL;DR:** Turn one research question into a non-leading instrument — every item traceable, scales
balanced, piloted with 2-3 people before launch — so the data you collect is signal, not an artifact
of how you asked.

## Overview

Turns one research question into a non-leading instrument — every item traceable to the question, scales
balanced, piloted with 2-3 people before launch — so the data collected is signal, not an artifact of
phrasing. It matters because a leading or double-barreled item corrupts the dataset before a single
response arrives.

## When to use

- You have a sharp research question and need a breadth instrument to answer it across many roles.
- You inherited a survey and must screen it for leading / double-barreled items before it ships.

## When NOT to use

- You already have responses and need findings — that is `survey-analytics`.
- Depth matters more than breadth (trust, motivation) — a 1:1 interview guide beats a survey.
- A decision must be forced under a time-box — that is `design-sprint-planner`.

## Method (steps)

1. **Anchor on one question (15 min).** Write the single research question at the top of the page;
   every item must trace back to it (H2). Input: the research question → output: a one-line survey
   objective. *If an item does not map to the question, cut it* — orphan items inflate length and
   depress completion.
2. **Draft items neutrally (H5).** No leading ("how much do you love…"), no loaded terms. *If a question
   joins two things you'd act on separately with "and"/"or", split it into two* ("rate timeliness and
   clarity" → two items). Use balanced scales (equal positive/negative poles, neutral midpoint).
3. **Cover the question, not the product (H5).** Probe the respondent's real task and current
   workarounds — ask "what do you do today?" before "would you want X?".
4. **Flag decision-critical items (H17).** Mark any item whose answer will drive an irreversible/human-
   accountable decision so `survey-analytics` designs the gate on it (do not design the gate here).
5. **Pilot before launch (2-3 people, 30 min).** Watch for misread items; *if any piloter reads an item
   two ways, rewrite it before fielding*. Name the target n and the participant profile (a role, never a
   person).
6. **Hand off** the instrument to fielding, then to `survey-analytics`. The research lead owns the
  question and target n. After fielding, the handoff names raw responses, source fields, n, and the
  decision owner for any human gate. A response-analysis near miss routes there without redesigning
  the instrument.

## Heuristics

- **H2 evidenced-job `[GATE]`** — items probe a real job/outcome, not an assumed need.
- **H5 human-centered** — wording probes the respondent's task, not the team's preferred narrative.
- **H17 evidence-tagging `[GATE]`** — the instrument is labeled as the *source* every later finding cites.
- **H1 understand-before-solution** — the instrument precedes any solution framing.

## HITL configuration

- **Human role:** the research lead (owner of the question). **Decides:** whether the instrument ships
  — approves item set + pilot fixes. **Agent role:** drafts and screens items; **recommends**, never
  fields without sign-off. **Override / default autonomy:** default = draft-and-recommend (autonomy
  level 1); the human may raise to auto-pilot-with-2-reviewers or lower to co-author each item. Any
  decision-critical item is escalated to the human before launch.

## Worked example

Question: *"Do recipients of automated spec-change alerts know what action to take when one arrives?"*
(de-identified CPG/beverage operator). Instrument: 5 Likert control areas (regulatory-intelligence
accuracy, specification integrity, supplier readiness, **signal-to-action workflow**, governance &
traceability) + one multi-select "risks that hurt most" + 3 open prompts. Every item traces to the
question; "rate timeliness and clarity" was **split** into two (double-barreled → two items). Target
**n=9**, profile = cross-functional spec/quality/lab/procurement roles. Piloted with 2. Decision-
critical item (the workflow rating) flagged for the gate. 🟢 Ship.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "This wording isn't really leading" | An item a peer can predict the wanted answer to smuggles its own answer; rewrite it neutrally before launch. |
| "Asking timeliness and clarity together saves a question" | A double-barreled item joins two things you'd act on separately and can't be analyzed; split it into two. |
| "Would-you-like-feature-X tells us what to build" | Probing the product tests enthusiasm, not need; rewrite to probe the current workaround instead. |
| "We can skip the pilot to ship faster" | Shipping unpiloted means discovering ambiguity in the data instead of the pilot; always pilot with 2-3 people first. |
| "Target n and profile are details we'll add later" | Findings with no denominator or role profile overclaim; name target n and the role up front. |

## Red Flags

- A peer can predict the "wanted" answer from an item's wording
- An item joins two ratings with "and" / "or"
- An item asks about a feature instead of the respondent's task
- The instrument ships with no pilot run
- No target n or participant profile is named

## Verification

- [ ] 100% of items trace to the one research question (0 orphan items)
- [ ] 0 leading / double-barreled items survive review (a peer predicting the answer = fail)
- [ ] Scales are balanced with a neutral midpoint (visual check of each scale)
- [ ] The instrument was piloted with >=2 people (count >= 2)
- [ ] Target n and the role profile are both named (both fields non-empty)
- [ ] The research lead owns the target n; the fielded handoff to survey-analytics names the decision owner

## Failure modes

- **Leading / double-barreled items.** A question that smuggles its answer corrupts the dataset — split
  or rewrite every offender before launch. Detect by: a peer predicts the "wanted" answer from each
  item; if they can, it leads.
- **Items that probe the product, not the task.** "Would you like feature X?" tests enthusiasm, not need
  — rewrite to probe the current workaround instead. Detect by: every item names a task/behavior, not a
  feature.
- **No pilot.** Shipping unpiloted means discovering ambiguity in the data — always pilot with 2-3 first.
- **Unnamed n / profile.** Findings with no denominator overclaim — name target n and the role profile
  up front.

## Eval signals

How you know it worked: (1) 100% of items trace to the one question (0 orphans); (2) 0 leading/double-
barreled items survive review; (3) scales are balanced; (4) the survey was piloted with ≥2 people;
(5) target n and participant profile are named. An instrument with any orphan item or unsplit
double-barrel **fails** review — fix before fielding.

## Output format

```markdown
## Survey — <topic>
- Question: <one sentence>  ·  Target n: <n>  ·  Profile: <role>
- Items (each → question):
  1. <item> [scale] (decision-critical? Y/N)
- Pilot: <n piloted>, fixes: <list>
```

## Micro-decisions

The small judgment calls that serve the survey-instrument schema:

- **Each question maps to one research question** — no orphan items padding the instrument. `[reported]`
- **Scales are consistent** (one Likert direction) so responses are comparable. `[observed]`
- **Leading phrasing is rejected** — a question can't pre-load its own answer. `[assumed: method]`

## Related skills

- survey-analytics — turns this instrument's responses into evidence-tagged findings
- uxr-assist — the router that selected this module
- design-sprint-planner — when a decision, not breadth, is the need
- Template: `../../references/templates/1-2-Understand_UX_survey.template.md` — the canonical survey artifact this fills
- Framework: evidence-tagging — the discipline every downstream finding inherits
- Library: `optional companion skill: research-review` — synthesize prior research before fielding new
