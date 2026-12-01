import type * as GeoJSON from "geojson";
import * as maplibregl from "maplibre-gl";
import type {
  GeoJSONSource,
  MapGeoJSONFeature,
  MapLayerMouseEvent,
} from "maplibre-gl";
import * as pmtiles from "pmtiles";
import {
  validateGeoJsonCoordinates,
  type GeoJsonValidationResult,
} from "./geojson-validator";
import {
  SAMPLE_OPERATIONAL_SITES,
  SAMPLE_SERVICE_ZONES,
  SITES_SOURCE_ID,
  ZONES_SOURCE_ID,
} from "./sample-data";
import {
  readEnvTileConfig,
  resolveBasemapStyle,
  resolveContainerThemePalette,
} from "./style-resolver";
import type {
  BasemapMode,
  BoundsTarget,
  EngineStateListener,
  FeatureClickHandler,
  FlyToTarget,
  InspectedFeature,
  LayerGroupId,
  LayerVisibilityState,
  MapEngineOptions,
  MapEngineSnapshot,
  MapLayoutMode,
  MapThemePalette,
  OperationalStatus,
  TileSourceEnvConfig,
} from "./types";

export { SITES_SOURCE_ID, ZONES_SOURCE_ID };

const ZONES_FILL_LAYER_ID = "fde-zones-fill";
const ZONES_OUTLINE_LAYER_ID = "fde-zones-outline";
const CLUSTER_CIRCLE_LAYER_ID = "fde-sites-clusters";
const CLUSTER_COUNT_LAYER_ID = "fde-sites-cluster-count";
const SITE_POINT_LAYER_ID = "fde-sites-unclustered";
const SITE_LABEL_LAYER_ID = "fde-sites-labels";

const DEFAULT_CENTER: [number, number] = [-97.5, 39.2];
const DEFAULT_ZOOM = 3.6;

/**
 * Pure TypeScript, framework-agnostic MapLibre GL + PMTiles controller.
 *
 * Designed for FDE portability across React, Angular, Vue, or Vanilla JS:
 * - Zero React or UI-framework imports.
 * - Reference-counted `pmtiles.Protocol` lifecycle (`addProtocol` / `removeProtocol`).
 * - Deterministic per-container singleton cleanup on re-mount or `destroy()`.
 * - Mobile GPU/battery guardrail: caps `pixelRatio` at `2`.
 * - Embedded guardrail: enables `cooperativeGestures` automatically in `embedded` mode.
 */
export class MapEngine {
  private static readonly instancesByContainer = new WeakMap<
    HTMLElement,
    MapEngine
  >();
  private static activeInstanceCount = 0;
  private static sharedProtocol: pmtiles.Protocol | null = null;

  private readonly container: HTMLElement;
  private readonly envConfig: Required<TileSourceEnvConfig>;
  private readonly paletteOverrides?: Partial<MapThemePalette>;
  private readonly pixelRatio: number;
  private readonly geoJsonStore = new Map<string, GeoJSON.FeatureCollection>();
  private readonly featureClickHandlers = new Set<FeatureClickHandler>();
  private readonly stateListeners = new Set<EngineStateListener>();

  private map: maplibregl.Map | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private detachCanvasListeners: (() => void) | null = null;
  private destroyed = false;
  private isLoaded = false;
  private overlaySyncedForCurrentStyle = false;
  private basemapMode: BasemapMode;
  private pmtilesAppearance: "light" | "dark";
  private resolvedTheme: "light" | "dark";
  private usesPmtilesProtocol: boolean;
  private activeTileSourceLabel: string;
  private layoutMode: MapLayoutMode;
  private errorMessage: string | null = null;
  private hoveredZoneId: string | number | null = null;
  private layerVisibility: LayerVisibilityState = {
    zones: true,
    clusters: true,
    labels: true,
  };

  public static clampPixelRatio(devicePixelRatio?: number): number {
    const raw =
      devicePixelRatio ??
      (typeof window !== "undefined" &&
      typeof window.devicePixelRatio === "number" &&
      window.devicePixelRatio > 0
        ? window.devicePixelRatio
        : 1);
    return Math.min(raw, 2);
  }

  public static getActiveInstanceCount(): number {
    return MapEngine.activeInstanceCount;
  }

  public static isProtocolRegistered(): boolean {
    return MapEngine.sharedProtocol !== null;
  }

  private static retainProtocol(): void {
    if (!MapEngine.sharedProtocol) {
      MapEngine.sharedProtocol = new pmtiles.Protocol();
      maplibregl.addProtocol("pmtiles", MapEngine.sharedProtocol.tile);
    }
  }

  private static releaseProtocolIfIdle(): void {
    if (MapEngine.activeInstanceCount <= 0 && MapEngine.sharedProtocol) {
      maplibregl.removeProtocol("pmtiles");
      MapEngine.sharedProtocol = null;
    }
  }

  private static ensureWorkerConfigured(customWorkerUrl?: string): void {
    if (customWorkerUrl) {
      maplibregl.setWorkerUrl(customWorkerUrl);
      return;
    }
    if (!maplibregl.getWorkerUrl()) {
      try {
        const bundledWorker = new URL(
          "maplibre-gl/dist/maplibre-gl-worker.mjs",
          import.meta.url,
        ).toString();
        maplibregl.setWorkerUrl(bundledWorker);
      } catch {
        // Non-bundler / Node unit-test environments resolve without a browser worker URL.
      }
    }
  }

  public constructor(options: MapEngineOptions) {
    // Singleton per-container guardrail: clean up any prior instance bound to this DOM node.
    const existing = MapEngine.instancesByContainer.get(options.container);
    if (existing && !existing.destroyed) {
      existing.destroy();
    }

    this.container = options.container;
    this.envConfig = readEnvTileConfig(options.env);
    this.paletteOverrides = options.palette;
    this.basemapMode = options.initialBasemap ?? this.envConfig.initialBasemap;
    this.pmtilesAppearance =
      options.pmtilesAppearance ??
      (this.basemapMode === "dark" ? "dark" : "light");
    this.layoutMode = options.layoutMode ?? "fullscreen";
    this.pixelRatio = MapEngine.clampPixelRatio();

    this.validateAndStoreGeoJson(
      ZONES_SOURCE_ID,
      options.initialZones ?? SAMPLE_SERVICE_ZONES,
    );
    this.validateAndStoreGeoJson(
      SITES_SOURCE_ID,
      options.initialSites ?? SAMPLE_OPERATIONAL_SITES,
    );

    const styleDescriptor = resolveBasemapStyle(
      this.basemapMode,
      this.envConfig,
      this.pmtilesAppearance,
    );
    this.resolvedTheme = styleDescriptor.resolvedTheme;
    this.usesPmtilesProtocol = styleDescriptor.usesPmtilesProtocol;
    this.activeTileSourceLabel = styleDescriptor.label;

    MapEngine.ensureWorkerConfigured(options.workerUrl);
    MapEngine.retainProtocol();

    const cooperativeGestures = this.layoutMode === "embedded";

    try {
      const instance = new maplibregl.Map({
        container: this.container,
        style: styleDescriptor.style,
        center: options.initialCenter ?? DEFAULT_CENTER,
        zoom: options.initialZoom ?? DEFAULT_ZOOM,
        pixelRatio: this.pixelRatio,
        cooperativeGestures,
        renderWorldCopies: false,
        attributionControl: { compact: true },
      });

      this.map = instance;
      if (typeof instance.setMissingStyleImageResolver === "function") {
        instance.setMissingStyleImageResolver((id: string) => {
          if (!this.map || this.map.hasImage(id)) return;
          this.map.addImage(id, {
            width: 1,
            height: 1,
            data: new Uint8Array([0, 0, 0, 0]),
          });
        });
      }
      MapEngine.instancesByContainer.set(this.container, this);
      MapEngine.activeInstanceCount += 1;
      this.bindMapEvents(instance);
      this.attachContainerResizeObserver();
      this.attachWebGlContextRecovery(instance);
    } catch (error) {
      MapEngine.releaseProtocolIfIdle();
      this.errorMessage =
        error instanceof Error
          ? error.message
          : "WebGL map initialization failed.";
      throw error;
    }
  }

  public getMap(): maplibregl.Map | null {
    return this.map;
  }

  public getMapLibreModule(): typeof maplibregl {
    return maplibregl;
  }

  public isDestroyed(): boolean {
    return this.destroyed;
  }

  public getSnapshot(): MapEngineSnapshot {
    const centerPoint = this.map?.getCenter();
    const sitesCollection = this.geoJsonStore.get(SITES_SOURCE_ID);
    const zonesCollection = this.geoJsonStore.get(ZONES_SOURCE_ID);

    return {
      isLoaded: this.isLoaded,
      basemapMode: this.basemapMode,
      resolvedTheme: this.resolvedTheme,
      layoutMode: this.layoutMode,
      cooperativeGestures: this.layoutMode === "embedded",
      pixelRatio: this.pixelRatio,
      center: centerPoint
        ? [
            Number(centerPoint.lng.toFixed(4)),
            Number(centerPoint.lat.toFixed(4)),
          ]
        : DEFAULT_CENTER,
      zoom: this.map ? Number(this.map.getZoom().toFixed(2)) : DEFAULT_ZOOM,
      bearing: this.map ? Number(this.map.getBearing().toFixed(1)) : 0,
      pitch: this.map ? Number(this.map.getPitch().toFixed(1)) : 0,
      layerVisibility: { ...this.layerVisibility },
      featureCounts: {
        sites: sitesCollection?.features.length ?? 0,
        zones: zonesCollection?.features.length ?? 0,
      },
      activeTileSourceLabel: this.activeTileSourceLabel,
      errorMessage: this.errorMessage,
    };
  }

  public subscribe(listener: EngineStateListener): () => void {
    this.stateListeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.stateListeners.delete(listener);
    };
  }

  public onFeatureClick(handler: FeatureClickHandler): () => void {
    this.featureClickHandlers.add(handler);
    return () => {
      this.featureClickHandlers.delete(handler);
    };
  }

  /**
   * Updates or registers a GeoJSON FeatureCollection on the map (validating
   * `[longitude, latitude]` bounds first so swapped `[lat, lng]` coordinates
   * are caught immediately) and persists it across basemap switches.
   */
  public setGeoJsonData(
    sourceId: string,
    data: GeoJSON.FeatureCollection,
  ): GeoJsonValidationResult {
    if (this.destroyed) {
      return validateGeoJsonCoordinates(data);
    }
    const validation = this.validateAndStoreGeoJson(sourceId, data);

    if (this.map && this.map.isStyleLoaded()) {
      const existing = this.map.getSource(sourceId) as
        | GeoJSONSource
        | undefined;
      if (existing && typeof existing.setData === "function") {
        existing.setData(validation.sanitized);
      } else {
        this.syncOverlayLayers();
      }
    }
    this.emitState();
    return validation;
  }

  public getResolvedPalette(): MapThemePalette {
    return resolveContainerThemePalette(
      this.container,
      this.resolvedTheme,
      this.paletteOverrides,
    );
  }

  public refreshThemePalette(): void {
    if (this.destroyed || !this.map || !this.map.isStyleLoaded()) return;
    this.syncOverlayLayers();
  }

  public flyTo(target: FlyToTarget): void {
    if (this.destroyed || !this.map) return;
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      this.map.jumpTo({
        center: target.center,
        zoom: target.zoom ?? this.map.getZoom(),
        bearing: target.bearing ?? this.map.getBearing(),
        pitch: target.pitch ?? this.map.getPitch(),
      });
      return;
    }

    this.map.flyTo({
      center: target.center,
      zoom: target.zoom ?? Math.max(this.map.getZoom(), 6),
      bearing: target.bearing ?? 0,
      pitch: target.pitch ?? 0,
      duration: target.durationMs ?? 900,
      essential: true,
    });
  }

  public fitBounds(bounds: BoundsTarget, padding = 48): void {
    if (this.destroyed || !this.map) return;
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.map.fitBounds(bounds, {
      padding,
      duration: prefersReducedMotion ? 0 : 700,
    });
  }

  public setBasemap(
    mode: BasemapMode,
    pmtilesAppearance?: "light" | "dark",
  ): void {
    if (this.destroyed || !this.map) return;
    const nextAppearance = pmtilesAppearance ?? this.pmtilesAppearance;
    if (mode === this.basemapMode && nextAppearance === this.pmtilesAppearance) {
      return;
    }

    this.basemapMode = mode;
    this.pmtilesAppearance = nextAppearance;
    this.errorMessage = null;

    const descriptor = resolveBasemapStyle(
      this.basemapMode,
      this.envConfig,
      this.pmtilesAppearance,
    );
    this.resolvedTheme = descriptor.resolvedTheme;
    this.usesPmtilesProtocol = descriptor.usesPmtilesProtocol;
    this.activeTileSourceLabel = descriptor.label;
    this.isLoaded = false;
    this.overlaySyncedForCurrentStyle = false;
    this.emitState();

    this.map.setStyle(descriptor.style, { diff: false });
  }

  /**
   * Keyboard- and list-accessible site selection helper so Layer 2 UI lists can
   * inspect and focus any GeoJSON operational site without pointer canvas clicks.
   */
  public selectSiteById(siteId: string): InspectedFeature | null {
    if (this.destroyed) return null;
    const sitesCollection =
      this.geoJsonStore.get(SITES_SOURCE_ID) ?? SAMPLE_OPERATIONAL_SITES;
    const match = sitesCollection.features.find((feature) => {
      const props = feature.properties as Record<string, unknown> | null;
      return props?.id === siteId || props?.code === siteId;
    });
    if (!match || match.geometry.type !== "Point") {
      return null;
    }
    const props = this.toPrimitiveRecord(
      match.properties as Record<string, unknown> | undefined,
    );
    const coords: [number, number] = [
      match.geometry.coordinates[0],
      match.geometry.coordinates[1],
    ];
    const code = String(props.code ?? "SITE");
    const name = String(props.name ?? "Operational Node");
    const city = String(props.city ?? "Unknown City");
    const tier = String(props.tier ?? "Edge");
    const throughput = Number(props.throughputGbps ?? 0);
    const latency = Number(props.latencyMs ?? 0);
    const utilization = Number(props.utilizationPct ?? 0);
    const alerts = Number(props.activeAlerts ?? 0);

    const inspected: InspectedFeature = {
      featureType: "site",
      id: String(props.id ?? code),
      title: `${code} · ${name}`,
      subtitle: `${city} · ${tier}`,
      status: this.normalizeStatus(props.status),
      coordinates: coords,
      metrics: [
        { label: "Throughput", value: `${throughput.toFixed(1)} Gbps` },
        { label: "P95 Latency", value: `${latency} ms` },
        { label: "Utilization", value: `${utilization}%` },
        { label: "Active Alerts", value: String(alerts) },
      ],
      rawProperties: props,
    };
    this.emitFeatureClick(inspected);
    return inspected;
  }

  public setLayerVisibility(group: LayerGroupId, visible: boolean): void {
    if (this.destroyed) return;
    this.layerVisibility[group] = visible;
    this.applyLayerVisibility();
    this.emitState();
  }

  public setLayoutMode(mode: MapLayoutMode): void {
    if (this.destroyed || !this.map) return;
    this.layoutMode = mode;
    if (mode === "embedded") {
      this.map.cooperativeGestures.enable();
    } else {
      this.map.cooperativeGestures.disable();
    }
    this.map.resize();
    this.emitState();
  }

  public resize(): void {
    if (!this.destroyed && this.map) {
      this.map.resize();
    }
  }

  public clearError(): void {
    this.errorMessage = null;
    this.emitState();
  }

  public destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.isLoaded = false;
    this.featureClickHandlers.clear();
    this.stateListeners.clear();

    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }

    if (this.detachCanvasListeners) {
      this.detachCanvasListeners();
      this.detachCanvasListeners = null;
    }

    if (MapEngine.instancesByContainer.get(this.container) === this) {
      MapEngine.instancesByContainer.delete(this.container);
    }

    if (this.map) {
      this.map.remove();
      this.map = null;
      MapEngine.activeInstanceCount = Math.max(
        0,
        MapEngine.activeInstanceCount - 1,
      );
    }

    MapEngine.releaseProtocolIfIdle();
  }

  private validateAndStoreGeoJson(
    sourceId: string,
    data: GeoJSON.FeatureCollection,
  ): GeoJsonValidationResult {
    const validation = validateGeoJsonCoordinates(data);
    this.geoJsonStore.set(sourceId, validation.sanitized);
    if (!validation.valid && validation.issues[0]) {
      this.errorMessage = validation.issues[0];
    }
    return validation;
  }

  private attachContainerResizeObserver(): void {
    if (typeof ResizeObserver === "undefined") return;
    this.resizeObserver = new ResizeObserver(() => {
      if (!this.destroyed && this.map) {
        this.map.resize();
      }
    });
    this.resizeObserver.observe(this.container);
  }

  private attachWebGlContextRecovery(instance: maplibregl.Map): void {
    const canvas = instance.getCanvas?.() as unknown as EventTarget | undefined;
    if (!canvas || typeof canvas.addEventListener !== "function") return;

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      if (this.destroyed) return;
      this.isLoaded = false;
      this.errorMessage =
        "Graphics memory reset detected — restoring map view automatically…";
      this.emitState();
    };

    const handleContextRestored = () => {
      if (this.destroyed || !this.map) return;
      this.errorMessage = null;
      this.overlaySyncedForCurrentStyle = false;
      this.map.resize();
      this.syncOverlayLayers();
      this.isLoaded = true;
      if (typeof this.map.triggerRepaint === "function") {
        this.map.triggerRepaint();
      }
      this.emitState();
    };

    canvas.addEventListener("webglcontextlost", handleContextLost);
    canvas.addEventListener("webglcontextrestored", handleContextRestored);
    this.detachCanvasListeners = () => {
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      canvas.removeEventListener("webglcontextrestored", handleContextRestored);
    };
  }

  private bindMapEvents(instance: maplibregl.Map): void {
    instance.on("style.load", () => {
      if (this.destroyed) return;
      this.syncOverlayLayers();
      this.overlaySyncedForCurrentStyle = true;
      this.isLoaded = true;
      this.emitState();
    });

    instance.on("load", () => {
      if (this.destroyed) return;
      if (!this.overlaySyncedForCurrentStyle) {
        this.syncOverlayLayers();
        this.overlaySyncedForCurrentStyle = true;
      }
      this.isLoaded = true;
      this.emitState();
    });
    instance.on("moveend", () => {
      if (!this.destroyed) this.emitState();
    });

    instance.on("error", (event: { error?: { message?: string } }) => {
      if (this.destroyed) return;
      const message = event.error?.message;
      if (message && !message.includes("AbortError")) {
        this.errorMessage = message;
        this.emitState();
      }
    });

    instance.on("click", CLUSTER_CIRCLE_LAYER_ID, (event: MapLayerMouseEvent) => {
      void this.handleClusterClick(event);
    });

    instance.on("click", SITE_POINT_LAYER_ID, (event: MapLayerMouseEvent) => {
      const feature = event.features?.[0];
      if (!feature) return;
      this.emitFeatureClick(this.normalizeSiteFeature(feature, event));
    });

    instance.on("click", ZONES_FILL_LAYER_ID, (event: MapLayerMouseEvent) => {
      if (!this.map) return;
      // Prefer unclustered site or cluster hit when overlapping a polygon zone.
      const interactivePointLayers = [
        CLUSTER_CIRCLE_LAYER_ID,
        SITE_POINT_LAYER_ID,
      ].filter((layerId) => Boolean(this.map?.getLayer(layerId)));
      if (interactivePointLayers.length > 0) {
        const pointHits = this.map.queryRenderedFeatures(event.point, {
          layers: interactivePointLayers,
        });
        if (pointHits.length > 0) return;
      }
      const feature = event.features?.[0];
      if (!feature) return;
      this.emitFeatureClick(this.normalizeZoneFeature(feature, event));
    });

    instance.on("mousemove", ZONES_FILL_LAYER_ID, (event: MapLayerMouseEvent) => {
      if (!this.map || !event.features || event.features.length === 0) return;
      const topZone = event.features[0];
      const nextId = topZone.id ?? null;
      if (this.hoveredZoneId !== null && this.hoveredZoneId !== nextId) {
        this.map.setFeatureState(
          { source: ZONES_SOURCE_ID, id: this.hoveredZoneId },
          { hover: false },
        );
      }
      if (nextId !== null) {
        this.hoveredZoneId = nextId;
        this.map.setFeatureState(
          { source: ZONES_SOURCE_ID, id: nextId },
          { hover: true },
        );
      }
    });

    instance.on("mouseleave", ZONES_FILL_LAYER_ID, () => {
      if (!this.map || this.hoveredZoneId === null) return;
      this.map.setFeatureState(
        { source: ZONES_SOURCE_ID, id: this.hoveredZoneId },
        { hover: false },
      );
      this.hoveredZoneId = null;
    });

    for (const interactiveLayer of [
      CLUSTER_CIRCLE_LAYER_ID,
      SITE_POINT_LAYER_ID,
      ZONES_FILL_LAYER_ID,
    ]) {
      instance.on("mouseenter", interactiveLayer, () => {
        if (this.map) this.map.getCanvas().style.cursor = "pointer";
      });
      instance.on("mouseleave", interactiveLayer, () => {
        if (this.map) this.map.getCanvas().style.cursor = "";
      });
    }
  }

  private async handleClusterClick(event: MapLayerMouseEvent): Promise<void> {
    if (!this.map) return;
    const clusterFeature = event.features?.[0];
    if (!clusterFeature) return;

    const rawClusterId = clusterFeature.properties?.cluster_id;
    const clusterId =
      typeof rawClusterId === "number" ? rawClusterId : Number(rawClusterId);
    if (!Number.isFinite(clusterId)) return;

    const source = this.map.getSource(SITES_SOURCE_ID) as
      | GeoJSONSource
      | undefined;
    if (!source || typeof source.getClusterExpansionZoom !== "function") return;

    try {
      const expansionZoom = await source.getClusterExpansionZoom(clusterId);
      const coords =
        clusterFeature.geometry.type === "Point"
          ? ([
              clusterFeature.geometry.coordinates[0],
              clusterFeature.geometry.coordinates[1],
            ] as [number, number])
          : ([event.lngLat.lng, event.lngLat.lat] as [number, number]);

      this.flyTo({
        center: coords,
        zoom: Math.min(expansionZoom, 15),
        durationMs: 550,
      });
    } catch {
      // Ignore canceled cluster expansion queries during rapid style transitions.
    }
  }

  private syncOverlayLayers(): void {
    if (!this.map || this.destroyed) return;

    const zonesData =
      this.geoJsonStore.get(ZONES_SOURCE_ID) ?? SAMPLE_SERVICE_ZONES;
    const sitesData =
      this.geoJsonStore.get(SITES_SOURCE_ID) ?? SAMPLE_OPERATIONAL_SITES;
    const isDark = this.resolvedTheme === "dark";
    const palette = this.getResolvedPalette();

    const zoneColorExpr: maplibregl.ExpressionSpecification = [
      "match",
      ["get", "status"],
      "critical",
      palette.statusCritical,
      "degraded",
      palette.statusDegraded,
      palette.brandAccent,
    ];

    const siteColorExpr: maplibregl.ExpressionSpecification = [
      "match",
      ["get", "status"],
      "critical",
      palette.statusCritical,
      "degraded",
      palette.statusDegraded,
      palette.statusHealthy,
    ];

    const clusterColorExpr: maplibregl.ExpressionSpecification = [
      "step",
      ["get", "point_count"],
      palette.brandAccent,
      4,
      palette.ink,
    ];

    if (!this.map.getSource(ZONES_SOURCE_ID)) {
      this.map.addSource(ZONES_SOURCE_ID, {
        type: "geojson",
        data: zonesData,
        promoteId: "id",
      });
    } else {
      const source = this.map.getSource(ZONES_SOURCE_ID) as GeoJSONSource;
      source.setData(zonesData);
    }

    if (!this.map.getLayer(ZONES_FILL_LAYER_ID)) {
      this.map.addLayer({
        id: ZONES_FILL_LAYER_ID,
        type: "fill",
        source: ZONES_SOURCE_ID,
        paint: {
          "fill-color": zoneColorExpr,
          "fill-opacity": [
            "case",
            ["boolean", ["feature-state", "hover"], false],
            isDark ? 0.24 : 0.18,
            isDark ? 0.12 : 0.09,
          ],
        },
      });
    } else if (typeof this.map.setPaintProperty === "function") {
      this.map.setPaintProperty(ZONES_FILL_LAYER_ID, "fill-color", zoneColorExpr);
    }

    if (!this.map.getLayer(ZONES_OUTLINE_LAYER_ID)) {
      this.map.addLayer({
        id: ZONES_OUTLINE_LAYER_ID,
        type: "line",
        source: ZONES_SOURCE_ID,
        paint: {
          "line-color": zoneColorExpr,
          "line-width": 1.75,
          "line-dasharray": [3, 2],
        },
      });
    } else if (typeof this.map.setPaintProperty === "function") {
      this.map.setPaintProperty(
        ZONES_OUTLINE_LAYER_ID,
        "line-color",
        zoneColorExpr,
      );
    }

    if (!this.map.getSource(SITES_SOURCE_ID)) {
      this.map.addSource(SITES_SOURCE_ID, {
        type: "geojson",
        data: sitesData,
        cluster: true,
        clusterMaxZoom: 12,
        clusterRadius: 48,
      });
    } else {
      const source = this.map.getSource(SITES_SOURCE_ID) as GeoJSONSource;
      source.setData(sitesData);
    }

    if (!this.map.getLayer(CLUSTER_CIRCLE_LAYER_ID)) {
      this.map.addLayer({
        id: CLUSTER_CIRCLE_LAYER_ID,
        type: "circle",
        source: SITES_SOURCE_ID,
        filter: ["has", "point_count"],
        paint: {
          "circle-color": clusterColorExpr,
          "circle-radius": ["step", ["get", "point_count"], 19, 4, 24, 8, 28],
          "circle-stroke-width": 2.5,
          "circle-stroke-color": palette.surface,
        },
      });
    } else if (typeof this.map.setPaintProperty === "function") {
      this.map.setPaintProperty(
        CLUSTER_CIRCLE_LAYER_ID,
        "circle-color",
        clusterColorExpr,
      );
      this.map.setPaintProperty(
        CLUSTER_CIRCLE_LAYER_ID,
        "circle-stroke-color",
        palette.surface,
      );
    }

    const symbolFontLayout = this.usesPmtilesProtocol
      ? {}
      : { "text-font": ["Noto Sans Regular"] };

    if (!this.map.getLayer(CLUSTER_COUNT_LAYER_ID)) {
      this.map.addLayer({
        id: CLUSTER_COUNT_LAYER_ID,
        type: "symbol",
        source: SITES_SOURCE_ID,
        filter: ["has", "point_count"],
        layout: {
          ...symbolFontLayout,
          "text-field": ["to-string", ["get", "point_count_abbreviated"]],
          "text-size": 12,
        },
        paint: {
          "text-color": [
            "step",
            ["get", "point_count"],
            isDark ? "#0a0a0a" : "#ffffff",
            4,
            isDark ? "#0a0a0a" : "#ffffff",
          ],
        },
      });
    }

    if (!this.map.getLayer(SITE_POINT_LAYER_ID)) {
      this.map.addLayer({
        id: SITE_POINT_LAYER_ID,
        type: "circle",
        source: SITES_SOURCE_ID,
        filter: ["!", ["has", "point_count"]],
        paint: {
          "circle-color": siteColorExpr,
          "circle-radius": 8.5,
          "circle-stroke-width": 2.5,
          "circle-stroke-color": palette.surface,
        },
      });
    } else if (typeof this.map.setPaintProperty === "function") {
      this.map.setPaintProperty(
        SITE_POINT_LAYER_ID,
        "circle-color",
        siteColorExpr,
      );
      this.map.setPaintProperty(
        SITE_POINT_LAYER_ID,
        "circle-stroke-color",
        palette.surface,
      );
    }

    if (!this.map.getLayer(SITE_LABEL_LAYER_ID)) {
      this.map.addLayer({
        id: SITE_LABEL_LAYER_ID,
        type: "symbol",
        source: SITES_SOURCE_ID,
        filter: ["!", ["has", "point_count"]],
        layout: {
          ...symbolFontLayout,
          "text-field": ["get", "code"],
          "text-size": 12,
          "text-offset": [0, 1.35],
          "text-anchor": "top",
        },
        paint: {
          "text-color": palette.ink,
          "text-halo-color": palette.surface,
          "text-halo-width": 1.5,
        },
      });
    } else if (typeof this.map.setPaintProperty === "function") {
      this.map.setPaintProperty(SITE_LABEL_LAYER_ID, "text-color", palette.ink);
      this.map.setPaintProperty(
        SITE_LABEL_LAYER_ID,
        "text-halo-color",
        palette.surface,
      );
    }

    // Store any additional caller-registered custom GeoJSON sources as well.
    for (const [sourceId, collection] of this.geoJsonStore.entries()) {
      if (sourceId === ZONES_SOURCE_ID || sourceId === SITES_SOURCE_ID) {
        continue;
      }
      if (!this.map.getSource(sourceId)) {
        this.map.addSource(sourceId, { type: "geojson", data: collection });
      }
    }

    this.applyLayerVisibility();
  }

  private applyLayerVisibility(): void {
    if (!this.map) return;
    const setVis = (layerId: string, visible: boolean) => {
      if (this.map?.getLayer(layerId)) {
        this.map.setLayoutProperty(
          layerId,
          "visibility",
          visible ? "visible" : "none",
        );
      }
    };

    setVis(ZONES_FILL_LAYER_ID, this.layerVisibility.zones);
    setVis(ZONES_OUTLINE_LAYER_ID, this.layerVisibility.zones);
    setVis(CLUSTER_CIRCLE_LAYER_ID, this.layerVisibility.clusters);
    setVis(CLUSTER_COUNT_LAYER_ID, this.layerVisibility.clusters);
    setVis(SITE_POINT_LAYER_ID, this.layerVisibility.clusters);
    setVis(
      SITE_LABEL_LAYER_ID,
      this.layerVisibility.clusters && this.layerVisibility.labels,
    );
  }

  private normalizeStatus(value: unknown): OperationalStatus {
    if (value === "critical" || value === "degraded" || value === "healthy") {
      return value;
    }
    return "healthy";
  }

  private toPrimitiveRecord(
    raw: Record<string, unknown> | null | undefined,
  ): Record<string, string | number | boolean | null> {
    const cleaned: Record<string, string | number | boolean | null> = {};
    if (!raw) return cleaned;
    for (const [key, val] of Object.entries(raw)) {
      if (
        typeof val === "string" ||
        typeof val === "number" ||
        typeof val === "boolean" ||
        val === null
      ) {
        cleaned[key] = val;
      }
    }
    return cleaned;
  }

  private normalizeSiteFeature(
    feature: MapGeoJSONFeature,
    event: MapLayerMouseEvent,
  ): InspectedFeature {
    const props = this.toPrimitiveRecord(
      feature.properties as Record<string, unknown> | undefined,
    );
    const coords: [number, number] =
      feature.geometry.type === "Point"
        ? [feature.geometry.coordinates[0], feature.geometry.coordinates[1]]
        : [event.lngLat.lng, event.lngLat.lat];

    const code = String(props.code ?? "SITE");
    const name = String(props.name ?? "Operational Node");
    const city = String(props.city ?? "Unknown City");
    const tier = String(props.tier ?? "Edge");
    const throughput = Number(props.throughputGbps ?? 0);
    const latency = Number(props.latencyMs ?? 0);
    const utilization = Number(props.utilizationPct ?? 0);
    const alerts = Number(props.activeAlerts ?? 0);

    return {
      featureType: "site",
      id: String(props.id ?? code),
      title: `${code} · ${name}`,
      subtitle: `${city} · ${tier}`,
      status: this.normalizeStatus(props.status),
      coordinates: coords,
      metrics: [
        { label: "Throughput", value: `${throughput.toFixed(1)} Gbps` },
        { label: "P95 Latency", value: `${latency} ms` },
        { label: "Utilization", value: `${utilization}%` },
        { label: "Active Alerts", value: String(alerts) },
      ],
      rawProperties: props,
    };
  }

  private normalizeZoneFeature(
    feature: MapGeoJSONFeature,
    event: MapLayerMouseEvent,
  ): InspectedFeature {
    const props = this.toPrimitiveRecord(
      feature.properties as Record<string, unknown> | undefined,
    );
    const sla = Number(props.slaTargetPct ?? 99.9);
    const sites = Number(props.coverageSites ?? 0);

    return {
      featureType: "zone",
      id: String(props.id ?? "zone"),
      title: String(props.name ?? "Service Zone"),
      subtitle: `${String(props.regionCode ?? "REGION")} · ${String(props.leadTeam ?? "Operations")}`,
      status: this.normalizeStatus(props.status),
      coordinates: [event.lngLat.lng, event.lngLat.lat],
      metrics: [
        { label: "SLA Target", value: `${sla.toFixed(2)}%` },
        { label: "Covered Sites", value: String(sites) },
        {
          label: "Transport",
          value: String(props.primaryTransport ?? "Fiber"),
        },
        { label: "Region", value: String(props.regionCode ?? "N/A") },
      ],
      rawProperties: props,
    };
  }

  private emitFeatureClick(feature: InspectedFeature | null): void {
    for (const handler of this.featureClickHandlers) {
      handler(feature);
    }
  }

  private emitState(): void {
    const snapshot = this.getSnapshot();
    for (const listener of this.stateListeners) {
      listener(snapshot);
    }
  }
}
