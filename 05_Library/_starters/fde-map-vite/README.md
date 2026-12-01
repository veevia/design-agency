# `fde-map-vite` — Enterprise MapLibre + PMTiles Starter

**TL;DR:** Copy-to-clone React 19 + TypeScript + Vite + Tailwind CSS v4 + ShadCN/`mapcn` geospatial starter separating a framework-agnostic `MapEngine` (`maplibre-gl` + `pmtiles` only) from a mobile-first responsive UI shell.

## Quick start

```bash
cp -R 05_Library/_starters/fde-map-vite 01_Project-Hubs/<slug>/03_build/<map-app>
cd 01_Project-Hubs/<slug>/03_build/<map-app>
rm -rf node_modules dist
npm install
npm run dev
```

## Verification gates

```bash
npm run typecheck
npm test
npm run build
node ../../tools/audit-ui-libraries.mjs --project .
```

See [`DEPLOYMENT.md`](DEPLOYMENT.md) for zero-code cutover from OpenFreeMap to S3, Azure Blob Storage, Cloudflare R2, or air-gapped `.pmtiles` archives, and [`AGENTS.md`](AGENTS.md) for workspace design-system and MapLibre skill rules.
