---
name: pain-point-mapper
title: Map evidenced pain points to their source findings
status: stable
description: Map each user pain point to the role that feels it and the finding that sources it, ranked by intensity and evidence weight. The single-job split-out from problem-definition-assist. De-identified. Use when a committed problem statement exists and the per-role pains must be made explicit; when pains are asserted in standup and must be tied back to a finding ID before any prioritization; when someone wants them ranked by intensity and evidence instead of by whoever argued loudest; when you need a pain → role → finding table, the cross-role pains many personas feel flagged, or the ranked pains clustered into named problem classes by archetype — even if they never say "pain map."
metadata:
  phase: Identify
  duration: 0.5 day
  title: Map evidenced pain points to their source findings
  status: stable
  kind: module
  single_responsibility: Map each user pain point to the role that feels it and the finding that sources it.
  when_to_load:
  - A committed problem statement exists and the per-role pains must be made explicit
  - Pains are asserted and must be tied back to evidence before prioritization
  done_when:
  - Every pain maps to a role and a source finding (ID); no unsourced pains survive
  - Pains are ranked by intensity and evidence weight, not by who argued loudest
  - Cross-role pains (felt by many) are flagged for prioritization
  - The ranked pains are clustered into named problem classes (the taxonomy), each tagged with its archetypes
  applies-to: pain-point mapping, evidence linkage
  subagent:
    dispatch_as: pain-point-mapper-subagent
    reads: problem statement + findings + personas
    emits: a ranked pain map (pain → role → finding)
    handoff_to: hmw-opportunity-generator
---

# Pain-Point Mapper

**TL;DR:** Tie every pain point to the role that feels it and the finding that sources it, then rank by
intensity and evidence weight — so prioritization works on sourced pains, not on the loudest voice.

## Overview

Ties every asserted pain to the role that feels it and the finding that sources it, then ranks by intensity × evidence
weight. It matters because prioritization built on the loudest stakeholder's pain funds the wrong work; a sourced,
ranked pain map lets the team act on evidence, not volume.

## When to use

- A problem statement is committed and the per-role pains must be surfaced and sourced.
- Pains are being asserted in a meeting and must be grounded before they drive scope.

## When NOT to use

- No problem statement yet — build it first.
- You need to open opportunities, not map pains — that is `hmw-opportunity-generator`.
- You need to rank opportunities for build — that is `pathfinder-prioritizer`.

## Method (steps)

1. **List the pains** under the committed problem statement.
2. **Attach a role** to each pain — which persona/role feels it (a role, never a person).
3. **Source each pain (H17).** Cite the finding ID that evidences it; *if a pain has no finding, label
   it `assumed`* and don't let it drive scope.
4. **Rank by intensity × evidence (H2).** A pain felt hard by many with strong evidence ranks above a
   loud-but-thin one.
5. **Flag cross-role pains (H5).** Pains felt by ≥3 roles are prioritization candidates — mark them.
6. **Cluster into problem classes (H-taxonomy).** Group the ranked pains into a small set of named
   **problem classes** (the taxonomy) and tag which archetypes feel each — so the team works a *systematic
   problem map*, not a flat list, and the spec can be checked for **coverage** of every class.
7. **Hand off** the ranked map + the problem-class taxonomy to `hmw-opportunity-generator`.
8. **If you commit a top-pain call, make it provenance-valid — else no bare light.** *A pain map ranks; it
   does not have to decide. But if the output closes the top-pain choice with a light (🟢/🟡/🔴), it MUST
   carry all four fields per the workspace traffic-light-decisions framework: an **owner** (the design
   DRI); a **numeric** rollback/re-rank trigger that would re-open the ranking (e.g. "re-rank if a new
   finding shows P2 felt by >2 more roles"); an **expiry/revisit** (a date or vN/sprint); and a **captured
   dissent/tradeoff** (the runner-up pain and who argued it). Ranking ≠ deciding — if you can't fill all
   four, hand the call to `traffic-light-decider` with no bare light.*

## Heuristics

- **H-taxonomy cluster-into-classes** — ranked pains are grouped into a small set of named problem classes (the taxonomy), each tagged with the archetypes that feel it, so the solution's coverage is checkable.
- **H2 evidenced-job `[GATE]`** — every pain ties to a real job/finding; unsupported pains labeled assumed.
- **H17 evidence-tagging `[GATE]`** — each pain carries a source finding ID or an `assumed` tag.
- **H5 human-centered** — pains are the user's, framed in their task, not the team's backlog.
- **H22 business-outcome linkage** — top pains tie to an outcome the business cares about.

## Data structure

The configurable schema — a ranked pain map (impact × frequency, role, source):

```yaml
pains:
  - {id: P1, pain: <>, role: <who feels it most>, source: F#, evidence: observed|reported|assumed, intensity: high|med|low}
rank_by: [intensity, evidence_strength]            # assumed pains route to a test, never ranked on hope
problem_classes:                                   # the taxonomy — ranked pains clustered into named classes
  - {id: PC1, problem: <class>, pains: [P1, ...], felt_by: [A1, A3, ...]}
```

## HITL configuration

- **Human role:** the design lead. **Decides:** the final ranking and which cross-role pains advance.
  **Agent role:** maps and ranks; **recommends** the order, the human approves. **Override / default
  autonomy:** default = map-and-recommend (level 1); the human may reweight intensity vs evidence or
  reject a pain as unsourced. Ranking that drives scope is human-approved.

## Worked example

Under the statement "people know *why* a spec changes but not *what to do*" (de-identified CPG/beverage
operator): **P1 "alert doesn't say the action" — Ingredient Quality Reviewer [reported | F2, n=9]**
(felt by ≥4 roles → cross-role flag); **P2 "one spec is split across 5 systems" — Lab Informatics
[reported | open-text]**; **P3 "can't see the blast radius of a change" — Supplier Quality Lead
[reported | open-text]**. Rank: P1 (high intensity × strong evidence, cross-role) > P3 > P2. 🟢 Map
handed to HMW generation.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "A flat list of pains is enough" | A flat list hides structure; cluster the pains into named problem classes so the team can check the solution covers every class, not just the top gripe. |
| "This pain is real, we don't need a finding" | A pain with no source finding is opinion; tag it `assumed` and keep it out of scope until a test sources it. |
| "The VP feels this strongly, rank it first" | The loudest stakeholder's pain is not the strongest; rank by intensity × evidence weight, not by who argued hardest. |
| "They just need a dashboard" | A missing feature is not a pain; restate it as the user's task pain so the solution space stays open. |
| "We already listed that pain once" | A pain felt by many roles but listed once is under-counted; flag ≥3-role pains so cross-role signal survives. |

## Red Flags

- Ranked pains never clustered into problem classes — the team works a flat list
- A pain at the top of the rank with no source finding
- Ranking order that mirrors stakeholder seniority
- A pain phrased as a missing feature ("no dashboard")
- A cross-role pain listed under a single role
- Intensity scores assigned with no evidence weight

## Verification

- [ ] 100% of pains map to a role + finding ID, or carry an `assumed` tag (grep the map)
- [ ] The rank is stated as intensity × evidence, not seniority
- [ ] Every pain felt by ≥3 roles is flagged cross-role
- [ ] The ranked pains are clustered into named problem classes, each tagged with its archetypes
- [ ] 0 pains are phrased as missing features (scan the Pain column)
- [ ] The handed-off ranking carries a traffic-light
- [ ] If a top-pain call closes with a light, it is provenance-valid: owner + a numeric rollback/re-rank trigger + an expiry/revisit + a captured dissent/tradeoff (else emit no bare light and route the call to `traffic-light-decider`)

## Failure modes

- **Unsourced pains.** A pain with no finding is an opinion — tag it `assumed` and route it to a test,
  don't let it drive scope.
- **Ranking by volume.** The loudest stakeholder's pain isn't the strongest — rank by intensity ×
  evidence weight.
- **Pains framed as missing features.** "No dashboard" is a solution — restate as the user's task pain.
- **Losing cross-role signal.** A pain felt by many but listed once under-counts — flag ≥3-role pains.

## Eval signals

How you know it worked: (1) 100% of pains map to a role + finding (or carry `assumed`); (2) ranking is
intensity × evidence, stated; (3) cross-role pains (≥3 roles) are flagged; (4) 0 pains framed as
features. A map with unsourced pains driving the top of the list **fails** — re-source or demote.

## Output format

Every completed map populates role, finding, evidence tag, intensity, evidence weight, cross-role flag,
rank, and problem class for each supplied row. It names the design owner and hands the approved taxonomy
to `hmw-opportunity-generator`; a provided fixture/source set must not be replaced by an intake request.

```markdown
## Pain Map — <problem>
| Pain | Role | Source | Intensity | Cross-role? |
|---|---|---|---|---|
| P1 <pain> | <role> | [reported | Fx] | high | yes (≥3) |
- Ranked: P1 > P3 > P2 (intensity × evidence)
```

## Micro-decisions

The small judgment calls that serve the pain-map schema (ranking model from the canonical journey-map template):

- **Pains rank by impact × frequency**, each evidence-tagged to a finding and the role that feels it. `[observed]`
- **`assumed` pains route to a test, never rank high** — sets `intensity` honestly. `[assumed: to test]`
- **One role per pain** (the role that feels it most) so each pain has a single downstream owner. `[reported]`

## Related skills

- problem-statement-builder — the statement these pains sit under
- hmw-opportunity-generator — opens the top pains into opportunities
- pathfinder-prioritizer — ranks the resulting opportunities for build
- persona-archetype-creator — the roles each pain attaches to
- Template: `../../references/templates/1-4-Understand_journey-map.template.md` — where ranked pains become journey opportunities
- Framework: evidence-tagging — every pain carries observed/reported/assumed + a source
- Library: `optional companion skill: affinity-map` — cluster raw pains before ranking
