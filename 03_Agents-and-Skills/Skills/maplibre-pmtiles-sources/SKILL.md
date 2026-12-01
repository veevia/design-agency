---
name: maplibre-pmtiles-sources
title: Wire serverless and air-gapped PMTiles sources into MapLibre GL JS
description: "Configure PMTiles protocol registration, HTTP Range / local static archive delivery, source-layer inspection, and offline basemap fallbacks in MapLibre GL JS v6. Use when serving vector or raster tiles without a tile server, building air-gapped or sovereign FDE map deployments, or swapping public tiles for local .pmtiles archives."
status: stable
contract-exempt: "geospatial-protocol recipe skill — guides pmtiles protocol wiring and offline fallback patterns"
when_to_load:
  - Wiring pmtiles:// URLs and addProtocol('pmtiles', protocol.tile) in MapLibre GL JS v6
  - Building offline, sovereign, or air-gapped FDE maps backed by static object storage or local public/tiles/*.pmtiles
applies-to: PMTiles, offline basemaps, air-gapped FDE deployments, HTTP Range tile hosting
done_when:
  - Protocol is registered idempotently via addProtocol('pmtiles', ...) and cleaned up safely
  - App runs offline against bundled .pmtiles or synthetic vector style with 0 external tile leaks when configured offline
  - DEPLOYMENT.md documents CORS and Accept-Ranges: bytes headers for S3, Azure Blob, Cloudflare R2, or NGINX
---

# MapLibre PMTiles Sources

**TL;DR:** Register `pmtiles` once on `maplibre-gl`, serve `.pmtiles` from local `public/tiles/` or byte-range object storage with zero tile-server infrastructure, and fall back cleanly to an offline vector grid when external networks are blocked.

## When to use

- Air-gapped, intranet, or zero-backend FDE map prototypes (`05_Library/_starters/fde-map-vite/`).
- Pair with the `maplibre-skills` plug-in (`maplibre-pmtiles-patterns`, `maplibre-tile-sources`).

## Steps

1. **Register the protocol** in `MapEngine`: `const protocol = new Protocol(); maplibregl.addProtocol("pmtiles", protocol.tile);`.
2. **Bundle a small overview archive** (`public/tiles/demo-overview.pmtiles`) for offline development and Playwright smoke checks.
3. **Document production Range headers**: static hosts must expose `Accept-Ranges: bytes` and `Content-Length` on CORS responses.

## Watch-outs

- **Hardcoding third-party commercial tile URLs** without an offline switch breaks tests in restricted client networks.

## See also

- `fde-map-architect` · `maplibre-cartography-layers` · `mapcn-shadcn-ui`
