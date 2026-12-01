---
name: g6-interactive-graph
title: Build accessible, StrictMode-safe interactive graphs with AntV G6 v5
description: "Design and implement interactive node-link graphs, knowledge ontologies, lineage explorers, and dependency topologies in React, Next.js, or TypeScript using @antv/g6 v5 with React StrictMode lifecycle guards, resolved DESIGN.md tokens, and WCAG keyboard-accessible node controls. Use when building, debugging, or auditing an interactive in-product graph or network view."
status: stable
narrative: 00_README/_frameworks/ai-powered-workflows.md
contract-exempt: "code-auditor recipe skill — runs scripts/check_g6_usage.py over TypeScript/React graph components"
when_to_load:
  - Building an interactive node-link graph, lineage explorer, or ontology viewer in React or TypeScript
  - Debugging @antv/g6 v5 React StrictMode destroy errors, canvas tabindex traps, or unresolved CSS variables
applies-to: "@antv/g6 v5, interactive network graphs, lineage views, accessible React graphs"
done_when:
  - scripts/check_g6_usage.py <target> passes with 0 errors
  - CSS custom properties are resolved via getComputedStyle before passing to G6 canvas styles
  - Graph cleanup calls graph.destroy(), neutralizes raw canvas tabindex traps, and provides keyboard-accessible node selection
---

# G6 Interactive Graph (`@antv/g6` v5)

**TL;DR:** Resolve `DESIGN.md` tokens via `getComputedStyle`, guard `new Graph(...)` with `requestAnimationFrame` + `disposed` + `graph.destroy()` for React StrictMode, neutralize canvas `tabindex` traps, and audit with `check_g6_usage.py`.

## When to use

- Interactive lineage, dependency, blast-radius, or ontology explorers where users pan, filter, or expand neighborhoods (use `diagram-design` for static diagrams and `fde-map-architect` for geographic coordinates).

## Steps

1. **Resolve tokens in JS**: read `getComputedStyle(container)` so canvas strokes/fills receive concrete color values.
2. **Guard React StrictMode lifecycle**: defer instantiation inside `requestAnimationFrame`, check `if (disposed) return`, and call `graph.destroy()` on unmount.
3. **Keep keyboard accessibility intact**: remove `tabindex` on the raw `<canvas>` after `graph.render()` and expose selectable nodes through `<button data-node-id="...">` controls or a synchronized accessible list.
4. **Audit**:
   ```sh
   python3 03_Agents-and-Skills/Skills/g6-interactive-graph/scripts/check_g6_usage.py <target>
   ```

## Watch-outs

- **Re-running `graph.setData()` + `graph.render()` on selection state changes** resets zoom and re-runs layout; update node states in place instead.

## See also

- Auditor: [`scripts/check_g6_usage.py`](scripts/check_g6_usage.py)
- `diagram-export-doctor` · `fde-map-architect` · `design-system-as-infrastructure`
