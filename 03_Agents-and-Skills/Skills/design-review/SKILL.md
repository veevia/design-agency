---
name: design-review
title: Review a UI for production visual quality and design-system fidelity
status: stable
description: Critique the visual design of rendered screens, mockups, landing pages, components, or prototypes before launch or customer testing. Use when someone asks whether a UI looks production-grade, templated, cheap, or like generic AI output; requests visual polish or look-and-feel feedback; or wants fidelity checked across spacing, typography, hierarchy, contrast, alignment, responsive layouts, and loading/error/empty states. Return severity-ranked observable defects, concrete visual fixes, and a ship/block verdict. This is a rendered-interface visual-quality gate, not code, security, performance, document, research-feedback, or standalone WCAG review. De-identified.
metadata:
  phase: Validate
  duration: 20-60 min
  title: Review a UI for production visual quality and design-system fidelity
  status: stable
  kind: module
  single_responsibility: Review a UI's visual quality against design-system fidelity for production.
  when_to_load:
  - A screen, prototype, or component is up for merge or user test
  - A UI must be checked for design-system fidelity, accessibility, states, and responsiveness
  done_when:
  - The UI clears the AI-aesthetic check and adheres to the design system
  - Loading / error / empty states exist and it holds at 320 / 768 / 1024 / 1440
  subagent:
    dispatch_as: design-review-subagent
    reads: a rendered UI (prototype or component) + the design system + the breakpoints
    emits: a design review with severity-labelled visual findings + a ship/block verdict
    handoff_to: code-review-and-quality
---

# Design Review

**TL;DR:** Review a UI the way you review code — reject the AI aesthetic, enforce the design system, require loading/error/empty states and accessibility, and confirm it holds at 320/768/1024/1440 before it ships.

## Overview

Reviews a UI for production visual quality and design-system fidelity — the visual counterpart to a code
review. It matters because a generated UI usually renders but rarely ships: it leans on the AI aesthetic
(purple gradients, oversized cards, a generic hero, lorem-ipsum), ignores the design system, and forgets
the loading, error, and empty states where real users actually live.

## When to use

- A screen, prototype, or component is up for merge or user test.
- A UI must be checked for system fidelity, accessibility, states, and responsiveness.

## When NOT to use

- You are reviewing logic correctness, not the UI — that is `code-review-and-quality`.
- You are measuring render speed / CLS budgets — that is `performance-optimization`.
- You are hardening against injection — that is `security-and-hardening`.

## Method (steps)

1. **Run the AI-aesthetic check (H1) `[GATE]`.** Scan for the tells: purple/indigo gradients, oversized
   rounded cards, a generic centred hero, lorem-ipsum, emoji-as-icons. *If the screen reads as
   "AI-generated default", it is not production-ready — it must adopt the design system before it ships.*
2. **Enforce design-system fidelity (H3).** Every colour, type ramp, spacing unit, and component comes
   from the system's tokens — not an ad-hoc hex or a one-off radius. *When a value is not in the system,
   either map it to a token or raise it as a system gap, never hard-code it.*
3. **Require all four states (H5).** A view that fetches data must render loading, error, and empty in
   addition to the happy path. *If any of loading / error / empty is missing, the review blocks — users
   hit those states on day one.*
4. **Check accessibility.** Run an axe pass: focus order, labels, contrast (≥4.5:1 for text), keyboard
   reachability; no finding is a "later".
5. **Verify responsive at four widths.** Confirm the layout holds — no overflow, no clipped controls,
   readable type — at 320, 768, 1024, and 1440; label each finding by severity and record a ship/block verdict.

## Heuristics

- **H1 reject-the-AI-aesthetic `[GATE]`** — purple gradients / oversized cards / generic hero / lorem-ipsum = not production-ready.
- **H3 design-system-fidelity** — colours, type, spacing, components from tokens; an ad-hoc hex is a defect.
- **H5 four-states-required** — loading + error + empty + happy; a data view missing a state blocks.
- **H7 responsive-at-four-widths** — holds at 320 / 768 / 1024 / 1440 with no overflow or clipped control.

## HITL configuration

- **Human role:** the design reviewer (the approver). **Decides:** records the ship/block verdict and owns
  any system-gap exception. **Agent role:** runs the visual + a11y + responsive pass and **recommends**
  ship/block with severity-labelled findings; the human commits. **Override / default autonomy:** default =
  review-and-recommend (level 1); a human may accept a Suggestion-level deviation with a rationale but
  cannot ship over a missing error/empty state or an axe Critical.

## Worked example

On a CPG / food-&-beverage operator's agentic supplier-risk hub, the generated signal-inbox screen had
the AI aesthetic: a purple gradient hero, oversized cards, and lorem-ipsum in 6 rows. Design-system check
found **9** ad-hoc hex values not in the token set; the empty and error states were missing entirely; axe
flagged 3 contrast failures (3.1:1 vs ≥4.5:1). At 320px the action bar overflowed. Verdict 🔴 block: adopt
the token palette, add the 3 missing states, fix contrast, and reflow the 320px bar. Re-review after
rebuild: design-system clean, 4 states present, axe 0, holds at all four widths — 🟢 ship.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "The gradient hero looks modern" | A purple gradient hero is the default AI look, not a design decision; production UI adopts the system's visual language instead. |
| "Lorem-ipsum is fine, it's just a prototype" | Placeholder copy hides whether the layout survives real content lengths and is the tell of an untested screen. |
| "It works on my screen, responsive is later" | Users arrive at 320 and 1440 on day one; a layout that overflows at one width is broken, not unfinished. |
| "We only need the happy path for the demo" | Users hit loading, error, and empty immediately; a view with only the happy path ships three broken experiences. |
| "Accessibility can be a fast-follow" | A 3:1 contrast failure or an unlabelled control excludes real users now; axe findings are defects, not backlog. |

## Red Flags

- A purple/indigo gradient hero, oversized cards, or emoji used as icons
- Lorem-ipsum or obviously fake copy anywhere on the reviewed screen
- Hard-coded hex values or spacing not drawn from the design system
- A data view with no loading, error, or empty state
- Layout overflow or clipped controls at 320px, or unrun axe / responsive checks

## Verification

- [ ] The AI-aesthetic check passes — no gradient hero, oversized cards, or lorem-ipsum (screenshot the screen)
- [ ] Every colour / spacing / type value maps to a design-system token (grep the styles for ad-hoc hex)
- [ ] Loading, error, and empty states all render (screenshot each of the three)
- [ ] An axe pass returns 0 Critical and text contrast is ≥4.5:1 (paste the axe output)
- [ ] The layout holds at 320 / 768 / 1024 / 1440 with no overflow (screenshot each breakpoint)

## Output format

```markdown
## Design review — <screen/component>
- AI-aesthetic check: pass / FAIL (gradient hero / oversized cards / lorem-ipsum)
- Design-system fidelity: <N> ad-hoc values → tokens / system gaps
- States: loading <y/n> · error <y/n> · empty <y/n> · happy <y/n>
- Accessibility: axe <0 / N findings> · contrast <ratio vs 4.5:1>
- Responsive: 320 / 768 / 1024 / 1440 <holds / breaks at __>
- Findings: Critical <n> · Important <n> · Suggestion <n> · Nit <n>  ·  Verdict: 🟢/🟡/🔴
```

## Micro-decisions

- **Token vs system-gap** — map an off-value to a token if one fits; else raise it as a gap. `[observed]`
- **Empty-state copy** — write a real next-action, not "No data". `[reported]`
- **Which breakpoint is canonical** — design to 1024 first for this product, verify the other three. `[assumed: product-default]`

## Failure modes

- **AI aesthetic shipped.** A gradient-hero, oversized-card default — run the AI-aesthetic gate and adopt
  the design system before the screen ships.
- **Off-system values.** Ad-hoc hex and one-off spacing — map every value to a token or raise it as a
  system gap, never hard-code it.
- **Missing states.** Only a happy path — require loading, error, and empty so users do not hit three
  broken experiences on day one.
- **Untested responsiveness.** "Works on my screen" — verify the layout at 320 / 768 / 1024 / 1440 and
  fix any overflow before approval.

## Eval signals

A design review **blocks** the merge if any of loading / error / empty is missing or an axe Critical is
open; it **fails** the AI-aesthetic gate on a gradient hero or lorem-ipsum, and a layout that overflows at
any of the **4** breakpoints (320/768/1024/1440) is a hold until it holds at all four.

## Related skills

- code-review-and-quality — the logic counterpart this visual review runs alongside
- ui-creative-technologist — builds the prototype this review checks for production quality
- performance-optimization — owns the CLS / layout-stability budget this review flags
- **Framework:** design-thinking-loop — a design review is the Verify→Review gate before a UI ships
- **Template:** `../../references/templates/2-4-Design_handoff.template.md` — the states and breakpoints this review enforces
- **Library:** `optional companion skill: frontend-design` — the design-system craft this review holds the UI to
