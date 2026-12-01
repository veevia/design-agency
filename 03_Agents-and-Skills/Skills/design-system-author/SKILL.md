---
name: design-system-author
title: Author a design.md token system with provenance and decisions
status: stable
description: Author a design.md design-system file — a token spine (colors, typography, spacing, components) where every value carries provenance and every drift is closed with a Traffic-Light decision. The de-identified design canon apps inherit from. Use when a prototype's ad-hoc styles must become a documented, shareable system; when tokens drift across Figma and code and must be reconciled into one source of truth; when every token needs provenance and every brand drift a Traffic-Light decision; or when someone wants the prototype's visual system governed as a neutral canon other apps inherit — even without naming "design system."
metadata:
  phase: Execute
  duration: half a day
  title: Author a design.md token system with provenance and decisions
  status: stable
  kind: module
  single_responsibility: Author a design.md token system with provenance and Traffic-Light decisions.
  when_to_load:
  - A prototype exists and its visual system must be documented as a shareable canon
  - Token drift across sources must be reconciled into one source of truth
  done_when:
  - Every token traces to a source (observed/reported/assumed)
  - At least one Traffic-Light decision records a drift or a brand choice
  - The file is de-identified (neutral brand, no customer identity)
  subagent:
    dispatch_as: design-system-author-subagent
    reads: prototype tokens + source design references
    emits: a design.md canon (frontmatter token system + body)
    handoff_to: ui-creative-technologist
---

# Design System Author

**TL;DR:** Turn a prototype's ad-hoc styles into a documented `design.md` canon — a frontmatter token
system (colors · typography · spacing · components) where every value carries provenance and every drift
is closed with a Traffic-Light decision — so apps inherit one neutral, shareable source of truth.

## Overview

Turns a prototype's ad-hoc styles into a documented `design.md` canon where every token carries
provenance and every drift closes with a Traffic-Light decision. It matters because an unsourced,
customer-branded token system can't be governed or shared.

## When to use

- A prototype exists and its design needs to become a documented, inheritable system.
- Token values drift across sources and need one reconciled canon.

## When NOT to use

- You are generating the prototype itself — that is `ui-creative-technologist`.
- You need a single ADR, not a system — that is `design-decision-articulator`.

## Method (steps)

1. **Extract the tokens (H8).** Pull the live values from the prototype — colors, type, spacing, radii,
   components — into a frontmatter token block.
2. **Tag every value's provenance (H17).** Mark each `[observed]` (seen in source), `[reported]`
   (stated), or `[assumed]` (inferred). *If a token has no source, it is a guess — tag it `assumed` and
   flag it.*
3. **Write the principles + token blocks.** 3 design principles, then colors / typography / layout /
   components, each a token reference.
4. **Close every drift with a decision (H18).** *If a value differs across sources, record a Traffic-Light
   decision with a trigger + expiry + owner — never leave drift silent.*
5. **Keep it neutral, stamp a revisit, and hand off the inheritance tree.** De-identify (no customer
   brand); give the canon a **dated revisit/re-audit** so its tokens don't silently rot; list which apps
   inherit the canon. Every decision names its **owner + source + revisit** — provenance is owner-deep,
   not just a source tag.

## Heuristics

- **H8 tool-ergonomics `[GATE]`** — tokens are referenced, not re-typed; one canon, many inheritors.
- **H17 evidence-tagging `[GATE]`** — every token value carries observed/reported/assumed provenance.
- **H18 traffic-light `[GATE]`** — drift and brand choices close with one light (yellow → trigger+expiry).
- **H5 human-centered** — the system serves the builders who inherit it, not the author's taste.

## Data structure

The configurable schema — a token system with the HITL triad load-bearing:

```yaml
design_system:
  tokens: {brand: "#hex", agent: "#hex", human: "#hex", shared: "#hex", ok: "#hex", warn: "#hex", risk: "#hex"}
  triad: {agent: machine-turn, human: the-gate, shared: joint-turn}   # maps to autonomy levels, not theming
  typography: {display: <>, h1: <>, body: <>, mono: <>}
  spacing: 4px-based
  components: [button-primary, card, pill-agent|human|shared, gatebox]
```

## HITL configuration

- **Human role:** the design lead. **Decides:** which drift to ratify and which brand values are canonical.
  **Agent role:** drafts the token system + provenance and **recommends** drift resolutions; the human
  commits. **Override / default autonomy:** default = draft-and-recommend (level 1); the human ratifies
  every Traffic-Light decision and may reject a token.

## Worked example

De-identified CPG/beverage operator: the **SFO Design System**. Tokens extracted from `sfo-hub.html` —
indigo brand + the **agent (teal) / human (violet) / shared (amber)** HITL triad — each tagged
(`#3b54c4` `[observed: prototype]`; AA variant `[assumed: WCAG calc]`). Drift "customer-red vs neutral"
closed **🟢 neutral by design** (a shareable artifact carries zero customer identity). Provenance table +
inheritance tree included.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "The token values are obvious, skip the sourcing" | A value with no source can't be trusted or governed; tag each observed, reported, or assumed. |
| "Use the real brand colors so it looks right" | A real brand color, logo, or font makes the canon unshareable; keep it neutral and reject the customer palette. |
| "Two sources disagree but it's a small difference" | Silent drift between sources rots the system; record a Traffic-Light decision with a trigger and expiry. |
| "Every app can just redefine its own tokens" | Redefined tokens drift each surface apart; apps inherit one source of truth, never redefine it. |

## Red Flags

- A token with no observed/reported/assumed provenance tag
- A real customer brand color, logo, or font in the canon
- Two sources disagreeing with no Traffic-Light decision recorded
- An app redefining tokens instead of inheriting them

## Verification

- [ ] Every token traces to a source — grep for untagged values
- [ ] At least 1 Traffic-Light decision records a drift or brand choice
- [ ] 0 customer tokens remain — run the de-id denylist sweep
- [ ] A provenance table is present and rendered in the canon
- [ ] The canon and each decision carry owner + source + a dated revisit/re-audit (provenance is owner-deep)
- [ ] Colors, typography, spacing/layout, radii, and components each have an explicit token block, even when unavailable values remain `null` and evidence-tagged
- [ ] The accountable `Design System Owner` is named and the final `Next handoff:` sends the ratified canon to `ui-creative-technologist`
- [ ] Missing source values never suppress the artifact: emit the full `design.md` canon with explicit `null [assumed: source required]` values, a provenance table, three principles, an inheritance tree, and one drift row per unresolved conflict

## Failure modes

- **Tokens with no provenance.** A value with no source can't be trusted or governed — tag each `[observed|reported|assumed]`.
- **Customer brand leak.** A real brand color/logo/font makes the canon unshareable — keep it neutral and reject the customer palette.
- **Silent drift.** Two sources disagreeing with no record rots the system — record a Traffic-Light decision with a trigger + expiry.

## Eval signals

How you know it worked: (1) every token traces to a source; (2) ≥ 1 Traffic-Light decision is recorded;
(3) a provenance table is present; (4) 0 customer tokens. A canon with an un-sourced token **fails** —
add the provenance or tag it `assumed`.

## Output format

```markdown
---
name: <X> Design System  (frontmatter = colors · typography · spacing · radii · components tokens)
---
## TL;DR · Provenance table (Source|gave us|tag) · 3 principles · Colors/Type/Layout/Components
## Radii · Inheritance tree · Decisions (Traffic-Light) · Do/Don't
## Owner: Design System Owner · Next handoff: ui-creative-technologist
```

When inputs are absent or conflicting, still write this complete canon. Use `null [assumed: source required]`
for every unresolved token and record the missing source or drift in the provenance/decision tables; never
replace the artifact with a prose-only blocked status.

## Micro-decisions

The small judgment calls that serve the design-system schema (token structure from the SFO synthetic-field-ops design system):

- **The HITL triad is load-bearing, not theming** — agent / human / shared map to autonomy levels. `[observed]`
- **Three semantic colors only** (ok / warn / risk) — status never competes with the triad. `[reported]`
- **Apps inherit tokens, never redefine them** — one source of truth keeps every surface consistent. `[assumed: governance]`

## Related skills

- ui-creative-technologist — the prototype the canon documents
- design-decision-articulator — for a single decision rather than a system
- Template: `../../references/templates/2-4-Design_handoff.template.md` — the handoff the canon supports
- Framework: traffic-light (drift decisions) + evidence-tagging (token provenance)
- Library: `optional companion skill: design-system-as-infrastructure`
