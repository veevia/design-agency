---
name: figma-mcp-harness
title: Sync design tokens and components from Figma via MCP
status: stable
description: 'Pulls design tokens, components, and specs from a Figma source through an MCP harness into the prototype — with fidelity checks that catch the known traps: flattened gradient strokes, substituted icons, eyeballed spacing — reporting each divergence with the exact node and correct value. The single-job split-out from prototyping-assist. De-identified. Use when a prototype must match a Figma source and its tokens (spacing, color, type) or named components need syncing; when generated UI diverges from the design and fidelity must be verified node by node; when exported CSS quietly turned a gradient into a solid border or a glyph into a lookalike; or when someone wants to stop eyeballing spacing and pull the real per-node values — even without naming Figma or MCP.'
metadata:
  phase: Execute
  duration: 0.5-1 day
  title: Sync design tokens and components from Figma via MCP
  status: stable
  kind: module
  single_responsibility: Sync design tokens and components from Figma into the prototype via an MCP harness.
  when_to_load:
  - A prototype must match a Figma source and design tokens need syncing
  - Generated UI diverges from the design and fidelity must be verified
  done_when:
  - Tokens (spacing, color, type) and named components are pulled from the Figma source
  - Fidelity is verified against known traps (gradient strokes flattened, icons substituted)
  - Divergences are reported with the exact node + the correct value, not "looks close"
  applies-to: Figma sync, design tokens, fidelity verification
  subagent:
    dispatch_as: figma-mcp-harness-subagent
    reads: the Figma node + the prototype
    emits: synced tokens/components + a fidelity report
    handoff_to: prototype-qa
---

# Figma MCP Harness

**TL;DR:** Pull tokens and components from the Figma source through MCP and verify fidelity against the
known traps — flattened gradient strokes, substituted icons, eyeballed spacing — reporting each
divergence with the exact node and correct value, so the prototype matches the design, not an
approximation.

## Overview

Pulls tokens and components from a Figma source through MCP and verifies fidelity against the known traps
— flattened gradient strokes, substituted icons, eyeballed spacing. It matters because trusting exported
CSS quietly turns a gradient into a solid border and a named glyph into a lookalike.

## When to use

- A prototype must match a Figma source and tokens need syncing.
- Generated UI diverges from the design and fidelity must be verified.

## When NOT to use

- There is no Figma source — design tokens locally instead.
- You are checking the concept's success path — that is `prototype-qa`.
- You are reviewing code for merge — that is `diff-reviewer`.

## Method (steps)

1. **Pull the tokens (H8).** Spacing, color, type, radius from the Figma node — read the per-node
   values, do not eyeball.
2. **Pull named components.** Map each by its component description, not a lookalike guess.
3. **Check the gradient trap (H9).** *If a stroke looks solid in the exported CSS, inspect the paint
   array* — a gradient stroke often flattens to a solid border.
4. **Check the icon trap.** Map each icon from its component description to the exact named icon; verify
   by path length, not appearance.
5. **Report divergences (H10).** Each with the exact node + the correct value (not "looks close").
6. **Hand off** the synced tokens + fidelity report to `prototype-qa`.
7. **Tag the token evidence (evidence discipline) `[GATE]`.** Each token and divergence value is marked
   `[observed]` (read from the source node / paint array) / `[reported]` / `[assumed]` — at least three
   tags — so a reviewer can tell a value read from the source from one that was guessed.

## Heuristics

- **H8 tool ergonomics `[GATE]`** — tokens are read per-node and typed, not eyeballed.
- **H9 poka-yoke** — fidelity is verified against the known traps by construction.
- **H10 observability** — each divergence cites the exact node + correct value.
- **H5 human-centered** — fidelity serves the user's recognition of the intended design.

## Data structure

The configurable schema — a one-way token/asset sync manifest:

```yaml
sync:
  source_of_truth: <design library>
  direction: one-way            # library -> code; no drift
  assets: [{name: <>, version: <>}]
  on_missing: fail-loud         # never silently skip a missing token
```

## HITL configuration

- **Human role:** the design lead. **Decides:** accepts the fidelity report and any intentional
  divergence. **Agent role:** syncs and **recommends** corrections; the human accepts/waives. **Override
  / default autonomy:** default = sync-and-report (level 1); the human may accept a divergence as
  intentional or require a fix. Brand-critical assets (logos, marks) are human-verified, not auto-synced.

## Worked example

Source (de-identified CPG/beverage operator): the Action Card node. Tokens pulled: row min-height 40px,
gap 16, radius 4, label color from the type token. **Gradient trap caught** — the card's accent stroke
exported as a solid `border-#firstStop`; the Figma paint array shows a 2-stop linear gradient → fixed
with the dual `background-clip` technique. **Icon trap caught** — the alert icon was a generic bell
lookalike; the component description names a specific "alert" glyph → mapped to the exact icon (verified
by SVG path length). Divergences reported with node IDs + correct values. 🟢 Handed to QA.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "I can just eyeball the spacing values" | Guessing px instead of reading per-node tokens drifts from the design; read the Figma values directly. |
| "The exported CSS border is good enough" | Trusting exported CSS flattens a gradient stroke into a solid border; inspect the paint array and apply the gradient. |
| "Any bell icon will do for the alert" | A lookalike icon misrepresents the design; map from the component description and verify by path length. |
| "It looks close enough to the source" | A vague "looks close" report can't be acted on; cite the exact node and the correct value. |

## Red Flags

- Spacing values eyeballed instead of read per-node
- A gradient stroke trusted from exported CSS, not the paint array
- An icon substituted by appearance rather than component description
- Divergences reported as "looks close" with no node ID

## Verification

- [ ] 0 tokens are eyeballed — every value is read per-node from Figma
- [ ] The gradient-stroke trap is checked against the paint array, not the CSS
- [ ] Icons are mapped from component descriptions and verified by SVG path length
- [ ] Each divergence cites the exact node ID and correct value — grep the report
- [ ] Each token/divergence value carries an `[observed]`/`[reported]`/`[assumed]` tag — at least three (grep the report)
- [ ] Every intentional divergence has a named `Design Lead` accept/waive decision, and the final `Next handoff:` names `prototype-qa` even when source access is blocked

## Failure modes

- **Eyeballed spacing.** Guessing px instead of reading per-node tokens drifts from the design — read the
  Figma values.
- **Flattened gradient strokes.** Trusting the exported CSS turns a gradient into a solid border —
  inspect the paint array and apply the gradient.
- **Substituted icons.** A lookalike icon misrepresents the design — map from the component description
  and verify by path length.
- **"Looks close" reports.** Vague fidelity notes can't be acted on — cite the exact node + correct value.

## Eval signals

How you know it worked: (1) tokens are read per-node (0 eyeballed); (2) the gradient-stroke trap is
checked (paint array, not CSS); (3) icons mapped from component descriptions + verified; (4) divergences
cite node + correct value. A sync that trusts exported CSS for gradient strokes **fails** — inspect the
paint array.

## Output format

```markdown
## Figma Sync — <node>
- Tokens: spacing <…> · color <…> · type <…> · radius <…> (per-node)
- Gradient check: <solid exported → gradient applied>
- Icon check: <description → exact icon, path-length verified>
- Divergences: <node id → correct value>
- Accept/waive owner: Design Lead  ·  Next handoff: prototype-qa
```

## Micro-decisions

The small judgment calls that serve the harness schema:

- **Design tokens sync one-way from the source of truth** — no drift between design and code. `[observed]`
- **Each pulled asset is versioned** so a change is auditable. `[reported]`
- **The harness fails loud on a missing token**, not silently. `[assumed: design]`

## Related skills

- ui-creative-technologist — the prototype the tokens feed
- prototype-qa — checks the synced prototype
- diff-reviewer — reviews the synced change before merge
- information-architecture-designer — the structure the components fill
- Framework: ai-powered-workflows — MCP design-to-code; design system as infrastructure
- Library: `optional companion skill: figma-icon-sync` — the Figma→code token/icon sync method
- Reference: `05_Library/fluentui` — the design-system token source

- Governing library: [evidence discipline](../../../00_README/_frameworks/house-principles.md).
