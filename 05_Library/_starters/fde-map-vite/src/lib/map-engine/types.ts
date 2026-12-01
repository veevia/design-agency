import type * as GeoJSON from "geojson";
import type { LngLatBoundsLike, StyleSpecification } from "maplibre-gl";

export type BasemapMode = "light" | "dark" | "pmtiles";

export type MapLayoutMode = "fullscreen" | "embedded";

export type LayerGroupId = "zones" | "clusters" | "labels";

export type OperationalStatus = "healthy" | "degraded" | "critical";

export interface SiteProperties {
  id: string;
  code: string;
  name: string;
  city: string;
  region: string;
  status: OperationalStatus;
  throughputGbps: number;
  latencyMs: number;
  utilizationPct: number;
  activeAlerts: number;
  tier: "Core Hub" | "Regional Edge" | "Air-Gapped Relay";
  updatedAt: string;
}

export interface ZoneProperties {
  id: string;
  name: string;
  regionCode: string;
  slaTargetPct: number;
  coverageSites: number;
  status: OperationalStatus;
  leadTeam: string;
  primaryTransport: string;
}

export type LayerVisibilityState = Record<LayerGroupId, boolean>;

export type PmtilesVectorSchema = "protomaps" | "openmaptiles";

export interface MapThemePalette {
  brandAccent: string;
  statusHealthy: string;
  statusDegraded: string;
  statusCritical: string;
  ink: string;
  surface: string;
}

export interface TileSourceEnvConfig {
  /** Primary vector style URL (defaults to OpenFreeMap Positron). */
  mapStyleUrl?: string;
  /** Optional dark vector style URL (defaults to OpenFreeMap Dark). */
  mapDarkStyleUrl?: string;
  /** Optional self-hosted / S3 / Azure / air-gapped .pmtiles archive URL. */
  pmtilesUrl?: string;
  /** Vector tile schema inside the .pmtiles archive (`protomaps` default or `openmaptiles` for Planetiler). */
  pmtilesSchema?: PmtilesVectorSchema;
  /** Optional startup basemap (`light` | `dark` | `pmtiles`); auto-selects `pmtiles` when offline or when only `VITE_PMTILES_URL` is configured. */
  initialBasemap?: BasemapMode;
}

export interface FlyToTarget {
  center: [number, number];
  zoom?: number;
  bearing?: number;
  pitch?: number;
  durationMs?: number;
}

export interface InspectedFeature {
  featureType: "site" | "zone";
  id: string;
  title: string;
  subtitle: string;
  status: OperationalStatus;
  coordinates: [number, number];
  metrics: ReadonlyArray<{
    label: string;
    value: string;
  }>;
  rawProperties: Record<string, string | number | boolean | null>;
}

export type FeatureClickHandler = (feature: InspectedFeature | null) => void;

export type EngineStateListener = (snapshot: MapEngineSnapshot) => void;

export interface MapEngineSnapshot {
  isLoaded: boolean;
  basemapMode: BasemapMode;
  resolvedTheme: "light" | "dark";
  layoutMode: MapLayoutMode;
  cooperativeGestures: boolean;
  pixelRatio: number;
  center: [number, number];
  zoom: number;
  bearing: number;
  pitch: number;
  layerVisibility: LayerVisibilityState;
  featureCounts: {
    sites: number;
    zones: number;
  };
  activeTileSourceLabel: string;
  errorMessage: string | null;
}

export interface MapEngineOptions {
  container: HTMLElement;
  initialCenter?: [number, number];
  initialZoom?: number;
  initialBasemap?: BasemapMode;
  pmtilesAppearance?: "light" | "dark";
  layoutMode?: MapLayoutMode;
  env?: TileSourceEnvConfig;
  palette?: Partial<MapThemePalette>;
  workerUrl?: string;
  initialSites?: GeoJSON.FeatureCollection<GeoJSON.Point, SiteProperties>;
  initialZones?: GeoJSON.FeatureCollection<
    GeoJSON.Polygon | GeoJSON.MultiPolygon,
    ZoneProperties
  >;
}

export interface ResolvedStyleDescriptor {
  style: string | StyleSpecification;
  label: string;
  resolvedTheme: "light" | "dark";
  usesPmtilesProtocol: boolean;
}

export type BoundsTarget = LngLatBoundsLike;
