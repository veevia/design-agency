---
name: excalidraw-diagramming
title: Bridge Excalidraw sketches into token-aligned HTML/SVG diagrams
status: stable
description: Migrate legacy Excalidraw (.excalidraw) whiteboard topologies or rough node-edge sketches into clean, token-aligned HTML/SVG/PNG architecture and storyboard visuals via diagram-import-redraw and diagram-design. Use when a workflow or video production node binds excalidraw-diagramming, when importing an .excalidraw file, or when converting rough spatial sketches into publication-grade architecture plates.
metadata:
  phase: Execute
  title: Bridge Excalidraw sketches into token-aligned HTML/SVG diagrams
  status: stable
  when_to_load:
  - A workflow node or prompt requests excalidraw-diagramming or hands over an .excalidraw JSON file
  - A rough spatial whiteboard topology must become a publication-grade HTML/SVG/PNG diagram
  done_when:
  - Normalized nodes, groups, and edges are extracted without losing topology or labels
  - The rendered HTML/SVG plate uses DESIGN.md tokens, passes >=4.5:1 contrast, and avoids text clipping
  - A .registry.json sidecar or deterministic PNG/SVG plate is verified before handoff
  subagent:
    dispatch_as: diagram-designer
    reads: .excalidraw JSON or node-edge sketch brief + governing DESIGN.md
    emits: normalized topology JSON + token-aligned HTML/SVG/PNG diagram + .registry.json sidecar
    handoff_to: diagram-export-doctor
---

# Excalidraw Diagramming (White-Label Bridge)

**TL;DR:** Extract `.excalidraw` topology cleanly and render final visuals as token-aligned HTML/SVG plates rather than shipping raw hand-drawn exports.

## When to use

- A Video Production Graph (VPG) or architecture workflow binds `excalidraw-diagramming` for rough visual layout or system plates.
- Stakeholders provide an existing `.excalidraw` JSON file that must be modernized for a readout, PRD, or film cut.
- You need fast spatial blocking before committing to a token-compliant HTML/SVG architecture diagram.

## Steps

1. **Extract normalized topology.** Run [`diagram-import-redraw`](../diagram-import-redraw/SKILL.md) (`extract_diagram.py`) on any `.excalidraw` input to capture nodes, containment groups, and directed edges deterministically.
2. **Resolve governing visual tokens.** Load the hub's `03_build/DESIGN.md` or [`05_Library/design-system/master-present-DESIGN.md`](../../../05_Library/design-system/master-present-DESIGN.md); never keep default Excalidraw Virgil hand-drawn fonts or off-palette pastel fills in customer-facing outputs.
3. **Author the clean HTML/SVG plate.** Render the normalized graph through [`diagram-design`](../../../03_Agents-and-Skills/Skills/diagram-design-kit/skills/diagram-design/SKILL.md) using orthogonal or curved connectors, explicit swimlanes, and typographic hierarchy.
4. **Verify geometry and accessibility.** Run [`diagram-export-doctor`](../diagram-export-doctor/SKILL.md) (`diagram_doctor.py`) to confirm zero text clipping, zero connector-through-label collisions, `prefers-reduced-motion` compliance, and `>= 4.5:1` contrast.
5. **Emit sidecar and plate.** Export the deterministic `.registry.json` block registry alongside the `.html`, `.svg`, or `1920x1080` `.png` film plate.

## Output format

| Artifact | Path pattern | Purpose |
|---|---|---|
| Normalized graph | `<name>.topology.json` | Auditable node/edge extraction from `.excalidraw` |
| Rendered diagram | `<name>.html` / `<name>.svg` / `<name>.png` | Token-compliant visual for web, deck, or VPG film cut |
| Block sidecar | `<name>.registry.json` | Bounding boxes and contrast receipts verified by `diagram-export-doctor` |

## Watch-outs

- **Never ship raw Virgil/hand-drawn Excalidraw exports** as final FDE deliverables or 1080p film plates; treat `.excalidraw` strictly as an intake sketch format.
- **Preserve every edge direction and label** during extraction — verify node/edge counts before and after redraw.
- **Tag unverified topology links** with `[assumed | test: confirm service call direction with platform owner]` instead of guessing arrows.

## See also

- [`diagram-import-redraw`](../diagram-import-redraw/SKILL.md)
- [`diagram-export-doctor`](../diagram-export-doctor/SKILL.md)
- [`house-principles`](../house-principles/SKILL.md)
