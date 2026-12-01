---
name: terminology-taxonomy-designer
title: Design one controlled vocabulary for a domain
status: stable
description: Settle one controlled vocabulary and taxonomy for a domain — one canonical term per concept, synonyms mapped, ambiguous terms retired — so humans and the agent mean the same thing. Use when a domain uses several words for one concept and a canonical vocabulary is needed, or an agent and its users must share one set of terms before structure or prompts are built; when someone says the team uses three words for the same thing, one word means two concepts, or the product's language is inconsistent, and asks to define canonical terms, map synonyms, or disambiguate a term — even phrased as "we keep meaning different things" without naming taxonomy. Load in Execute.
metadata:
  phase: Execute
  duration: 0.5-1 day
  title: Design one controlled vocabulary for a domain
  status: stable
  kind: module
  single_responsibility: Settle one controlled vocabulary and taxonomy for a domain.
  when_to_load:
  - A domain uses several words for one concept and a canonical vocabulary is needed
  - An agent and its users must share one set of terms before structure or prompts are built
  done_when:
  - Each concept has exactly one canonical term; synonyms map to it; ambiguous terms are retired
  - The taxonomy nests concepts consistently (no concept in two parents without a reason)
  - The vocabulary aligns to the domain ontology (or flags where it diverges)
  applies-to: terminology, controlled vocabulary, taxonomy
  subagent:
    dispatch_as: terminology-taxonomy-subagent
    reads: the domain + sources + user language
    emits: a controlled vocabulary + taxonomy
    handoff_to: information-architecture-designer
---

# Terminology & Taxonomy Designer

**TL;DR:** Settle one canonical term per concept, map the synonyms to it, retire the ambiguous ones, and
nest the concepts into a consistent taxonomy — so humans and the agent never mean two things by one word.

## Overview

Settles one canonical term per concept, maps the synonyms, retires the ambiguous terms, and nests the
concepts into a consistent taxonomy. It matters because a domain where one word means two concepts leaks
inconsistency into every agent output.

## When to use

- A domain uses several words for one concept and the agent must speak one language.
- Structure, prompts, or an ontology will be built and need a settled vocabulary first.

## When NOT to use

- The vocabulary is settled and you need to structure it — that is `information-architecture-designer`.
- You need a formal machine model with relations — that is `ontology-graph-designer`.

## Method (steps)

1. **Harvest the terms.** Pull every word users and sources use for the domain's concepts.
2. **Cluster by concept.** Group words that mean the same thing.
3. **Pick one canonical term per concept (H5).** Prefer the user's word over jargon; map the rest as
   synonyms.
4. **Retire ambiguous terms.** *If a word means two concepts, ban it or disambiguate it explicitly*
   (e.g. "standard" → "regulatory standard" vs "specification").
5. **Nest into a taxonomy (H16).** Parent/child relationships, each concept in one place unless a
   cross-link is justified.
6. **Align to the ontology (H17).** Reconcile with `ontology-graph-designer`'s model; flag divergences.
   Hand off to `information-architecture-designer`.
7. **Count the vocabulary (H16 `[GATE]`).** Report the **numbers** that make the taxonomy auditable — how many
   concepts, how many canonical terms, how many synonyms mapped, how many ambiguous terms retired, and the
   taxonomy depth — plus a governance stamp (**Owner** + a dated **Revisit** for the vocabulary). *A
   controlled vocabulary with no counts can't prove it covers the domain or that one concept = one term.*

## Heuristics

- **H16 context/state discipline `[GATE]`** — one vocabulary keeps agent state and outputs consistent.
- **H5 human-centered** — canonical terms favor the user's language over internal jargon.
- **H8 tool ergonomics** — consistent terms make the agent's tools easier to describe and call.
- **H17 evidence-tagging** — term choices cite where the usage came from.

## HITL configuration

- **Human role:** the domain SME + content designer. **Decides:** the canonical term for each contested
  concept. **Agent role:** clusters and **recommends** canonical terms; the SME ratifies. **Override /
  default autonomy:** default = propose-and-recommend (level 1); the SME may overrule a canonical choice
  or keep a synonym live. Contested terms are escalated, not auto-decided.

## Worked example

Domain (de-identified CPG/beverage operator): risk-intelligence hub. Terms harvested: "spec",
"specification", "material standard", "material spec". Concept = *the controlled definition of a
material*. Canonical = **"specification"**; synonyms mapped: spec, material standard → specification.
Ambiguous: "standard" (also means a *regulatory* standard) → disambiguated as "regulatory standard" vs
"specification". Taxonomy: Material → {Ingredient, Packaging}; Specification → {Ingredient spec,
Packaging spec}. Aligned to the ontology's `Material`/`Specification` nodes. 🟢 Handed to IA.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "Both terms are fine, people understand" | Two canonical terms for one concept leak inconsistency into every output; pick exactly one and map the rest as synonyms. |
| "That word covers both meanings" | One term meaning two concepts confuses users; disambiguate it explicitly into distinct terms. |
| "Use the internal name, it's more precise" | Choosing jargon over the user's word raises cognitive load; prefer the user's term unless precision demands otherwise. |
| "File the concept under both parents" | A concept under two parents confuses navigation; give it one home or justify the cross-link. |

## Red Flags

- Two canonical terms competing for one concept
- A single term mapped to two distinct concepts
- Internal jargon chosen over the user's own word
- A concept filed under two parents with no justification

## Verification

- [ ] 1 canonical term per concept — grep for duplicate canonicals
- [ ] 0 terms map to 2 concepts (ambiguous terms disambiguated)
- [ ] Every synonym maps to a canonical term
- [ ] The taxonomy nests each concept once and divergences from the ontology are flagged — verify alignment
- [ ] The vocabulary reports ≥3 counts/thresholds — concepts, canonicals, synonyms mapped, terms retired, taxonomy depth `[observed]`
- [ ] A governance stamp names an **Owner** and a dated **Revisit** for the vocabulary `[observed]`

## Failure modes

- **Two canonical terms for one concept.** Inconsistency leaks into every agent output — pick exactly
  one and map the rest as synonyms.
- **One term, two concepts.** "Standard" meaning spec AND regulation confuses users — disambiguate it
  explicitly into "regulatory standard" vs "specification".
- **Jargon over the user's word.** Choosing internal jargon raises cognitive load — prefer the user's
  term unless precision demands otherwise.
- **Taxonomy with no single home.** A concept under two parents confuses navigation — give it one home
  or justify the cross-link.

## Eval signals

How you know it worked: (1) 1 canonical term per concept (0 duplicates); (2) 0 terms map to 2 concepts;
(3) every synonym maps to a canonical term; (4) the taxonomy nests each concept once (or justifies
cross-links); (5) divergences from the ontology are flagged. A vocabulary with a term meaning two things
**fails** — disambiguate.

## Output format

```markdown
## Controlled Vocabulary — <domain>
| Concept | Canonical term | Synonyms (→) | Retired/ambiguous |
|---|---|---|---|
| <concept> | <term> | <a, b> | <banned term> |
- Taxonomy: <Parent → {child, child}>
- Ontology alignment: <aligned / divergence flagged>
```

## Micro-decisions

The small judgment calls that serve the taxonomy schema:

- **One term, one meaning** — a glossary entry per concept, no synonyms drifting. `[observed]`
- **Terms match the user's language**, not internal codenames. `[reported]`
- **A deprecated term is tombstoned**, not silently dropped. `[assumed: design]`

## Related skills

- content-designer — the router that selected this module
- information-architecture-designer — structures the vocabulary into navigation
- ontology-graph-designer — the formal model the vocabulary aligns to
- context-engineer — uses the vocabulary to keep agent context consistent
- Template: `../../references/templates/2-4-Design_handoff.template.md` — where the vocabulary ships to build
- Framework: extreme-clarity · evidence-tagging — one word/one meaning, sourced choices
- Library: `optional companion skill: content-writing` — realistic copy from the settled vocabulary
