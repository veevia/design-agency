---
name: accessibility-verification
title: Verify a UI meets WCAG 2.1 AA
status: stable
description: Verifies a UI against WCAG 2.1 AA through keyboard navigation, screen-reader semantics, contrast at or above 4.5:1, focus management, target sizes, and the loading/error/empty states — backed by axe/DevTools evidence rather than a visual glance. Use when a prototype or app must be confirmed accessible before user testing, sign-off, or merge, or when an accessibility claim needs falsifiable axe/keyboard evidence. De-identified.
metadata:
  phase: Validate
  duration: 0.5-1 day
  title: Verify a UI meets WCAG 2.1 AA
  status: stable
  kind: module
  single_responsibility: Verify a UI meets WCAG 2.1 AA.
  when_to_load:
  - A prototype or app must be confirmed accessible before testing, sign-off, or merge
  - An accessibility claim needs axe/keyboard/contrast evidence, not a visual glance
  done_when:
  - The full success path is operable by keyboard alone with a visible focus order
  - Contrast on text and controls is >=4.5:1 and target sizes meet the bar, with axe evidence
  - Loading, error, and empty states are announced and reachable, not just the happy path
  subagent:
    dispatch_as: a11y-verification-subagent
    reads: a running UI + the concept success path + the WCAG 2.1 AA bar
    emits: a WCAG 2.1 AA conformance report (per-criterion pass/fail + axe output + fixes)
    handoff_to: agentic-eval-harness
---

# Accessibility Verification

**TL;DR:** Drive the UI with the keyboard and a screen reader, measure contrast and target sizes, exercise the loading/error/empty states, and back every claim with axe/DevTools evidence — so "accessible" means WCAG 2.1 AA proven, not eyeballed.

## Overview

Verifies a UI against WCAG 2.1 AA — keyboard operability, screen-reader semantics, contrast ≥4.5:1, focus
management, target sizes, and non-happy-path states — with axe and DevTools evidence. It matters because an
interface that looks fine excludes users who navigate by keyboard or screen reader, and an unverified
accessibility claim is an assumption that fails the first real user and the first audit.

## When to use

- A prototype or app must be confirmed accessible before user testing, sign-off, or merge.
- An accessibility claim needs falsifiable axe/keyboard/contrast evidence.

## When NOT to use

- You are checking general runtime health — that is `browser-testing-with-devtools`.
- You are writing a failing unit spec — that is `test-driven-development`.
- The UI isn't running yet — generate it with `ui-creative-technologist`.

## Method (steps)

1. **Keyboard-only walk (H5).** Complete the entire success path with the keyboard alone; *if any control
   is unreachable or the focus order jumps illogically, fail it* — a mouse-only path excludes real users.
   `[GATE]` the path must be fully keyboard-operable.
2. **Screen-reader semantics.** Verify roles, names, and states are announced (labels, ARIA, headings,
   landmarks); a control announced as "button" with no name is a defect.
3. **Contrast + target size.** Measure text and control contrast — it must be ≥4.5:1 (3:1 for large text);
   confirm interactive targets meet the minimum size. *When contrast reads 4.4:1, it fails — round down.*
4. **Focus management (H10).** On route change, modal open, and error, focus moves to the right place and is
   never trapped; a visible focus indicator is present throughout.
5. **Non-happy-path states (H14).** Loading, error, and empty states are reachable, announced, and not
   conveyed by color alone.
6. **Capture axe evidence + verdict.** Run axe/DevTools, attach the violation output, list each fix; pass
   only a clean path. Hand off to `agentic-eval-harness`.
7. **Ground each finding in evidence `[GATE]`.** Tag every finding `observed` (reproduced via axe /
   keyboard / screen-reader), `reported` (a tester or assistive-tech user hit it), or `assumed`
   (suspected, pending a real run) — carry **≥3 evidence-tagged findings** so the conformance verdict is
   falsifiable, not a glance.

## Heuristics

- **H5 human-centered `[GATE]`** — the path serves keyboard and screen-reader users, not only sighted-mouse users.
- **H10 observability** — every claim is backed by axe output, a contrast number, or a focus screenshot.
- **H14 failure-mode design** — loading/error/empty states are verified, not only the happy path.
- **H8 tool ergonomics** — focus order and target sizes match how people actually operate the UI.

## HITL configuration

- **Human role:** the accessibility/design lead. **Decides:** accepts the conformance verdict and whether
  the UI may proceed to test or merge. **Agent role:** runs the checks and **recommends** pass/fail with
  evidence; the human accepts. **Override / default autonomy:** default = check-and-recommend (level 1); the
  human may accept a documented, time-boxed exception but cannot pass a non-keyboard-operable success path.

## Worked example

UI (de-identified CPG / food-&-beverage operator): the supplier-risk supervision app. Keyboard walk: the
Approve control was **not focusable** (repro: Tab skips it) — a blocker. Contrast: the confidence badge
read **3.8:1** against its background, below 4.5:1. Screen reader: the signal list had no landmark; focus
did not move to the error toast. axe reported **6 violations** (2 serious). Verdict: 🔴 fail. After fixes —
focusable Approve, 4.6:1 badge, live-region error, 0 axe violations — re-run: 🟢 WCAG 2.1 AA clean.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "It looks fine, so it's accessible" | A visual glance misses keyboard traps, missing labels, and 4.4:1 contrast; only keyboard, screen reader, and axe reveal them. |
| "Most users have a mouse" | A keyboard-only or screen-reader user who cannot complete the path is fully excluded, and WCAG 2.1 AA is the legal bar, not a nice-to-have. |
| "We'll do accessibility in a later pass" | Retrofitting semantics and focus order after the fact is far more expensive than verifying as you build, and the unverified release still ships excluded users. |
| "Contrast is close enough at 4.4:1" | 4.4:1 fails the 4.5:1 criterion; "close" is non-conformant, and the audit measures, it does not round up. |
| "axe shows zero, so we're done" | Automated tools catch ~30-40% of issues; keyboard operability and meaningful announcements still need a manual pass. |

## Red Flags

- A control reachable by mouse but not by keyboard
- Focus that disappears, jumps illogically, or gets trapped in a modal
- Contrast below 4.5:1 on text or interactive controls
- An image, icon button, or input with no accessible name
- Error/empty/loading state conveyed by color alone or never announced

## Verification

- [ ] The full success path is completed with the keyboard alone (record the tab order walk)
- [ ] axe/DevTools reports 0 serious or critical violations on the test path (attach the axe output)
- [ ] Text and control contrast is >=4.5:1 (paste the measured ratios from the contrast checker)
- [ ] Focus moves correctly on route change, modal, and error, with a visible indicator (screenshot)
- [ ] Loading, error, and empty states are reachable and announced (exercise each and capture the SR output)
- [ ] Each finding is evidence-tagged (`observed`/`reported`/`assumed`) — ≥3 grounds backing the verdict

## Output format

```markdown
## WCAG 2.1 AA report — <ui>
- Keyboard: <full path operable / blocked at N>
- Screen reader: roles/names/states <announced / gaps: ...>
- Contrast: <measured ratios>  (bar: >=4.5:1)
- Focus: route/modal/error <ok / defect> · visible indicator <yes/no>
- States: loading/error/empty <announced / gap>
- axe: <N violations> (serious: M)  (output attached)
- Verdict: 🟢 AA clean / 🟡 minor / 🔴 fail (blockers: ...)
```

## Micro-decisions

- **Which criteria are blocking** — keyboard operability and accessible names block; cosmetic gaps are logged. `[observed]`
- **Contrast rounding** — a measured 4.4:1 fails; never round up to pass. `[reported]`
- **Manual vs automated scope** — axe gates the automatable set; keyboard and SR need a human pass. `[assumed: WCAG technique notes]`

## Failure modes

- **Eyeball-only check.** A visual pass misses keyboard traps and missing labels — drive the keyboard and a
  screen reader and run axe.
- **Happy-path-only.** Skipping error/empty/loading states ships unannounced dead ends — exercise and
  verify each non-happy state.
- **Color-only signaling.** Conveying status by color alone excludes color-blind users — add text/icon and
  a screen-reader announcement.
- **Trusting axe alone.** Automated tools catch a fraction of issues — add a manual keyboard and
  screen-reader pass on top.

## Eval signals

The report counts axe violations and **fails if any serious or critical violation remains**; the gate is a
hard **kill** if the success path is not fully keyboard-operable, and any measured contrast **< 4.5:1**
**rejects** the pass.

## Related skills

- browser-testing-with-devtools — the runtime session this a11y pass extends with axe + keyboard
- prototype-qa — the static QA pass whose accessibility basics this skill deepens to AA
- ui-creative-technologist — builds the UI whose states this skill verifies
- **Framework:** extreme-clarity — a per-criterion pass/fail report a stakeholder can repeat back
- **Template:** `../../references/templates/3-1-Build_test-plan.template.md` — the success path the keyboard walk follows
- **Library:** `optional companion skill: frontend-design` — accessible component and focus-order craft
