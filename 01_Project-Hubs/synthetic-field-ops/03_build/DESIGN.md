---
version: 1.0.0
name: Relay Field Ops Synthetic Design Authority
description: "White-label industrial operations reference DESIGN.md demonstrating hub-level visual authority overrides and exception-only status hues."
colors:
  primary: "#14212B"
  primary-hover: "#243847"
  on-primary: "#FFFFFF"
  accent: "#0B5CAB"
  accent-soft: "#E8F2FC"
  canvas: "#F6F8F9"
  surface: "#FFFFFF"
  surface-muted: "#EEF2F5"
  ink: "#14212B"
  ink-secondary: "#4A5A67"
  line: "#D5DEE5"
  focus-ring: "#0B5CAB"
  success: "#166E3D"
  warning: "#A35200"
  error: "#B81D13"
---

# Relay Field Ops — Synthetic Visual Authority (`DESIGN.md`)

**TL;DR:** Calm slate-and-paper industrial surface that reserves saturated amber and red strictly for unconfirmed or conflicting dispatch rows.

## Core rules

1. **Exception-only status color:** Confirmed and routine tickets use neutral `--color-ink` and `--color-surface`; `--color-warning` (`#A35200`) and `--color-error` (`#B81D13`) appear only on stale-sync or parts-conflict exceptions.
2. **Tabular numerals:** Queue counts, SLA timers, and inventory quantities use `font-variant-numeric: tabular-nums`.
3. **Offline-safe typography:** System UI sans (`system-ui, -apple-system, sans-serif`) and monospace (`ui-monospace, monospace`) with WCAG 2.2 AA contrast ≥ 4.5:1.

## Diagrams

- Primary nodes: `#FFFFFF` fill, `#14212B` ink, `#D5DEE5` 1px stroke.
- Exception / bottleneck callouts: `#FFF4E5` fill, `#A35200` 1.5px stroke.
- Connectors: orthogonal 1.5px `#4A5A67` strokes with ≥ 8px label clearance.
