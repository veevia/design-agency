---
name: mapcn-shadcn-ui
title: Build responsive desktop and mobile MapLibre UI controls with owned primitives
description: "Compose accessible desktop floating inspectors, layer switches, basemap selectors, and mobile vaul bottom-sheet drawers around a MapLibre canvas using owned Radix/Tailwind UI primitives in src/components/ui/. Use when building or refining UI controls, drawers, legends, or inspectors over a MapLibre map."
status: stable
contract-exempt: "UI-composition recipe skill — guides owned Radix/vaul map control patterns"
when_to_load:
  - Building floating cards, layer toggles, legends, or feature inspectors on top of a MapLibre canvas
  - Adapting desktop map sidebars into mobile-friendly vaul bottom-sheet drawers with 44px touch targets
applies-to: map UI overlays, feature inspectors, mobile map drawers, accessible map controls
done_when:
  - Desktop uses non-blocking floating panels while mobile (<768px) switches to a vaul Drawer with safe-area padding
  - Interactive map controls meet 44x44px touch targets, visible focus rings, and Escape unwind
  - Icons import from @fluentui/react-icons (never ad-hoc icon packs)
---

# Mapcn & Responsive Map UI Controls

**TL;DR:** Own the UI shell in `src/components/ui/` and `src/components/map/` — use compact floating cards on desktop, a `vaul` bottom sheet on mobile (`100dvh` + safe-area insets), and keyboard-accessible controls throughout.

## When to use

- Adding feature inspection, layer visibility toggles, filter chips, or basemap switching to a `fde-map-vite` build.
- Pair with the mounted `mapcn` plug-in (`03_Agents-and-Skills/Skills/mapcn-kit/`).

## Steps

1. **Keep map state event-driven**: subscribe UI panels to `MapEngine` selection/status callbacks rather than coupling React state into WebGL render loops.
2. **Split desktop vs. mobile chrome**: use `useIsMobile()` (`< 768px`) to render `FeatureInspector` inside a side `Card` on desktop and a `vaul` `Drawer` on mobile.
3. **Enforce accessibility**: pair canvas clicks with a keyboard-operable feature list or search selector, `44px` minimum hit targets, and `Escape` dismissal.

## Watch-outs

- **`100vh` on mobile browsers** clips bottom map controls behind dynamic address bars; use `100dvh`.

## See also

- `fde-map-architect` · `maplibre-cartography-layers` · `ui-design-laws`
