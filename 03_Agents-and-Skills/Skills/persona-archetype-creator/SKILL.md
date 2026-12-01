---
name: persona-archetype-creator
title: Build an evidence-grounded persona archetype from research
status: stable
description: Create research-backed user personas and archetypes from interview data or discovery findings. Use when someone asks who the primary user or real decision-maker is, wants evidence-backed personas rather than guesses, needs a named role that owns the buying or workflow decision, or asks "who are we actually designing for?" Map the full role typology first, then build the primary persona with its goals, conflicts, system stack, ranked pains, verbatim evidence, and decision ownership. Emit a Markdown profile and focused HTML card with every attribute tagged observed, reported, or assumed. Load only after research evidence exists. De-identified.
metadata:
  phase: Understand
  duration: 1-2 hours
  title: Build an evidence-grounded persona archetype from research
  status: stable
  kind: module
  single_responsibility: Build one evidence-grounded persona archetype from research findings.
  when_to_load:
  - Research findings exist and a specific role must be synthesised into a persona
  - A downstream artifact (journey, POV, prototype) needs a named, evidence-grounded user
  done_when:
  - The full archetype typology is named (every role clustered) before the primary is deep-modeled
  - The persona names a role (never a real person), what it wants, and the decision it owns
  - Every attribute is evidence-tagged (observed/reported/assumed + source)
  - Both a Markdown profile and a focused HTML card are emitted
  subagent:
    dispatch_as: persona-archetype-creator-subagent
    reads: evidence-tagged research findings + the role to model
    emits: a persona profile (.md) + a persona card (.html)
    handoff_to: jtbd-creator
---

# Persona Archetype Creator

**TL;DR:** Map the full archetype **typology** from the evidence (every role, clustered), then synthesise the
**primary** role into an evidence-grounded persona — what they want, what they conflict with, the decision
they own, their system stack, and ranked pains — against a configurable schema, emitted as both a Markdown
profile and a focused HTML card (a role, never a real person, always tagged).

## Overview

Synthesises one role into an evidence-grounded persona — what they want, who they conflict with, the
decision they own, their system stack, and pains ranked by intensity × evidence — emitted as both a
Markdown profile and an HTML card. It matters because an untagged persona, or one that ranks assumed pains
high, becomes fiction the whole downstream design then rests on.

## When to use

- Research findings exist and a specific role must become a named persona.
- A journey, POV, or prototype needs an evidence-grounded user to design for.

## When NOT to use

- You have no research yet — go to `survey-analytics` first.
- You need the persona's job, not the persona — that is `jtbd-creator`.

## Method (steps)

1. **Map the archetype typology first (H-cover).** Before modeling anyone, list *every* role in the
   evidence and cluster them into archetypes (e.g. decision-maker, domain SME, analyst, builder, governance
   owner, sponsor). Record the full set in an `archetype_map`. *Collapsing a multi-role org into one persona
   silently under-serves the rest — name them all, then choose one to deep-model.*
2. **Pick the primary role to deep-model, not a person (H5).** From the typology, choose the role that owns
   the riskiest decision; model the role, never a named individual.
3. **Fill the schema from evidence (H17).** Populate each field from findings and tag every value
   observed/reported/assumed. *If a field has no finding, mark it `assumed` and flag it for a test.*
4. **Name what they own (H1).** State the one decision this persona owns — the moment design must serve.
5. **Rank the pains by intensity × evidence.** *If a pain is `assumed`, route it to a test — don't rank it on hope.*
6. **Emit both formats.** Write the `.md` profile and the focused `.html` card from the same schema.
7. **Stamp provenance before handoff (H17/H21) `[GATE]`.** Close the persona with a provenance footer that
   names the **Owner** (the role accountable for the persona's fidelity, e.g. `Owner: Research Lead`), the
   **source/audit trail** it was built from (the findings IDs + the research-report it traces to), and a
   dated **Revisit** (when the persona must be re-validated, e.g. after the POV review). *A persona with no
   owner, no source trail, and no revisit is an orphan the moment research moves on.*

## Heuristics

- **H-cover archetype-coverage `[GATE]`** — the full archetype typology is named before one persona is
  deep-modeled; no major role (SME, governance, builder, sponsor) is silently dropped.
- **H17 evidence-tagging `[GATE]`** — every persona attribute carries observed/reported/assumed + source.
- **H5 human-centered `[GATE]`** — a role grounded in what users do, not a caricature.
- **H1 understand-before-solution** — the persona names the decision it owns before any solution.
- **H21 handoff-sufficiency** — it carries enough for the journey/POV to consume it.

## Data structure

The configurable schema (one persona); reuse for any use case by swapping the values:

```yaml
archetype_map:                  # the FULL typology — named before any one persona is modeled
  - { id: A1, archetype: <one-line essence>, owns: <decision>, primary_pain: <pain> }
  - { id: A2, archetype: <…>, owns: <…>, primary_pain: <…> }
  # … every role in the evidence, clustered; mark which is the primary to deep-model
persona:                        # the PRIMARY archetype, deep-modeled
  id: P1
  role: <role title>            # a ROLE, never a real name
  archetype: <one-line essence>
  wants: [<goal>, ...]          # functional + emotional
  conflicts_with: [{role: <other>, over: <tension>}]
  owns_decision: <the call this role owns>
  systems: [{name: <system>, status: current|new}]
  pains: [{id: P1a, text: <pain>, intensity: high|med|low, evidence: F#}]
  quote: "<representative line>"
  evidence: [F#, ...]           # the findings behind this persona
```

## HITL configuration

- **Human role:** the research lead. **Decides:** whether the persona is faithful to the evidence and
  approves it. **Agent role:** drafts the persona from findings and **recommends** the attributes; the
  human commits. **Override / default autonomy:** default = draft-and-recommend (level 1); the human may
  re-tag an attribute or reject an over-claimed pain.

## Worked example

De-identified CPG/beverage operator: **P3 · Ingredient-Quality Reviewer.** Wants to act on a spec change
unaided `[observed | F2]`; conflicts with Procurement over holding a lot; **owns** release/hold; systems:
spec system, LIMS, supplier-audit system `[reported | F6]`; pain P3a "the alert doesn't say the action"
`[observed | F2, n=9]`, intensity high. Emitted as `persona.md` + `persona.html`.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "One persona captures the whole picture" | A multi-role org has several archetypes; deep-model the primary but name the **full typology** so the SME, governance, builder and sponsor roles aren't silently dropped. |
| "Using a real person makes the persona more vivid" | Naming an individual breaks reuse and privacy; model the role and tag every attribute. |
| "The attributes are obviously true from the research" | A persona with un-sourced attributes is fiction; tag every field observed/reported/assumed with a source. |
| "This pain feels high even if we only assumed it" | Ranking an assumed pain high fakes certainty the evidence didn't earn; route assumed pains to a test instead. |
| "Not every persona needs to own a decision" | A persona that owns no decision can't anchor a design; state the one call the role owns. |
| "The Markdown profile alone is enough" | Without the HTML card the persona stays out of the design system; emit both from the same schema. |

## Red Flags

- The archetype typology was never mapped — one persona stands in for a multi-role org
- The persona is named after a real individual
- An attribute appears with no observed/reported/assumed tag or source
- An `assumed` pain is ranked high instead of routed to a test
- No single owned decision is stated for the role
- Only the Markdown (or only the HTML) artifact exists

## Verification

- [ ] The full archetype typology is named before the primary is modeled (`grep -c "archetype_map\|A[1-9]\b"` >= 3) `[observed]`
- [ ] The persona names a role, never a real person (`grep` for a personal name → 0 hits) `[observed]`
- [ ] Every attribute carries an evidence tag (`grep -c "\[observed\|reported\|assumed"` >= attribute count) `[observed]`
- [ ] >=3 pains are ranked by intensity × evidence (count >= 3)
- [ ] The one owned decision is stated (`owns_decision` field non-empty)
- [ ] Both `persona.md` and `persona.html` are emitted (file check)
- [ ] A provenance footer names an **Owner**, a **source/audit trail** (findings IDs), and a dated **Revisit** `[observed]`

## Failure modes

- **A real person, not a role.** Naming an individual breaks reuse and privacy — model the role and tag it.
- **Untagged attributes.** A persona with no evidence is fiction — tag every field observed/reported/assumed.
- **Pains ranked on hope.** Ranking an `assumed` pain high fakes certainty — route assumed pains to a test instead.

## Eval signals

How you know it worked: (1) the persona names a role + the decision it owns; (2) every attribute is
evidence-tagged; (3) ≥ 3 pains ranked by intensity; (4) both `.md` and `.html` are emitted. A persona
with an un-sourced attribute **fails** — add the evidence or tag it `assumed`.

## Output format

**Markdown** (`persona.md`): `# Persona — <role>` · Archetype · Wants · Conflicts with · Owns decision ·
Systems · Pains (ranked) · Quote · Evidence — each line evidence-tagged.

**HTML** (`persona.html`): a single focused **persona card** (avatar · role · pain · system chips ·
owns-decision pill), inheriting the design system — one artifact, not a multi-screen app.

## Micro-decisions

The small judgment calls that serve the `persona` schema (identity fields lifted from the canonical persona/JTBD template):

- **One role, never a real person** — names Role + functional team + critical tools + key collaborators, not a caricature. `[observed]`
- **`owns_decision` is mandatory** — a persona that owns no decision can't anchor a design. `[reported]`
- **The system stack tags current vs new** — so the journey and prototype know what exists today. `[reported]`
- **`assumed` pains route to a test, never rank high** — sets `pains[].evidence` honestly. `[assumed: to test]`

## Related skills

- jtbd-creator — derives the persona's job from this profile
- journey-mapping-creator — maps this persona's path
- Template: `../../references/templates/1-1-Understand_research-report.template.md` — the findings it consumes
- Framework: evidence-tagging (attribute provenance) + extreme-clarity (one role, one decision)
- Library: `optional companion skill: persona`
