---
name: maplibre-cartography-layers
title: Style DESIGN.md-aligned MapLibre layers, clusters, and choropleths
description: "Author token-aligned MapLibre GL JS v6 layers — GPU-clustered GeoJSON point layers, service-zone polygon choropleths, route lines, and hit-testable selection halos — resolved from DESIGN.md CSS custom properties. Use when styling vector/GeoJSON layers, configuring point clustering, or mapping semantic status colors onto a MapLibre style."
status: stable
contract-exempt: "cartography-recipe skill — guides MapLibre style-spec expressions and token resolution"
when_to_load:
  - Configuring GeoJSON point clustering, polygon choropleths, or route line layers in MapLibre GL JS v6
  - Resolving DESIGN.md CSS custom properties into concrete hex/rgba values for MapLibre WebGL paint expressions
applies-to: MapLibre style-spec, GeoJSON clustering, choropleths, token-resolved cartography
done_when:
  - CSS custom properties are resolved via getComputedStyle before passing to MapLibre paint expressions
  - Point sources with >50 features enable GPU clustering or zoom-stepped radii with clear count labels
  - Normal/healthy features stay calm so degraded/critical exceptions stand out visually and non-color labels back up status
---

# MapLibre Cartography & Layers

**TL;DR:** Resolve `DESIGN.md` CSS tokens in JavaScript (`style-resolver.ts`) before feeding MapLibre WebGL expressions, reserve high-chroma fills for exceptions, and pair hover/selection halos with crisp hit testing.

## When to use

- Authoring or auditing `MapEngine` layer definitions in `fde-map-vite` or custom geospatial prototypes.
- Pair with the `maplibre-skills` plug-in (`maplibre-cartography`, `maplibre-sprites-icons`).

## Steps

1. **Resolve tokens first**: WebGL paint properties reject raw `var(--token)` strings — read computed theme colors via `getComputedStyle(document.documentElement)` on mount and theme switch.
2. **Order layers deliberately**: background/basemap → service-zone fills → zone outlines → route lines → cluster circles/counts → unclustered points → selected feature halo.
3. **Preserve exception hierarchy**: subtle low-opacity fills (`0.08–0.16`) for healthy zones; stronger stroke + badge label for degraded/critical items (`ui-design-laws`).

## Watch-outs

- **Re-creating sources on every filter click** causes WebGL flicker; call `(map.getSource(id) as GeoJSONSource).setData(...)` or `map.setFilter(...)`.

## See also

- `fde-map-architect` · `maplibre-pmtiles-sources` · `design-system-as-infrastructure`
