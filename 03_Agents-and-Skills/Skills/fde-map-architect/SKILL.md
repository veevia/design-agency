---
name: fde-map-architect
title: Architect modular two-layer MapLibre and PMTiles geospatial applications
description: "Scaffold, review, and harden geospatial web applications using a framework-agnostic MapEngine (maplibre-gl + pmtiles) cleanly separated from a responsive React/Tailwind/vaul UI shell, backed by 05_Library/_starters/fde-map-vite/ and 05_Library/_starters/local-map/. Use when building site/asset locators, service-zone choropleths, route trackers, clustered GeoJSON maps, or air-gapped PMTiles handoffs, or when choosing among MapLibre, @antv/g6, and static SVG diagrams."
status: stable
narrative: 00_README/_frameworks/ai-powered-workflows.md
contract-exempt: "architecture-verifier skill — runs scripts/check_map_architecture.py over geospatial app directories"
when_to_load:
  - Scaffolding or reviewing a geospatial web map, asset locator, territory choropleth, or route view
  - Separating framework-free MapEngine logic from React/Next.js/Vue/Angular UI shells for FDE client handoff
  - Preparing offline or air-gapped .pmtiles delivery with non-WebGL accessible fallbacks
applies-to: geospatial web apps, MapLibre GL JS v6, PMTiles, air-gapped maps, FDE client handoffs
done_when:
  - scripts/check_map_architecture.py check <app-dir> passes with zero React imports or any types inside src/lib/map-engine/
  - MapLibre workers are bundled locally (zero CDN/unpkg fetches) and offline/non-WebGL fallback renders an accessible list
  - Visual authority was resolved via resolve_design_authority.py before styling layers
---

# FDE Map Architect

**TL;DR:** Isolate `maplibre-gl` and `pmtiles` inside a pure TypeScript `src/lib/map-engine/` layer with zero React imports, pair it with a responsive desktop inspector + mobile `vaul` drawer, and keep offline/non-WebGL fallbacks intact.

## When to use

- Starting any geographic map prototype in `<hub>/03_build/<name>/` (copy `05_Library/_starters/fde-map-vite/` for full interactive React/PMTiles apps or `05_Library/_starters/local-map/` for minimal static GeoJSON).
- Choosing modality: geographic coordinates → `MapLibre GL JS`; non-geographic node-link topology → `g6-interactive-graph`; static editorial architecture → `diagram-design`.

## Steps

1. **Check environment & mounts**:
   ```sh
   python3 03_Agents-and-Skills/Skills/fde-map-architect/scripts/check_map_architecture.py doctor
   ```
2. **Copy the starter** (never edit `05_Library/_starters/` in place):
   ```sh
   rsync -a --exclude=node_modules --exclude=dist 05_Library/_starters/fde-map-vite/ 01_Project-Hubs/<hub>/03_build/<name>/
   ```
3. **Keep the two-layer boundary strict**:
   - **Layer 1 (`src/lib/map-engine/`):** pure TypeScript (`MapEngine.ts`, `style-resolver.ts`, `geojson-validator.ts`) — portable to any client framework.
   - **Layer 2 (`src/components/map/` + `ui/`):** React shell, desktop `FeatureInspector`, mobile `vaul` bottom sheet, and keyboard-accessible feature list.
4. **Verify**:
   ```sh
   python3 03_Agents-and-Skills/Skills/fde-map-architect/scripts/check_map_architecture.py check 01_Project-Hubs/<hub>/03_build/<name>
   ```

## Watch-outs

- **Proprietary `mapbox-gl` or remote CDN workers** break white-label licensing and air-gapped deployments.
- **Coordinates without `[lng, lat]` range validation** silently plot features off-planet; validate through `geojson-validator.ts`.

## See also

- Verifier: [`scripts/check_map_architecture.py`](scripts/check_map_architecture.py)
- Companion skills: `maplibre-cartography-layers` · `maplibre-pmtiles-sources` · `mapcn-shadcn-ui`
- Starters: [`05_Library/_starters/README.md`](../../../05_Library/_starters/README.md)
