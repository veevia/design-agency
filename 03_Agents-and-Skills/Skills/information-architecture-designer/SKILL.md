---
name: information-architecture-designer
title: Structure information so the user's task flows
status: stable
description: Organizes a product's information into a navigable structure that mirrors the user's task flow — labels drawn from the controlled vocabulary, depth tuned to the decision, the primary action reachable in the fewest steps, no orphan or dead-end nodes. The single-job split-out from content-designer. Use when a vocabulary is settled and the product's structure, navigation, or sitemap must be designed; when users can't find the action they need amid the information and the nav must be restructured around their task; when an IA mirrors the data model instead of the task and buries the action people came to take; when menu depth must be tuned no deeper than the decision needs; or when the goal is to structure things so people find what to DO, not just what is — even without naming "information architecture."
metadata:
  phase: Execute
  duration: 0.5-1 day
  title: Structure information so the user's task flows
  status: stable
  kind: module
  single_responsibility: Organize information into a navigable structure that matches the user's task flow.
  when_to_load:
  - A vocabulary is settled and the product's structure/navigation must be designed
  - Users can't find the action they need amid the information
  done_when:
  - Every node and primary action traces to `JNY-*`, `REQ-*`, and destination `STATE-*` IDs from the approved spec
  - The orphan report has zero nodes, zero unrepresented P0 requirements, and zero missing required states
  - The structure mirrors the user's task flow; the primary action is reachable in minimal steps
  - Labels come from the controlled vocabulary; no orphan or dead-end nodes
  - Depth is tuned to the decision (not deeper than the task needs)
  applies-to: information architecture, navigation, structure
  subagent:
    dispatch_as: ia-designer-subagent
    reads: approved _spec.md + content hash + controlled vocabulary + JNY-* + REQ-* + UX-* + STATE-*
    emits: a traced information architecture + actions + recovery paths + orphan report
    handoff_to: ui-creative-technologist
---

# Information Architecture Designer

**TL;DR:** Organize information so the structure mirrors the user's task flow, label it from the
controlled vocabulary, and keep the primary action reachable in the fewest steps — so people find what
to do, not just what is.

## Overview

Organizes information so the structure mirrors the user's task flow, labels it from the controlled
vocabulary, and keeps the primary action reachable in the fewest steps. It matters because an IA that
mirrors the data model instead of the task buries the very action the user came to take.

## When to use

- The vocabulary is settled and the product's structure must be designed.
- Users get lost or can't reach the action the moment requires.

## When NOT to use

- The vocabulary is not settled — go to `terminology-taxonomy-designer` first.
- You need the pixels — that is `ui-creative-technologist`.
- You need the agent's internal context shape — that is `context-engineer`.

## Method (steps)

1. **Load the approved behavior authority.** Record `_spec.md` ID, version, and content hash; read its
  `JNY-*`, active P0 `REQ-*`, `UX-*`, and required `STATE-*` entities. A stale hash blocks IA work.
2. **Start from the task flow.** Lay out the user's `JNY-*` steps from trigger to goal.
3. **Map information to steps (H5).** Every node names its journey step, `REQ-*`, and destination `STATE-*`.
4. **Label from the vocabulary (H20).** Every node uses a canonical term; no new synonyms invented here.
5. **Keep the primary action reachable (H8).** Every action names its node, `REQ-*`, `AC-*`, and destination
  `STATE-*`; the decision is reachable in minimal steps from any entry.
6. **Model recovery (H16).** Every recovery path starts and lands in declared `STATE-*` IDs. If a
  nonterminal state has no safe destination, stop and raise a spec gap instead of inventing a path.
7. **Emit the orphan report.** Report orphan nodes, unrepresented active P0 `REQ-*`, and missing required
  `STATE-*`. All three lists must be empty before UI handoff.
8. **Run conformance.** Use `scripts/check_execute_conformance.py`; hand off the traced IA and empty orphan report to `ui-creative-technologist`.
9. **Stamp provenance (H17).** The IA record names an **owner** who commits the structure, the
   **source** each label and decision traces to (the controlled vocabulary + journey map), and a
   **revisit** date or trigger — so the structure is auditable, not anonymous.

## Heuristics

- **H5 human-centered `[GATE]`** — structure follows the user's task, not the system's data model.
- **H16 context/state discipline** — the IA mirrors the agent's state so views stay consistent.
- **H8 tool ergonomics** — the primary action is a first-class, reachable affordance.
- **H20 extreme clarity** — labels are unambiguous; a user predicts what is behind each.

## HITL configuration

- **Human role:** the design lead. **Decides:** the final structure and the primary-action placement.
  **Agent role:** drafts the IA and **recommends** structure; the human approves. **Override / default
  autonomy:** default = draft-and-recommend (level 1); the human may re-nest, relabel, or move the
  primary action. The committed structure is a human call before any UI build.

## Worked example

Domain (de-identified CPG/beverage operator): the spec-change "Action Card" hub. Task flow: alert →
understand impact → take action → confirm. IA: top level = **Alerts** (open / done); each alert opens an
**Action Card** = {trigger, impact, **required action (primary, one tap)**, owner, due, evidence}.
Labels all canonical ("specification", not "spec"). Primary action reachable in 1 step from the alert
list. Depth capped at 2 (list → card). No orphan nodes. 🟢 Handed to UI.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "Organize it by the data tables we have" | Structuring by table instead of task hides the action; structure around the user's flow. |
| "The main action can live a few clicks deep" | A primary action five taps down makes people give up; keep it reachable in the fewest steps. |
| "I'll just name this node something clearer" | Inventing new synonyms in labels breaks the vocabulary; label only from the canonical set. |
| "A spare empty node won't hurt" | A dead-end or orphan node confuses navigation; connect it or cut it. |

## Red Flags

- A structure organized by data model rather than task flow
- A primary action buried several levels deep
- A label inventing a term outside the controlled vocabulary
- An orphan or dead-end node in the structure

## Verification

- [ ] The primary action is reachable in ≤2 steps from any entry — walk the flow
- [ ] 100% of labels are canonical terms — grep against the vocabulary
- [ ] 0 orphan or dead-end nodes remain in the structure
- [ ] Depth matches the task with no needless levels
- [ ] The IA record carries provenance — a named owner, the source each decision traces to, and a revisit date/trigger (grep owner/source/revisit)
- [ ] The accountable `Design Lead` approves the traced IA, and the final `Next handoff:` names `ui-creative-technologist` even when upstream spec/vocabulary gaps block commitment

## Failure modes

- **Structure mirroring the data model.** Organizing by table, not task, hides the action — structure
  around the user's flow.
- **Buried primary action.** If the action takes five taps, people give up — keep it reachable in the
  fewest steps.
- **New synonyms in labels.** Inventing terms in the IA breaks the vocabulary — label only from the
  canonical set.
- **Dead-end / orphan nodes.** A node that leads nowhere or is unreachable confuses — connect or cut it.

## Eval signals

How you know it worked: (1) the primary action is reachable in ≤2 steps from any entry; (2) 100% of
labels are canonical terms; (3) 0 orphan/dead-end nodes; (4) depth matches the task (no needless
levels). An IA that buries the primary action **fails** — re-surface it.

## Output format

```markdown
## Information Architecture — <product>
- Task flow: <trigger → … → goal>
- Structure: <level 1> → <level 2> (primary action: <node>, <n> steps)
- Labels: <all canonical>  ·  Orphans: 0
- Spec: SPEC-* v<n> · approved hash: sha256:<...>
- Trace: IA-* → JNY-* / REQ-* / STATE-* · ACTION-* → REQ-* / AC-* / STATE-*
- Recovery: STATE-* → STATE-* · orphan report: nodes 0 / P0 requirements 0 / required states 0
- Owner: Design Lead  ·  Next handoff: ui-creative-technologist
```

## Micro-decisions

The small judgment calls that serve the IA schema:

- **Each node has one home** — no item filed in two places. `[observed]`
- **Labels match the user's words**, not internal jargon. `[reported]`
- **Depth is capped** — a path the user can hold in their head. `[assumed: method]`

## Related skills

- terminology-taxonomy-designer — supplies the canonical labels
- ui-creative-technologist — turns the IA into a prototype
- journey-mapping-creator — the task flow the IA mirrors
- context-engineer — aligns agent state to the IA
- Template: `../../references/templates/1-4-Understand_journey-map.template.md` — the task flow the IA mirrors
- Framework: extreme-clarity — unambiguous labels; predict what's behind each
- Library: `optional companion skill: frontend-design` — structure→UI craft
