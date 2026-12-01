---
title: Local map starter
description: A Vite and MapLibre prototype for working with synthetic GeoJSON without a tile service or location permissions.
---

# Local map starter

**TL;DR:** Render two invented points from bundled GeoJSON without a basemap, API key, location permission or network tile request.

Use Node 22.12+ in a copy of this folder. Run `npm ci`, then `npm run dev`. For a production check,
run `npm run build` and `npm run preview`. Open the loopback address printed by Vite.

The [fixture](src/points.json) contains two points placed symmetrically around the origin by construction.
They are not observations or anonymized locations. The map and the accessible text list use the same
fixture. An empty collection shows an empty state; if WebGL is unavailable, the list still works.

Change the [theme](src/style.css) before adopting a brand. Live layers, geocoding, user tracking and
tenant connectors are out of scope. Use an approved provider only in a private workspace.
