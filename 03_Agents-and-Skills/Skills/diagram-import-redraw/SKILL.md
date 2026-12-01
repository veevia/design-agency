---
name: diagram-import-redraw
title: Extract legacy diagram topology and redraw as semantic DESIGN.md HTML/SVG
description: "Extract normalized nodes, edges, swimlanes, and annotations from Mermaid (.mmd), draw.io (.drawio/.xml), PlantUML (.puml), or historical Excalidraw (.excalidraw) files and redraw them as clean, token-aligned HTML/SVG diagrams. Use when modernizing legacy diagrams, converting whiteboard/Mermaid sketches into publication-grade architecture visuals, or migrating retired Excalidraw assets."
status: stable
contract-exempt: "diagram-migration recipe skill — guides topology extraction and redrawing into diagram-design HTML/SVG"
when_to_load:
  - Converting Mermaid, draw.io, PlantUML, or historical Excalidraw files into publication-ready HTML/SVG diagrams
  - Replacing hand-drawn/Excalidraw visuals with DESIGN.md-governed architecture diagrams
applies-to: diagram migration, Mermaid/PlantUML/draw.io redraw, Excalidraw retirement
done_when:
  - Normalized node, group/swimlane, and directed-edge inventory matches the source diagram without dropped connections
  - Output is authored as clean DESIGN.md-aligned HTML/SVG (never new .excalidraw files) and verified with diagram-export-doctor
---

# Diagram Import & Redraw

**TL;DR:** Parse every node, group, and directed edge out of legacy `.mmd`, `.drawio`, `.puml`, or historical `.excalidraw` files first, then redraw from scratch in clean `DESIGN.md` HTML/SVG — never ship raw Excalidraw as a final deliverable.

## When to use

- Turning rough intake diagrams or legacy Mermaid/Excalidraw files into crisp readouts or documentation visuals.

## Steps

1. **Inventory topology lossless-first**: list every node (`id`, label, swimlane/group) and directed edge (`from -> to`, edge label, cardinality) before touching layout.
2. **Choose layout grammar** (`diagram-design` plug-in): left-to-right pipeline, layered architecture stack, swimlane sequence, or hub-and-spoke.
3. **Redraw on `DESIGN.md` tokens** (`resolve_design_authority.py`) and verify geometry via `diagram-export-doctor`.

## Watch-outs

- **Cosmetic re-skinning of broken spaghetti layouts:** preserve the *topology*, re-plan the *grid*.

## See also

- `diagram-export-doctor` · `g6-interactive-graph` · `design-system-as-infrastructure`
