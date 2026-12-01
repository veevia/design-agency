import type { StyleSpecification } from "maplibre-gl";
import type {
  BasemapMode,
  MapThemePalette,
  PmtilesVectorSchema,
  ResolvedStyleDescriptor,
  TileSourceEnvConfig,
} from "./types";

export const DEFAULT_OPENFREEMAP_LIGHT_STYLE =
  "https://tiles.openfreemap.org/styles/positron";

export const DEFAULT_OPENFREEMAP_DARK_STYLE =
  "https://tiles.openfreemap.org/styles/dark";

export const DEFAULT_LOCAL_PMTILES_PATH = "/tiles/demo-overview.pmtiles";

export const MASTER_PRESENT_LIGHT_PALETTE: MapThemePalette = {
  brandAccent: "#0761d1",
  statusHealthy: "#17783a",
  statusDegraded: "#ab570a",
  statusCritical: "#c50000",
  ink: "#171717",
  surface: "#ffffff",
};

export const MASTER_PRESENT_DARK_PALETTE: MapThemePalette = {
  brandAccent: "#52a8ff",
  statusHealthy: "#7dd39b",
  statusDegraded: "#f2c14e",
  statusCritical: "#ff8a7a",
  ink: "#ededed",
  surface: "#111111",
};

interface PortableImportMeta {
  readonly env?: Record<string, string | undefined>;
}

function parseBasemapMode(raw?: string): BasemapMode | undefined {
  const normalized = raw?.trim().toLowerCase();
  if (normalized === "light" || normalized === "dark" || normalized === "pmtiles") {
    return normalized;
  }
  return undefined;
}

/**
 * Resolves the active hub's CSS design tokens (`--color-brand-accent`,
 * `--color-status-*`, `--color-ink`, `--color-surface`) directly from the
 * mounted container element so copying `fde-map-vite` into Client System or any custom
 * `DESIGN.md` hub themes WebGL layers automatically without editing Layer 1.
 */
export function resolveContainerThemePalette(
  container: HTMLElement | null | undefined,
  appearance: "light" | "dark",
  overrides?: Partial<MapThemePalette>,
): MapThemePalette {
  const fallback =
    appearance === "dark"
      ? MASTER_PRESENT_DARK_PALETTE
      : MASTER_PRESENT_LIGHT_PALETTE;

  const readVar = (cssVar: string, defaultHex: string): string => {
    if (
      !container ||
      typeof window === "undefined" ||
      typeof window.getComputedStyle !== "function"
    ) {
      return defaultHex;
    }
    const raw = window.getComputedStyle(container).getPropertyValue(cssVar).trim();
    return raw || defaultHex;
  };

  return {
    brandAccent:
      overrides?.brandAccent ?? readVar("--color-brand-accent", fallback.brandAccent),
    statusHealthy:
      overrides?.statusHealthy ??
      readVar("--color-status-success", fallback.statusHealthy),
    statusDegraded:
      overrides?.statusDegraded ??
      readVar("--color-status-warning", fallback.statusDegraded),
    statusCritical:
      overrides?.statusCritical ??
      readVar("--color-status-error", fallback.statusCritical),
    ink: overrides?.ink ?? readVar("--color-ink", fallback.ink),
    surface: overrides?.surface ?? readVar("--color-surface", fallback.surface),
  };
}

/**
 * Checks whether a tile or style URL points at a `.pmtiles` archive, stripping
 * `?query` and `#hash` suffixes first so S3 presigned and Azure SAS URLs
 * (`https://account.blob.core.windows.net/tiles/world.pmtiles?sv=...`) match cleanly.
 */
export function isPmtilesArchiveUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (trimmed.toLowerCase().startsWith("pmtiles://")) {
    return true;
  }
  const withoutQueryOrHash = trimmed.split(/[?#]/, 1)[0] ?? "";
  return withoutQueryOrHash.toLowerCase().endsWith(".pmtiles");
}

function isExternalNetworkStyle(rawUrl: string): boolean {
  const trimmed = rawUrl.trim().toLowerCase();
  if (!trimmed || trimmed.startsWith("/") || trimmed.startsWith("pmtiles:///")) {
    return false;
  }
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    if (typeof window !== "undefined" && window.location?.origin) {
      return !trimmed.startsWith(window.location.origin.toLowerCase());
    }
    return true;
  }
  return false;
}

/**
 * Reads Vite environment variables safely when running inside Vite, while
 * remaining 100% portable to non-Vite runtimes (Angular, Vue, Node, Vanilla TS)
 * that do not load `vite/client` ambient `ImportMeta.env` types.
 */
export function readEnvTileConfig(
  overrides?: TileSourceEnvConfig,
  isOnlineOverride?: boolean,
): Required<TileSourceEnvConfig> {
  const rawMeta =
    typeof import.meta !== "undefined"
      ? (import.meta as unknown as PortableImportMeta)
      : undefined;
  const metaEnv: Record<string, string | undefined> =
    rawMeta && typeof rawMeta.env === "object" && rawMeta.env !== null
      ? rawMeta.env
      : {};

  const explicitMapStyle =
    overrides?.mapStyleUrl?.trim() || metaEnv.VITE_MAP_STYLE_URL?.trim();
  const explicitDarkStyle =
    overrides?.mapDarkStyleUrl?.trim() || metaEnv.VITE_MAP_DARK_STYLE_URL?.trim();
  const explicitPmtiles =
    overrides?.pmtilesUrl?.trim() || metaEnv.VITE_PMTILES_URL?.trim();

  const mapStyleUrl = explicitMapStyle || DEFAULT_OPENFREEMAP_LIGHT_STYLE;
  const mapDarkStyleUrl = explicitDarkStyle || DEFAULT_OPENFREEMAP_DARK_STYLE;
  const pmtilesUrl = explicitPmtiles || DEFAULT_LOCAL_PMTILES_PATH;

  const rawSchema =
    overrides?.pmtilesSchema ??
    (metaEnv.VITE_PMTILES_SCHEMA?.trim().toLowerCase() === "openmaptiles"
      ? "openmaptiles"
      : "protomaps");

  const navigatorOnline =
    typeof isOnlineOverride === "boolean"
      ? isOnlineOverride
      : typeof navigator !== "undefined" && typeof navigator.onLine === "boolean"
        ? navigator.onLine
        : true;

  const explicitMode =
    overrides?.initialBasemap ?? parseBasemapMode(metaEnv.VITE_INITIAL_BASEMAP);

  let initialBasemap: BasemapMode = explicitMode ?? "light";
  if (!explicitMode && explicitPmtiles && !explicitMapStyle) {
    // Air-gapped / sovereign enclave shorthand: if VITE_PMTILES_URL was set
    // without VITE_MAP_STYLE_URL, boot straight into PMTiles with zero public egress.
    initialBasemap = "pmtiles";
  }
  if (!navigatorOnline && initialBasemap !== "pmtiles") {
    const candidateUrl =
      initialBasemap === "dark" ? mapDarkStyleUrl : mapStyleUrl;
    if (isExternalNetworkStyle(candidateUrl)) {
      initialBasemap = "pmtiles";
    }
  }

  return {
    mapStyleUrl,
    mapDarkStyleUrl,
    pmtilesUrl,
    pmtilesSchema: rawSchema,
    initialBasemap,
  };
}

/**
 * Normalizes any HTTP(S) or root-relative `.pmtiles` path into a `pmtiles://`
 * protocol URL so MapLibre reads `minzoom`/`maxzoom` and `bounds` directly
 * from the PMTiles v3 archive header (`url:`, never `tiles:`).
 */
export function toPmtilesProtocolUrl(rawUrl: string, origin?: string): string {
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith("pmtiles://")) {
    return trimmed;
  }
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return `pmtiles://${trimmed}`;
  }
  const resolvedOrigin =
    origin ??
    (typeof window !== "undefined" && window.location?.origin
      ? window.location.origin
      : "http://localhost:5173");
  const normalizedPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `pmtiles://${resolvedOrigin}${normalizedPath}`;
}

/**
 * Builds an air-gap-safe MapLibre StyleSpecification backed by a `.pmtiles`
 * vector archive. Uses Master Present 1.2.0 surface/line/ink values and omits
 * external `glyphs`/`sprite` servers so MapLibre GL JS >= 5.11 renders labels
 * with local system fonts when offline.
 */
export function buildPmtilesStyle(
  pmtilesUrl: string,
  appearance: "light" | "dark",
  origin?: string,
  schema: PmtilesVectorSchema = "protomaps",
): StyleSpecification {
  const protocolUrl = toPmtilesProtocolUrl(pmtilesUrl, origin);
  const isDark = appearance === "dark";
  const isOpenMapTiles = schema === "openmaptiles";

  const waterFill = isDark ? "#0d1b2a" : "#dbeafe";
  const landFill = isDark ? "#111111" : "#f5f5f5";
  const landCoverFill = isDark ? "#16241c" : "#e7f4ec";
  const boundaryLine = isDark ? "#3d3d3d" : "#d4d4d4";
  const roadLine = isDark ? "#2e2e2e" : "#ffffff";

  const layers: StyleSpecification["layers"] = [
    {
      id: "pmtiles-background",
      type: "background",
      paint: {
        "background-color": isOpenMapTiles ? landFill : waterFill,
      },
    },
  ];

  if (!isOpenMapTiles) {
    layers.push({
      id: "pmtiles-earth",
      type: "fill",
      source: "pmtiles-basemap",
      "source-layer": "earth",
      paint: {
        "fill-color": landFill,
      },
    });
  }

  layers.push(
    {
      id: "pmtiles-landuse",
      type: "fill",
      source: "pmtiles-basemap",
      "source-layer": "landuse",
      paint: {
        "fill-color": landCoverFill,
        "fill-opacity": 0.55,
      },
    },
    {
      id: "pmtiles-water",
      type: "fill",
      source: "pmtiles-basemap",
      "source-layer": "water",
      paint: {
        "fill-color": waterFill,
      },
    },
    {
      id: "pmtiles-roads",
      type: "line",
      source: "pmtiles-basemap",
      "source-layer": isOpenMapTiles ? "transportation" : "roads",
      paint: {
        "line-color": roadLine,
        "line-width": 1.2,
        "line-opacity": 0.75,
      },
    },
    {
      id: "pmtiles-boundaries",
      type: "line",
      source: "pmtiles-basemap",
      "source-layer": isOpenMapTiles ? "boundary" : "boundaries",
      paint: {
        "line-color": boundaryLine,
        "line-width": 1,
        "line-dasharray": [3, 2],
      },
    },
  );

  return {
    version: 8,
    name: `FDE Self-Hosted PMTiles (${appearance})`,
    sources: {
      "pmtiles-basemap": {
        type: "vector",
        url: protocolUrl,
        attribution:
          "Self-Hosted PMTiles Archive · © OpenStreetMap contributors",
      },
    },
    layers,
  };
}

export function resolveBasemapStyle(
  mode: BasemapMode,
  envConfig: Required<TileSourceEnvConfig>,
  pmtilesAppearance: "light" | "dark" = "light",
  origin?: string,
): ResolvedStyleDescriptor {
  const schema = envConfig.pmtilesSchema;
  if (mode === "pmtiles") {
    return {
      style: buildPmtilesStyle(
        envConfig.pmtilesUrl,
        pmtilesAppearance,
        origin,
        schema,
      ),
      label: `PMTiles (${envConfig.pmtilesUrl})`,
      resolvedTheme: pmtilesAppearance,
      usesPmtilesProtocol: true,
    };
  }

  if (mode === "dark") {
    const usesPmtiles = isPmtilesArchiveUrl(envConfig.mapDarkStyleUrl);
    return {
      style: usesPmtiles
        ? buildPmtilesStyle(envConfig.mapDarkStyleUrl, "dark", origin, schema)
        : envConfig.mapDarkStyleUrl,
      label: usesPmtiles
        ? `PMTiles Dark (${envConfig.mapDarkStyleUrl})`
        : envConfig.mapDarkStyleUrl === DEFAULT_OPENFREEMAP_DARK_STYLE
          ? "OpenFreeMap Dark"
          : envConfig.mapDarkStyleUrl,
      resolvedTheme: "dark",
      usesPmtilesProtocol: usesPmtiles,
    };
  }

  const usesPmtiles = isPmtilesArchiveUrl(envConfig.mapStyleUrl);
  return {
    style: usesPmtiles
      ? buildPmtilesStyle(envConfig.mapStyleUrl, "light", origin, schema)
      : envConfig.mapStyleUrl,
    label: usesPmtiles
      ? `PMTiles (${envConfig.mapStyleUrl})`
      : envConfig.mapStyleUrl === DEFAULT_OPENFREEMAP_LIGHT_STYLE
        ? "OpenFreeMap Positron"
        : envConfig.mapStyleUrl,
    resolvedTheme: "light",
    usesPmtilesProtocol: usesPmtiles,
  };
}
