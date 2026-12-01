---
name: ui-design-laws
title: Enforce scoped product UI, viewport, status-hue, and fallback laws
description: "Apply and verify scoped FDE product UI laws — laptop viewport bounds (1366x768 and 1440x900 with zero horizontal overflow), neutral normal-status surfaces so color is reserved for real exceptions, Escape overlay unwind, reduced motion, unhappy-path states, and WebGL text fallbacks. Use before presenting or reviewing a product UI, operational dashboard, map, or spatial prototype."
status: stable
narrative: 00_README/_frameworks/ai-powered-workflows.md
contract-exempt: "manifest-verifier skill — runs scripts/check_ui_laws.py on structured browser evidence manifests rather than static markdown lints"
when_to_load:
  - Designing, building, or reviewing a product UI, operational dashboard, or spatial prototype
  - Auditing whether alert colors are overused on normal/healthy operational rows
  - Preparing a browser QA evidence manifest before a Design or Build review
applies-to: product UIs, operational dashboards, FDE prototypes, spatial/WebGL views
done_when:
  - Governing DESIGN.md was resolved first via resolve_design_authority.py
  - Laptop viewports (1366x768 and 1440x900) and mobile reflow (320px) have 0px horizontal overflow
  - Normal/healthy rows stay neutral when exception-only color discipline applies, so anomalies stand out immediately
  - Overlays unwind on Escape, reduced motion is respected, and WebGL surfaces include a non-WebGL fallback
---

# UI Design Laws

**TL;DR:** Keep product interfaces calm, scannable, and honest — zero horizontal overflow on real laptop viewports, color reserved for exceptions rather than healthy noise, Escape unwind on every overlay, and an accessible fallback for every WebGL canvas.

## When to use

- Before handing off or critiquing any product screen, table, monitor, map, or 3D view.
- Inside `qa-engineer` and `critic` reviews (`scripts/check_ui_laws.py`).

## The six scoped laws

1. **Resolve visual authority first:** run `resolve_design_authority.py` so project `DESIGN.md` tokens govern; never invent ad-hoc palettes.
2. **Real laptop viewport fit:** test at `1366×768` and `1440×900` (plus `320px` mobile reflow) with `0px` horizontal overflow.
3. **Reserve color for exceptions:** on operational tables and monitors, healthy/normal rows use neutral text/ink; saturated red/amber/emerald hues appear only when an item needs attention.
4. **Complete unhappy paths:** implement `empty`, `loading`, `error`, and `no-results` states with concrete recovery actions (`content-writing`).
5. **Keyboard & Escape unwind:** every drawer, dialog, or selection inspector opens keyboard-focusably and unwinds one level per `Escape` key press.
6. **Reduced motion & WebGL fallback:** honor `prefers-reduced-motion: reduce`, and keep an accessible HTML list/summary working when WebGL is unavailable.

## Verification

```sh
python3 03_Agents-and-Skills/Skills/ui-design-laws/scripts/check_ui_laws.py <evidence-manifest.json>
```

## Watch-outs

- **Traffic-light confetti:** painting 40 "Healthy" badges bright green drowns the 1 row that actually failed.
- **Screenshot-only claims:** Python scripts never "eyeball" PNGs; record measured DOM/Playwright facts in the manifest AND inspect the rendered image.

## See also

- Verifier: [`scripts/check_ui_laws.py`](scripts/check_ui_laws.py)
- `design-system-as-infrastructure` · `content-writing` · `fde-map-architect`
