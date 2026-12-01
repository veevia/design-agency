import {
  Globe20Regular,
  LockClosed20Regular,
  Warning20Regular,
} from "@fluentui/react-icons";
import type * as GeoJSON from "geojson";
import { useCallback, useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapControls, MapExternalProvider } from "@/components/ui/map";
import { useIsMobile } from "@/hooks/useIsMobile";
import type { MapEngine } from "@/lib/map-engine/MapEngine";
import {
  SAMPLE_OPERATIONAL_SITES,
  SAMPLE_SERVICE_ZONES,
  SITES_SOURCE_ID,
  ZONES_SOURCE_ID,
} from "@/lib/map-engine/sample-data";
import {
  readEnvTileConfig,
  resolveBasemapStyle,
} from "@/lib/map-engine/style-resolver";
import type {
  BasemapMode,
  FlyToTarget,
  InspectedFeature,
  LayerGroupId,
  MapEngineSnapshot,
  MapLayoutMode,
} from "@/lib/map-engine/types";
import { cn } from "@/lib/utils";
import { BasemapSwitcher } from "./BasemapSwitcher";
import { FeatureInspector } from "./FeatureInspector";
import { LayerVisibilityPanel } from "./LayerVisibilityPanel";

const EMPTY_FEATURE_COLLECTION: GeoJSON.FeatureCollection = {
  type: "FeatureCollection",
  features: [],
};

function createInitialSnapshot(layoutMode: MapLayoutMode): MapEngineSnapshot {
  const envCfg = readEnvTileConfig();
  const initialBasemap = envCfg.initialBasemap;
  const pmtilesAppearance = initialBasemap === "dark" ? "dark" : "light";
  const descriptor = resolveBasemapStyle(
    initialBasemap,
    envCfg,
    pmtilesAppearance,
  );

  return {
    isLoaded: false,
    basemapMode: initialBasemap,
    resolvedTheme: descriptor.resolvedTheme,
    layoutMode,
    cooperativeGestures: layoutMode === "embedded",
    pixelRatio: 1,
    center: [-97.5, 39.2],
    zoom: 3.6,
    bearing: 0,
    pitch: 0,
    layerVisibility: {
      zones: true,
      clusters: true,
      labels: true,
    },
    featureCounts: {
      sites: SAMPLE_OPERATIONAL_SITES.features.length,
      zones: SAMPLE_SERVICE_ZONES.features.length,
    },
    activeTileSourceLabel: descriptor.label,
    errorMessage: null,
  };
}

function applyElementTheme(element: HTMLElement, theme: "light" | "dark"): void {
  element.classList.toggle("dark", theme === "dark");
  element.setAttribute("data-theme", theme);
}

export interface MapWorkspaceProps {
  initialLayoutMode?: MapLayoutMode;
}

export function MapWorkspace({
  initialLayoutMode = "fullscreen",
}: MapWorkspaceProps) {
  const workspaceRootRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<MapEngine | null>(null);
  const hostThemeBackupRef = useRef<{
    hadDarkClass: boolean;
    prevDataTheme: string | null;
  } | null>(null);
  const isMobile = useIsMobile(768);

  const [snapshot, setSnapshot] = useState<MapEngineSnapshot>(() =>
    createInitialSnapshot(initialLayoutMode),
  );
  const [pmtilesAppearance, setPmtilesAppearance] = useState<"light" | "dark">(
    () => (snapshot.resolvedTheme === "dark" ? "dark" : "light"),
  );
  const [inspectedFeature, setInspectedFeature] =
    useState<InspectedFeature | null>(null);
  const [hasSampleData, setHasSampleData] = useState<boolean>(true);
  const [initError, setInitError] = useState<string | null>(null);

  const restoreHostDocumentTheme = useCallback(() => {
    if (typeof document === "undefined" || !hostThemeBackupRef.current) return;
    const docRoot = document.documentElement;
    docRoot.classList.toggle(
      "dark",
      hostThemeBackupRef.current.hadDarkClass,
    );
    if (hostThemeBackupRef.current.prevDataTheme === null) {
      docRoot.removeAttribute("data-theme");
    } else {
      docRoot.setAttribute(
        "data-theme",
        hostThemeBackupRef.current.prevDataTheme,
      );
    }
  }, []);

  const syncWorkspaceTheme = useCallback(
    (theme: "light" | "dark", layoutMode: MapLayoutMode) => {
      if (workspaceRootRef.current) {
        applyElementTheme(workspaceRootRef.current, theme);
      }
      if (typeof document === "undefined") return;
      if (!hostThemeBackupRef.current) {
        hostThemeBackupRef.current = {
          hadDarkClass: document.documentElement.classList.contains("dark"),
          prevDataTheme: document.documentElement.getAttribute("data-theme"),
        };
      }
      if (layoutMode === "embedded") {
        // Never mutate the host portal's <html> theme when embedded.
        restoreHostDocumentTheme();
      } else {
        applyElementTheme(document.documentElement, theme);
      }
    },
    [restoreHostDocumentTheme],
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    let unsubscribeState: (() => void) | null = null;
    let unsubscribeClicks: (() => void) | null = null;
    let mountedEngine: MapEngine | null = null;

    // Lazy-load the heavy WebGL MapEngine chunk asynchronously so the mobile UI
    // shell opens immediately without blocking on the 312 KB gzipped engine bundle.
    void import("@/lib/map-engine/MapEngine")
      .then(({ MapEngine: MapEngineClass }) => {
        if (cancelled) return;
        const envCfg = readEnvTileConfig();
        const bootBasemap = envCfg.initialBasemap;
        const bootAppearance = bootBasemap === "dark" ? "dark" : "light";

        syncWorkspaceTheme(
          bootBasemap === "dark" ? "dark" : "light",
          initialLayoutMode,
        );

        const engine = new MapEngineClass({
          container,
          layoutMode: initialLayoutMode,
          initialBasemap: bootBasemap,
          pmtilesAppearance: bootAppearance,
        });
        mountedEngine = engine;
        engineRef.current = engine;
        setInitError(null);

        unsubscribeState = engine.subscribe((next) => {
          setSnapshot(next);
          syncWorkspaceTheme(next.resolvedTheme, next.layoutMode);
          engine.refreshThemePalette();
        });

        unsubscribeClicks = engine.onFeatureClick((feature) => {
          setInspectedFeature(feature);
        });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setInitError(
          error instanceof Error
            ? error.message
            : "WebGL2 context could not be initialized on this device.",
        );
      });

    return () => {
      cancelled = true;
      unsubscribeClicks?.();
      unsubscribeState?.();
      mountedEngine?.destroy();
      engineRef.current = null;
      restoreHostDocumentTheme();
    };
  }, [initialLayoutMode, restoreHostDocumentTheme, syncWorkspaceTheme]);

  const handleBasemapChange = useCallback(
    (mode: BasemapMode) => {
      const nextAppearance =
        mode === "dark"
          ? "dark"
          : mode === "light"
            ? "light"
            : pmtilesAppearance;
      if (mode !== "pmtiles") {
        setPmtilesAppearance(nextAppearance);
      }
      engineRef.current?.setBasemap(mode, nextAppearance);
    },
    [pmtilesAppearance],
  );

  const handleTogglePmtilesAppearance = useCallback(() => {
    setPmtilesAppearance((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      engineRef.current?.setBasemap("pmtiles", next);
      return next;
    });
  }, []);

  const handleToggleLayer = useCallback(
    (layer: LayerGroupId, visible: boolean) => {
      engineRef.current?.setLayerVisibility(layer, visible);
    },
    [],
  );

  const handleFlyTo = useCallback((target: FlyToTarget) => {
    engineRef.current?.flyTo(target);
  }, []);

  const handleSelectSite = useCallback((siteId: string) => {
    const selected = engineRef.current?.selectSiteById(siteId);
    if (selected) {
      engineRef.current?.flyTo({
        center: selected.coordinates,
        zoom: 7.5,
        durationMs: 650,
      });
    }
  }, []);

  const handleZoomToFeature = useCallback((coordinates: [number, number]) => {
    engineRef.current?.flyTo({
      center: coordinates,
      zoom: 11,
      durationMs: 700,
    });
  }, []);

  const handleToggleLayoutMode = useCallback(() => {
    const nextMode: MapLayoutMode =
      snapshot.layoutMode === "fullscreen" ? "embedded" : "fullscreen";
    engineRef.current?.setLayoutMode(nextMode);
  }, [snapshot.layoutMode]);

  const handleToggleDatasetEmptyState = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (hasSampleData) {
      engine.setGeoJsonData(SITES_SOURCE_ID, EMPTY_FEATURE_COLLECTION);
      engine.setGeoJsonData(ZONES_SOURCE_ID, EMPTY_FEATURE_COLLECTION);
      setInspectedFeature(null);
      setHasSampleData(false);
    } else {
      engine.setGeoJsonData(SITES_SOURCE_ID, SAMPLE_OPERATIONAL_SITES);
      engine.setGeoJsonData(ZONES_SOURCE_ID, SAMPLE_SERVICE_ZONES);
      setHasSampleData(true);
    }
  }, [hasSampleData]);

  const isEmbedded = snapshot.layoutMode === "embedded";
  const engineInstance = engineRef.current;
  const activeError = initError ?? snapshot.errorMessage;

  return (
    <div
      ref={workspaceRootRef}
      data-testid="map-workspace-root"
      data-theme={snapshot.resolvedTheme}
      className={cn(
        "bg-background text-foreground w-full",
        snapshot.resolvedTheme === "dark" && "dark",
        isEmbedded ? "min-h-dvh p-4 md:p-8" : "h-dvh overflow-hidden",
      )}
    >
      {isEmbedded && (
        <header className="mx-auto mb-4 flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold">
              Embedded Enterprise Map Container
            </h1>
            <p className="text-muted-foreground text-sm">
              Cooperative gestures are active (`⌘/Ctrl + scroll` to zoom, two
              fingers to pan on mobile) so page scrolling stays uninterrupted.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={handleToggleLayoutMode}
          >
            Return to 100dvh fullscreen
          </Button>
        </header>
      )}

      <main
        data-testid="map-shell"
        data-layout-mode={snapshot.layoutMode}
        data-cooperative-gestures={String(snapshot.cooperativeGestures)}
        className={cn(
          "relative w-full overflow-hidden",
          isEmbedded
            ? "border-border mx-auto h-[72dvh] max-w-6xl rounded-2xl border shadow-sm"
            : "h-dvh",
        )}
      >
        {/* Dedicated MapLibre WebGL mount owned strictly by MapEngine */}
        <div
          ref={containerRef}
          role="region"
          aria-label="Interactive spatial operations map"
          data-testid="map-canvas-container"
          className="h-full w-full"
        />

        {/* Bind mapcn primitives (MapControls, useMap, popups) to MapEngine's single Map instance */}
        <MapExternalProvider
          map={engineInstance?.getMap() ?? null}
          mapLib={engineInstance?.getMapLibreModule() ?? null}
          isLoaded={snapshot.isLoaded}
          resolvedTheme={snapshot.resolvedTheme}
        >
          {/* Responsive top chrome: stacked without overlap on <768px mobile; split left/right on >=768px desktop */}
          <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
            {/* Left stack: Workspace Identity + Layer Visibility Panel */}
            <div className=" flex w-full flex-col gap-2 md:w-80 md:max-w-xs">
              <div className="bg-card/95 border-border pointer-events-auto flex items-center justify-between gap-2 rounded-xl border px-3 py-2 shadow-sm backdrop-blur-md">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <Globe20Regular className="text-brand-accent size-4 shrink-0" />
                    <span className="truncate text-sm font-semibold">
                      FDE Spatial Operations
                    </span>
                  </div>
                  <p className="text-muted-foreground truncate font-mono text-xs">
                    {snapshot.activeTileSourceLabel} · DPR≤{snapshot.pixelRatio}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  {snapshot.cooperativeGestures && (
                    <Badge variant="outline" className="shrink-0 gap-1 text-xs">
                      <LockClosed20Regular className="size-3" />
                      <span>Co-op</span>
                    </Badge>
                  )}
                  {!isEmbedded && isMobile && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleToggleLayoutMode}
                      className="px-2.5 text-xs"
                    >
                      Embed
                    </Button>
                  )}
                </div>
              </div>

              {isMobile && (
                <div className="pointer-events-auto">
                  <BasemapSwitcher
                    value={snapshot.basemapMode}
                    pmtilesAppearance={pmtilesAppearance}
                    onChange={handleBasemapChange}
                    onTogglePmtilesAppearance={handleTogglePmtilesAppearance}
                  />
                </div>
              )}

              <div className="pointer-events-auto">
                <LayerVisibilityPanel
                  visibility={snapshot.layerVisibility}
                  featureCounts={snapshot.featureCounts}
                  hasSampleData={hasSampleData}
                  defaultExpanded={!isMobile}
                  onToggleLayer={handleToggleLayer}
                  onFlyToPreset={handleFlyTo}
                  onSelectSite={handleSelectSite}
                  onToggleDatasetEmptyState={handleToggleDatasetEmptyState}
                />
              </div>
            </div>

            {/* Right stack (>=768px desktop): Basemap Switcher + Embedded Mode + Desktop Feature Inspector */}
            <div className="hidden flex-col items-end gap-2 md:flex">
              <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-2">
                <BasemapSwitcher
                  value={snapshot.basemapMode}
                  pmtilesAppearance={pmtilesAppearance}
                  onChange={handleBasemapChange}
                  onTogglePmtilesAppearance={handleTogglePmtilesAppearance}
                />
                {!isEmbedded && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleToggleLayoutMode}
                    className="bg-card/95 shadow-sm backdrop-blur-md"
                  >
                    Embedded mode
                  </Button>
                )}
              </div>

              <div className="pointer-events-auto">
                <FeatureInspector
                  feature={inspectedFeature}
                  isMobile={false}
                  resolvedTheme={snapshot.resolvedTheme}
                  onClose={() => setInspectedFeature(null)}
                  onZoomToFeature={handleZoomToFeature}
                />
              </div>
            </div>
          </div>

          {/* Mobile (<768px) Vaul Bottom Sheet Feature Inspector */}
          {isMobile && (
            <FeatureInspector
              feature={inspectedFeature}
              isMobile={true}
              resolvedTheme={snapshot.resolvedTheme}
              onClose={() => setInspectedFeature(null)}
              onZoomToFeature={handleZoomToFeature}
            />
          )}

          {/* Unhappy-path states: Loading indicator, Empty GeoJSON banner, or Tile/WebGL Error recovery */}
          {!snapshot.isLoaded && !activeError && (
            <div
              role="status"
              aria-live="polite"
              className="bg-card/90 border-border pointer-events-none absolute bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-20 -translate-x-1/2 rounded-full border px-4 py-2 text-xs font-medium shadow-sm backdrop-blur-md"
            >
              Initializing MapEngine &amp; tile sources…
            </div>
          )}

          {snapshot.isLoaded && !hasSampleData && (
            <div
              role="status"
              data-testid="empty-geojson-banner"
              className="bg-card/95 border-border absolute bottom-[max(1rem,env(safe-area-inset-bottom))] left-3 z-20 flex max-w-sm items-center gap-3 rounded-xl border px-3.5 py-2.5 shadow-sm backdrop-blur-md"
            >
              <div className="text-xs">
                <p className="font-semibold">No active GeoJSON features</p>
                <p className="text-muted-foreground">
                  Overlay sources are empty. Restore sample telemetry to inspect
                  clusters and service zones.
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                onClick={handleToggleDatasetEmptyState}
              >
                Restore telemetry
              </Button>
            </div>
          )}

          {activeError && (
            <div
              role="alert"
              data-testid="map-error-banner"
              className="bg-card/95 border-status-error/40 absolute bottom-[max(1rem,env(safe-area-inset-bottom))] left-3 z-30 flex max-w-md flex-wrap items-center gap-3 rounded-xl border p-3 shadow-md backdrop-blur-md"
            >
              <Warning20Regular className="text-status-error size-5 shrink-0" />
              <div className="min-w-0 flex-1 text-xs">
                <p className="font-semibold">Tile or WebGL warning</p>
                <p className="text-muted-foreground truncate">{activeError}</p>
              </div>
              {snapshot.basemapMode !== "pmtiles" && !initError && (
                <Button
                  type="button"
                  size="sm"
                  variant="default"
                  onClick={() => handleBasemapChange("pmtiles")}
                >
                  Use local PMTiles
                </Button>
              )}
            </div>
          )}

          {/* mapcn MapControls (44x44px touch targets + safe-area-inset-bottom) */}
          <MapControls
            position="bottom-right"
            showZoom
            showCompass
            showLocate
            showFullscreen
          />
        </MapExternalProvider>
      </main>
    </div>
  );
}
