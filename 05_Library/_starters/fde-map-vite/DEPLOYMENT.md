# Production & Air-Gapped Deployment Guide (`fde-map-vite`)

**TL;DR:** Swap from zero-key public OpenFreeMap vector tiles to S3, Azure Blob Storage, Cloudflare R2, or a fully air-gapped intranet `.pmtiles` archive solely via `VITE_MAP_STYLE_URL` and `VITE_PMTILES_URL` environment variables — zero edits to `src/components/` required.

---

## 1. Architectural Boundary (FDE Two-Layer Portability)

| Layer | Path | Responsibility | UI Framework Coupling |
|---|---|---|---|
| **Layer 1 — Map Controller** | [`src/lib/map-engine/`](src/lib/map-engine/) | Wraps `maplibre-gl` v6 + `pmtiles.Protocol`, resolves tile env vars, caps `pixelRatio <= 2`, enforces per-container singleton teardown, enables `cooperativeGestures` in embedded mode, and re-hydrates clustered GeoJSON points + polygons across style switches | **None** (100% pure TypeScript; portable to Angular, Vue, Svelte, or Vanilla JS) |
| **Layer 2 — Responsive UI Shell** | [`src/components/map/`](src/components/map/) + [`src/components/ui/`](src/components/ui/) | Connects React state to `MapEngine`, provides theme-aware Light / Dark / PMTiles switching, layer visibility controls, `44x44px` (`min-h-11 min-w-11`) touch targets, `100dvh` + `env(safe-area-inset-bottom)`, and mobile `< 768px` `vaul` Bottom Sheet inspection | React 19 + Tailwind CSS v4 + ShadCN / `mapcn` |

---

## 2. Environment Variable Cutover (Zero UI Changes)

`src/lib/map-engine/style-resolver.ts` resolves tile configuration at startup:

| Variable | Default (Rapid Client PoC) | Production / Air-Gapped Cutover |
|---|---|---|
| `VITE_MAP_STYLE_URL` | `https://tiles.openfreemap.org/styles/positron` | Internal style JSON URL **or** `.pmtiles` URL (including `?sv=...` Azure SAS / S3 presigned URLs) |
| `VITE_MAP_DARK_STYLE_URL` | `https://tiles.openfreemap.org/styles/dark` | Internal dark style JSON URL **or** `.pmtiles` URL |
| `VITE_PMTILES_URL` | `/tiles/demo-overview.pmtiles` | Cloud object-storage or intranet `.pmtiles` archive (`https://<bucket>.s3.amazonaws.com/region.pmtiles` or `/tiles/region.pmtiles`) |
| `VITE_PMTILES_SCHEMA` | `protomaps` | `protomaps` (`earth`, `landuse`, `water`, `roads`, `boundaries`) **or** `openmaptiles` (`landuse`, `water`, `transportation`, `boundary`) |
| `VITE_INITIAL_BASEMAP` | `light` (auto-switches to `pmtiles` when offline or when only `VITE_PMTILES_URL` is set) | `pmtiles` for zero-egress air-gapped enclaves, `dark`, or `light` |

### Cutover Option A — Cloud Object Storage (AWS S3, Azure Blob, Cloudflare R2)

Upload a single `.pmtiles` archive to static object storage (no tile server, PostGIS, or compute cluster needed — MapLibre fetches byte ranges via HTTP `Range` requests):

```bash
# .env.production
VITE_MAP_STYLE_URL=https://cdn.client-enterprise.com/tiles/north-america-2026.pmtiles
VITE_MAP_DARK_STYLE_URL=https://cdn.client-enterprise.com/tiles/north-america-2026.pmtiles
VITE_PMTILES_URL=https://cdn.client-enterprise.com/tiles/north-america-2026.pmtiles
```

When `VITE_MAP_STYLE_URL` or `VITE_MAP_DARK_STYLE_URL` ends in `.pmtiles` (or starts with `pmtiles://`), `resolveBasemapStyle()` automatically builds a self-contained MapLibre v8 `StyleSpecification` backed by `pmtiles://<url>` using `url:` (never `tiles: ['.../{z}/{x}/{y}']`), so `minzoom`, `maxzoom`, and overzoom bounds are read directly from the PMTiles v3 header.

### Cutover Option B — Strictly Air-Gapped / Classified Enclave

1. Place your regional or global `.pmtiles` archive inside `public/tiles/` (or mount it on the same NGINX / Envoy / IIS static origin at `/tiles/enclave.pmtiles`).
2. Set `.env.production`:
   ```bash
   VITE_MAP_STYLE_URL=/tiles/enclave.pmtiles
   VITE_MAP_DARK_STYLE_URL=/tiles/enclave.pmtiles
   VITE_PMTILES_URL=/tiles/enclave.pmtiles
   ```
3. Build the static bundle (`npm run build`). Both `src/lib/map-engine/MapEngine.ts` and `src/components/ui/map.tsx` resolve `maplibre-gl-worker.mjs` from the local Vite bundle (`new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url)`), making **zero** runtime requests to `unpkg.com` or public tile hosts.
4. MapLibre GL JS v6 renders overlay labels with local client fonts when external `glyphs` PBF servers are omitted. If your basemap style requires custom multi-script PBF font stacks or icon sprites offline, host static PBFs under `/fonts/{fontstack}/{range}.pbf` and sprites under `/sprites/basemap` on the same static server and reference them in `buildPmtilesStyle()`.

---

## 3. Generating & Verifying Client `.pmtiles` Archives

1. **Protomaps regional extract (`VITE_PMTILES_SCHEMA=protomaps`, default — matches `demo-overview.pmtiles`):**
   ```bash
   pmtiles extract https://build.protomaps.com/20260101.pmtiles enclave.pmtiles --bbox=-130,22,-60,52 --maxzoom=14
   ```
2. **From OpenStreetMap extracts via Planetiler (`VITE_PMTILES_SCHEMA=openmaptiles`):**
   ```bash
   java -Xmx8g -jar planetiler.jar --download --area=us-northeast --output=enclave.pmtiles
   # Set VITE_PMTILES_SCHEMA=openmaptiles so buildPmtilesStyle() binds transportation + boundary
   ```
3. **From client GeoJSON / FlatGeobuf / CSV (tippecanoe v2.17+):**
   ```bash
   tippecanoe -zg -o enclave.pmtiles --drop-densest-as-needed assets.geojson
   ```
4. **Verify header integrity and inspect `vector_layers` before upload (`go-pmtiles` CLI):**
   ```bash
   pmtiles verify enclave.pmtiles
   pmtiles show enclave.pmtiles --metadata
   ```
   Confirm the layer names in `vector_layers[].id` match the `"source-layer"` IDs in `src/lib/map-engine/style-resolver.ts` (`protomaps`: `earth`, `landuse`, `water`, `roads`, `boundaries`; `openmaptiles`: `landuse`, `water`, `transportation`, `boundary`), or supply a custom `style.json` via `VITE_MAP_STYLE_URL`.

---

## 4. Required Storage CORS, Range & CSP Headers

### Object Storage / Reverse Proxy (`S3` / `Azure Blob` / `CloudFront` / `NGINX`)

PMTiles relies on HTTP `206 Partial Content` byte-range requests. Ensure the static host:

1. Advertises and honors byte ranges: `Accept-Ranges: bytes`.
2. Disables whole-file `Content-Encoding: gzip` on `.pmtiles` objects (tiles inside the archive are already compressed; transparent proxy gzipping breaks byte-offset range math).
3. Exposes CORS headers when tiles live on a separate origin from the web app:
   ```json
   [
     {
       "AllowedOrigins": ["https://maps.client-enterprise.com"],
       "AllowedMethods": ["GET", "HEAD"],
       "AllowedHeaders": ["Range", "If-None-Match"],
       "ExposeHeaders": ["Content-Length", "Content-Range", "ETag", "Accept-Ranges"],
       "MaxAgeSeconds": 86400
     }
   ]
   ```
4. Sets immutable caching on versioned archives: `Cache-Control: public, max-age=31536000, immutable`.

### Enterprise Content Security Policy (CSP)

Because the MapLibre WebGL worker is bundled locally rather than loaded from a third-party CDN:

```http
Content-Security-Policy:
  default-src 'self';
  script-src 'self';
  worker-src 'self' blob:;
  child-src 'self' blob:;
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: blob:;
  connect-src 'self' https://cdn.client-enterprise.com;
```

---

## 5. Porting Layer 1 (`MapEngine`) to Angular, Vue, or Vanilla JS

Copy [`src/lib/map-engine/`](src/lib/map-engine/) into any TypeScript project with `maplibre-gl` and `pmtiles` installed:

```ts
import { MapEngine } from "./map-engine";

const engine = new MapEngine({
  container: document.getElementById("map-root")!,
  layoutMode: "embedded", // Automatically enables cooperativeGestures
  initialBasemap: "pmtiles",
  workerUrl: "/assets/maplibre-gl-worker.mjs", // Optional explicit worker asset path for Angular esbuild / Webpack
  env: {
    pmtilesUrl: "https://cdn.client-enterprise.com/tiles/region.pmtiles",
    pmtilesSchema: "protomaps",
  },
});

const unsubscribe = engine.onFeatureClick((feature) => {
  console.log("Selected feature:", feature);
});

// Clean WebGL & PMTiles protocol teardown on component destroy:
// unsubscribe();
// engine.destroy();
```
