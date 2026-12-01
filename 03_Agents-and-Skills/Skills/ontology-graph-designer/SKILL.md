---
name: ontology-graph-designer
title: Design the domain ontology and knowledge graph an agent reasons over
status: stable
description: Design the domain ontology — entities, relationships, and the knowledge-graph shape an agent traverses to reason — grounded in real data and aligned to the controlled vocabulary. The single-job split-out from agent-skills-creator. De-identified. Use when an agent must traverse entities and relationships to reason rather than pattern-match text, or a domain's concepts and links must be modeled before context and data design; when someone asks to model a knowledge graph the agent reasons over, name typed entities and edges each mapped to a real source, compute blast radius or lineage across the domain, or align the ontology to the controlled vocabulary with no dead-end paths — even phrased as "our agent needs to reason over structure, not just text" without naming an ontology.
metadata:
  phase: Execute
  duration: 1-2 days
  title: Design the domain ontology and knowledge graph an agent reasons over
  status: stable
  kind: module
  single_responsibility: Design the domain ontology and knowledge graph an agent reasons over.
  when_to_load:
  - An agent must traverse entities and relationships to reason (not just pattern-match text)
  - A domain's concepts and links must be modeled before context/data design
  done_when:
  - Entities and relationship types are named, typed, and aligned to the controlled vocabulary
  - Each entity/relationship maps to a real data source (no assumed node survives)
  - The graph supports the agent's reasoning paths (the queries it must answer) without dead ends
  applies-to: ontology, knowledge graph, domain modeling
  subagent:
    dispatch_as: ontology-graph-subagent
    reads: the domain + controlled vocabulary + data sources
    emits: an ontology/graph spec (entities, relations, source mapping)
    handoff_to: context-engineer
---

# Ontology & Knowledge-Graph Designer

**TL;DR:** Model the domain's entities and relationships as a knowledge graph the agent traverses to
reason — each node typed, aligned to the vocabulary, and mapped to real data — so the agent reasons over
structure, not just text.

## Overview

Models the domain's entities and relationships as a knowledge graph the agent traverses to reason — each
node typed, vocabulary-aligned, and mapped to real data. It matters because an agent reasoning over an
assumed node or a dead-end path produces fiction instead of inference.

## When to use

- An agent must traverse entities and relationships to reason (impact, lineage, blast radius).
- A domain's concepts and links must be modeled before context and data design.

## When NOT to use

- You only need a flat vocabulary — that is `terminology-taxonomy-designer`.
- The data plumbing is the need — that is `data-integration-designer`.
- The retained context window is the need — that is `context-engineer`.

## Method (steps)

1. **Name the entities (H4).** The domain's core nouns (typed), aligned to the controlled vocabulary.
2. **Name the relationships.** The typed edges between entities (e.g. `supplier supplies material`,
   `material governed_by regulation`).
3. **Map to data (H15).** Each entity/relationship maps to a real source; *if a node has no source, cut
   it or flag it as a gap* — no assumed node survives.
4. **Trace the reasoning paths.** For each query the agent must answer, confirm a path exists through the
   graph (no dead ends).
5. **Bound it (H16).** Model only what the agent's reasoning needs — resist a boil-the-ocean ontology.
6. **Grade and quantify (H17 evidence-tagging `[GATE]`).** Tag every modeling assumption
   `observed` / `reported` / `assumed` — at least **3** tags across the spec, so an assumed node is
   visibly assumed rather than asserted as real — and carry at least **3** concrete numbers (entity
   count, typed-edge count, mapped-source count, traversal hops, 0 dead ends) so the model's coverage
   is counted, not adjectival.
7. **Hand off** the spec to `context-engineer` / `data-integration-designer`.

## Heuristics

- **H15 data-reality `[GATE]`** — every node/edge maps to a real, accessible source.
- **H4 full-service mapping** — the graph captures the actor/system/data relationships the agent needs.
- **H16 context/state discipline** — the graph neighborhood defines what context to retain.
- **H8 tool ergonomics** — graph queries are typed and predictable for the agent.

## Data structure

The configurable schema — entities, relationships, and the key traversal:

```yaml
ontology:
  entities: [Supplier, Material, Regulation, Specification, Lot, Decision, Audit]
  relationships: [{from: Regulation, edge: tightens, to: Specification}]
  traversal: {name: blast_radius, path: "Spec <- Material <- Lot WHERE status = open"}
  cardinality: ["one Regulation -> many Specifications", "one Lot -> exactly one human Decision"]
```

## HITL configuration

- **Human role:** the domain SME + eng lead. **Decides:** approves the entity/relationship model and its
  source mapping. **Agent role:** drafts and **recommends** the ontology; the SME ratifies it. **Override
  / default autonomy:** default = draft-and-recommend (level 1); the SME may add/rename entities or reject
  an unsupported relationship. The committed ontology is a human-ratified model.

## Worked example

Domain (de-identified CPG/beverage operator): supplier risk. Entities: `Supplier`, `Facility`,
`Material{Ingredient,Packaging}`, `Specification`, `Regulation`, `Batch`, `AuditFinding`. Relationships:
`Supplier operates Facility`, `Facility produces Material`, `Material has Specification`, `Specification
governed_by Regulation`, `Batch tests_against Specification`, `AuditFinding concerns Supplier`. Each
mapped to a real source (spec system, supplier-audit system, LIMS, ERP). Reasoning path for "blast radius
of a spec change": `Specification → Material → Facility → Supplier → Batch` — confirmed, no dead end.
Bounded to risk reasoning (no finance nodes). 🟢 Handed to context-engineer.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "Add the entity now, we'll find a source later" | An entity with no data source is fiction; map every node and edge to real data or cut it. |
| "Model the whole domain to be thorough" | A boil-the-ocean ontology delays the agent; model only what the reasoning needs. |
| "The query will find a path somehow" | A query with no graph path can't be answered; confirm a path for each required query. |
| "Rename the entity to whatever's clearest" | Entity names that diverge from the vocabulary re-introduce ambiguity; align to the canonical terms. |

## Red Flags

- An entity or edge with no mapped data source
- An ontology modeling concepts the agent's reasoning never needs
- A required query with no confirmed graph traversal
- Entity names that drift from the controlled vocabulary

## Verification

- [ ] 100% of entities and relationships map to a real source
- [ ] Every required query has a confirmed graph path — 0 dead ends
- [ ] Entity names align to the controlled vocabulary — grep for off-vocabulary terms
- [ ] The ontology is bounded to the agent's reasoning, verified against the query set
- [ ] Every modeling assumption is evidence-tagged `observed`/`reported`/`assumed` — at least 3 tags in the spec
- [ ] At least 3 concrete numbers (entity count, typed-edge count, mapped-source count, hops, dead ends) appear — grep the spec

## Failure modes

- **Assumed nodes.** An entity with no data source is fiction — map every node/edge to real data or cut it.
- **Boil-the-ocean ontology.** Modeling everything delays the agent — model only what the reasoning needs.
- **Dead-end reasoning paths.** A query with no graph path can't be answered — confirm a path for each
  required query.
- **Vocabulary drift.** Entity names that diverge from the controlled vocabulary re-introduce ambiguity —
  align to the canonical terms.

## Eval signals

How you know it worked: (1) every entity/relationship maps to a real source; (2) every required query has
a confirmed graph path (0 dead ends); (3) names align to the controlled vocabulary; (4) the ontology is
bounded to the agent's reasoning. An ontology with an assumed node or a dead-end query path **fails** —
ground it or add the path.

## Output format

```markdown
## Ontology — <domain>
- Entities (typed, vocab-aligned): <Supplier, Material{…}, Specification, …>
- Relationships: <Supplier operates Facility; Material governed_by Regulation; …>
- Source map: <entity → source>
- Reasoning paths: <query → path>  ·  Dead ends: 0
```

## Micro-decisions

The small judgment calls that serve the ontology schema (structure from the SFO synthetic-field-ops domain graph):

- **Each regulator-facing decision node is human-only** — the graph forbids an agent-decided disposition. `[observed]`
- **Blast-radius is a named traversal**, not an ad-hoc join. `[reported]`
- **Entities are versioned** — one truth, many versions, a queryable diff. `[assumed: design]`

## Related skills

- terminology-taxonomy-designer — the vocabulary the entities align to
- data-integration-designer — maps the graph to real sources
- context-engineer — retains the graph neighborhood as context
- hitl-interaction-designer — gates actions taken on graph reasoning
- Template: `../../references/templates/2-3-Design_PRD.template.md` — the data NFRs the model serves
- Framework: long-horizon-execution — model only what the agent's reasoning needs
- Reference: `05_Library/g6` — the graph-rendering reference for the ontology
