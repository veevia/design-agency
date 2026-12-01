---
name: diagram-export-doctor
title: Verify diagram geometry and accessibility and export SVG/PNG/PDF sidecars
description: "Verify HTML/SVG architecture and process diagrams for text clipping, connector collisions, WCAG contrast, and reduced motion, and emit deterministic .registry.json block sidecars or PNG/SVG/PDF exports. Use when validating or exporting a diagram-design artifact before review or publication."
status: stable
contract-exempt: "diagram-export verifier skill — runs scripts/export_registry.py and browser geometry checks on diagram HTML/SVG files"
when_to_load:
  - Exporting an HTML/SVG diagram to PNG, SVG, PDF, or a .registry.json block sidecar
  - Auditing diagram connector routing, label overlap, contrast, or reduced-motion compliance
applies-to: diagram verification, SVG/PNG/PDF export, traceable block registries
done_when:
  - Zero text-box clipping or connector-over-label collisions in rendered SVG/HTML
  - Contrast meets WCAG 2.2 AA against the resolved DESIGN.md background
  - Traceable decomposition diagrams emit a valid .registry.json sidecar via scripts/export_registry.py
---

# Diagram Export & Doctor

**TL;DR:** Check rendered SVG geometry, label bounds, and `DESIGN.md` contrast in a real browser before exporting static PNG/PDF/SVG assets, and extract traceable `data-block-*` registries deterministically.

## When to use

- After authoring a static diagram with `diagram-design` or redrawing one via `diagram-import-redraw`.

## Steps

1. **Resolve `DESIGN.md`** via `resolve_design_authority.py` so background, ink, border, and accent roles match the governing system.
2. **Inspect rendered bounds** in headless Chromium (`getBBox()` / bounding rects): confirm labels have ≥ 8px clearance from box borders and connectors route around text.
3. **Emit block registry** (when `data-block-id` attributes are present):
   ```sh
   python3 03_Agents-and-Skills/Skills/diagram-export-doctor/scripts/export_registry.py <diagram.html>
   ```

## Watch-outs

- **Unverified hand-typed SVG coordinates** frequently clip multi-word labels on different system fonts; always render and inspect.

## See also

- Sidecar script: [`scripts/export_registry.py`](scripts/export_registry.py)
- `diagram-import-redraw` · `g6-interactive-graph` · `design-system-as-infrastructure`
