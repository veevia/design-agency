import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { PMTiles } from "pmtiles";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const hoisted = vi.hoisted(() => {
  const mapInstances: Array<{
    options: Record<string, unknown>;
    removed: boolean;
    cooperativeEnabled: boolean;
    cooperativeGestures: {
      enable: ReturnType<typeof vi.fn>;
      disable: ReturnType<typeof vi.fn>;
    };
    setStyle: ReturnType<typeof vi.fn>;
    flyTo: ReturnType<typeof vi.fn>;
    jumpTo: ReturnType<typeof vi.fn>;
    getCanvas: () => HTMLCanvasElement;
    remove: ReturnType<typeof vi.fn>;
  }> = [];

  const addProtocol = vi.fn();
  const removeProtocol = vi.fn();
  const setWorkerUrl = vi.fn();
  let workerUrl = "";

  class MockMap {
    public options: Record<string, unknown>;
    public removed = false;
    public cooperativeEnabled: boolean;
    public cooperativeGestures: {
      enable: ReturnType<typeof vi.fn>;
      disable: ReturnType<typeof vi.fn>;
    };
    public setStyle = vi.fn();
    public flyTo = vi.fn();
    public jumpTo = vi.fn();
    public fitBounds = vi.fn();
    public resize = vi.fn();
    public on = vi.fn();
    public getCenter = vi.fn(() => ({ lng: -97.5, lat: 39.2 }));
    public getZoom = vi.fn(() => 4);
    public getBearing = vi.fn(() => 0);
    public getPitch = vi.fn(() => 0);
    public isStyleLoaded = vi.fn(() => true);
    public getSource = vi.fn(() => undefined);
    public addSource = vi.fn();
    public getLayer = vi.fn(() => undefined);
    public addLayer = vi.fn();
    public setPaintProperty = vi.fn();
    public setLayoutProperty = vi.fn();
    public triggerRepaint = vi.fn();
    public canvasElement =
      typeof document !== "undefined"
        ? document.createElement("canvas")
        : ({ style: { cursor: "" } } as unknown as HTMLCanvasElement);
    public getCanvas = vi.fn(() => this.canvasElement);
    public remove = vi.fn(() => {
      this.removed = true;
    });

    public constructor(options: Record<string, unknown>) {
      this.options = options;
      this.cooperativeEnabled = Boolean(options.cooperativeGestures);
      this.cooperativeGestures = {
        enable: vi.fn(() => {
          this.cooperativeEnabled = true;
        }),
        disable: vi.fn(() => {
          this.cooperativeEnabled = false;
        }),
      };
      mapInstances.push(this);
    }
  }

  return {
    mapInstances,
    addProtocol,
    removeProtocol,
    setWorkerUrl,
    getWorkerUrl: () => workerUrl,
    assignWorkerUrl: (next: string) => {
      workerUrl = next;
    },
    MockMap,
  };
});

vi.mock("maplibre-gl", () => ({
  Map: hoisted.MockMap,
  addProtocol: hoisted.addProtocol,
  removeProtocol: hoisted.removeProtocol,
  getWorkerUrl: hoisted.getWorkerUrl,
  setWorkerUrl: (url: string) => {
    hoisted.assignWorkerUrl(url);
    hoisted.setWorkerUrl(url);
  },
}));

import {
  DEFAULT_OPENFREEMAP_DARK_STYLE,
  DEFAULT_OPENFREEMAP_LIGHT_STYLE,
  MapEngine,
  SITES_SOURCE_ID,
  buildPmtilesStyle,
  isPmtilesArchiveUrl,
  readEnvTileConfig,
  resolveBasemapStyle,
  resolveContainerThemePalette,
  toPmtilesProtocolUrl,
  validateGeoJsonCoordinates,
} from "../index";

describe("style-resolver & PMTiles URL abstraction", () => {
  it("defaults to zero-key OpenFreeMap styles and local PMTiles fallback", () => {
    const cfg = readEnvTileConfig({});
    expect(cfg.mapStyleUrl).toBe(DEFAULT_OPENFREEMAP_LIGHT_STYLE);
    expect(cfg.mapStyleUrl).toContain("openfreemap.org");
    expect(cfg.mapDarkStyleUrl).toBe(DEFAULT_OPENFREEMAP_DARK_STYLE);
    expect(cfg.pmtilesUrl).toBe("/tiles/demo-overview.pmtiles");
  });

  it("normalizes relative and cloud HTTPS .pmtiles paths to pmtiles:// protocol URLs", () => {
    expect(
      toPmtilesProtocolUrl(
        "https://bucket.s3.amazonaws.com/enclave.pmtiles",
        "https://app.example.com",
      ),
    ).toBe("pmtiles://https://bucket.s3.amazonaws.com/enclave.pmtiles");

    expect(
      toPmtilesProtocolUrl("/tiles/demo-overview.pmtiles", "https://app.example.com"),
    ).toBe("pmtiles://https://app.example.com/tiles/demo-overview.pmtiles");
  });

  it("allows air-gapped cutover via VITE_MAP_STYLE_URL pointing at a .pmtiles archive (including ?SAS query strings) without UI changes", () => {
    expect(
      isPmtilesArchiveUrl(
        "https://account.blob.core.windows.net/tiles/sovereign.pmtiles?sv=2025-01-01&sig=abc",
      ),
    ).toBe(true);

    const cfg = readEnvTileConfig({
      mapStyleUrl:
        "https://intranet.local/maps/sovereign.pmtiles?sv=2025-01-01",
      mapDarkStyleUrl:
        "https://intranet.local/maps/sovereign.pmtiles?sv=2025-01-01",
    });
    const resolved = resolveBasemapStyle(
      "light",
      cfg,
      "light",
      "https://intranet.local",
    );
    expect(resolved.usesPmtilesProtocol).toBe(true);
    expect(typeof resolved.style).toBe("object");
    if (typeof resolved.style === "object") {
      const src = resolved.style.sources["pmtiles-basemap"];
      expect(src.type).toBe("vector");
      if ("url" in src) {
        expect(src.url).toBe(
          "pmtiles://https://intranet.local/maps/sovereign.pmtiles?sv=2025-01-01",
        );
      }
    }

    const darkResolved = resolveBasemapStyle(
      "dark",
      cfg,
      "dark",
      "https://intranet.local",
    );
    expect(darkResolved.usesPmtilesProtocol).toBe(true);
    expect(darkResolved.label).toContain("PMTiles Dark");

    const omtStyle = buildPmtilesStyle(
      "/tiles/planetiler.pmtiles",
      "light",
      "https://intranet.local",
      "openmaptiles",
    );
    const omtSourceLayers = omtStyle.layers
      .map((l) => ("source-layer" in l ? l["source-layer"] : null))
      .filter(Boolean);
    expect(omtSourceLayers).toEqual([
      "landuse",
      "water",
      "transportation",
      "boundary",
    ]);
  });
});
describe("MapEngine WebGL lifecycle & mobile guardrails", () => {
  beforeEach(() => {
    hoisted.mapInstances.length = 0;
    hoisted.addProtocol.mockClear();
    hoisted.removeProtocol.mockClear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("caps pixelRatio strictly at 2 on high-DPI mobile screens", () => {
    expect(MapEngine.clampPixelRatio(3.5)).toBe(2);
    expect(MapEngine.clampPixelRatio(2)).toBe(2);
    expect(MapEngine.clampPixelRatio(1.25)).toBe(1.25);
  });

  it("enforces per-container singleton cleanup and reference-counted pmtiles protocol teardown", () => {
    vi.stubGlobal("devicePixelRatio", 3);
    const container = document.createElement("div");

    const first = new MapEngine({ container, layoutMode: "fullscreen" });
    expect(hoisted.addProtocol).toHaveBeenCalledTimes(1);
    expect(hoisted.mapInstances[0]?.options.pixelRatio).toBe(2);
    expect(hoisted.mapInstances[0]?.options.cooperativeGestures).toBe(false);
    expect(MapEngine.getActiveInstanceCount()).toBe(1);

    // Mounting a second MapEngine on the same container destroys the first automatically.
    const second = new MapEngine({ container, layoutMode: "embedded" });
    expect(first.isDestroyed()).toBe(true);
    expect(hoisted.mapInstances[0]?.removed).toBe(true);
    expect(hoisted.mapInstances[1]?.options.cooperativeGestures).toBe(true);
    expect(MapEngine.getActiveInstanceCount()).toBe(1);

    // Destroying the last active engine removes the global pmtiles protocol cleanly.
    second.destroy();
    expect(MapEngine.getActiveInstanceCount()).toBe(0);
    expect(MapEngine.isProtocolRegistered()).toBe(false);
    expect(hoisted.removeProtocol).toHaveBeenCalledWith("pmtiles");
  });

  it("toggles cooperativeGestures dynamically when switching between fullscreen and embedded modes", () => {
    const container = document.createElement("div");
    const engine = new MapEngine({ container, layoutMode: "fullscreen" });
    const mockMap = hoisted.mapInstances[0]!;

    expect(engine.getSnapshot().cooperativeGestures).toBe(false);
    engine.setLayoutMode("embedded");
    expect(mockMap.cooperativeGestures.enable).toHaveBeenCalledTimes(1);
    expect(engine.getSnapshot().cooperativeGestures).toBe(true);

    engine.setLayoutMode("fullscreen");
    expect(mockMap.cooperativeGestures.disable).toHaveBeenCalledTimes(1);
    expect(engine.getSnapshot().cooperativeGestures).toBe(false);
    engine.destroy();
  });
});

describe("Bundled air-gapped demo-overview.pmtiles fixture", () => {
  it("contains a valid PMTiles v3 header, vector_layers metadata, and readable z0 MVT tile", async () => {
    const fixturePath = resolve(
      __dirname,
      "../../../../public/tiles/demo-overview.pmtiles",
    );
    const bytes = readFileSync(fixturePath);
    const pm = new PMTiles({
      getKey: () => "demo-overview.pmtiles",
      getBytes: async (offset: number, length: number) => ({
        data: bytes.buffer.slice(
          bytes.byteOffset + offset,
          bytes.byteOffset + offset + length,
        ),
      }),
    });

    const header = await pm.getHeader();
    expect(header.specVersion).toBe(3);
    expect(header.minZoom).toBe(0);

    const metadata = (await pm.getMetadata()) as {
      vector_layers?: Array<{ id: string }>;
    };
    const layerIds = (metadata.vector_layers ?? []).map((l) => l.id);
    expect(layerIds).toEqual([
      "earth",
      "landuse",
      "water",
      "roads",
      "boundaries",
    ]);

    const defaultStyle = buildPmtilesStyle(
      "/tiles/demo-overview.pmtiles",
      "light",
      "http://localhost:5173",
    );
    const referencedLayers = defaultStyle.layers
      .map((l) => ("source-layer" in l ? l["source-layer"] : null))
      .filter((id): id is string => typeof id === "string");
    expect(referencedLayers.every((id) => layerIds.includes(id))).toBe(true);

    const z0Tile = await pm.getZxy(0, 0, 0);
    expect(z0Tile).toBeDefined();
    expect(z0Tile?.data.byteLength).toBeGreaterThan(50);
  });
});

describe("Production-grade guarantees (offline boot, brand tokens, GPS guard, WebGL recovery)", () => {
  beforeEach(() => {
    hoisted.mapInstances.length = 0;
  });

  it("boots directly into local PMTiles when offline or when only pmtilesUrl is configured", () => {
    const offlineCfg = readEnvTileConfig({}, false);
    expect(offlineCfg.initialBasemap).toBe("pmtiles");

    const enclaveCfg = readEnvTileConfig({
      pmtilesUrl: "/tiles/enclave.pmtiles",
    });
    expect(enclaveCfg.initialBasemap).toBe("pmtiles");

    const explicitDarkOffline = readEnvTileConfig(
      { initialBasemap: "dark", mapDarkStyleUrl: "/tiles/enclave.pmtiles" },
      false,
    );
    expect(explicitDarkOffline.initialBasemap).toBe("dark");
  });

  it("reads hub DESIGN.md CSS custom properties from the map container automatically", () => {
    const container = document.createElement("div");
    container.style.setProperty("--color-brand-accent", "#f40000");
    container.style.setProperty("--color-status-success", "#107c41");
    document.body.appendChild(container);

    const palette = resolveContainerThemePalette(container, "light");
    expect(palette.brandAccent).toBe("#f40000");
    expect(palette.statusHealthy).toBe("#107c41");

    const engine = new MapEngine({ container });
    expect(engine.getResolvedPalette().brandAccent).toBe("#f40000");
    engine.destroy();
    container.remove();
  });

  it("catches swapped [lat, lng] GPS coordinates and preserves valid features", () => {
    const payload = {
      type: "FeatureCollection" as const,
      features: [
        {
          type: "Feature" as const,
          properties: { id: "sfo-swapped", code: "SFO-BAD" },
          // Swapped [latitude, longitude]: 37.7749, -122.4194
          geometry: { type: "Point" as const, coordinates: [37.7749, -122.4194] },
        },
        {
          type: "Feature" as const,
          properties: { id: "atl-good", code: "ATL-01" },
          geometry: { type: "Point" as const, coordinates: [-84.388, 33.749] },
        },
      ],
    };

    const check = validateGeoJsonCoordinates(payload);
    expect(check.valid).toBe(false);
    expect(check.invalidCount).toBe(1);
    expect(check.sanitized.features).toHaveLength(1);
    expect(check.issues[0]).toContain("swapped");

    const container = document.createElement("div");
    const engine = new MapEngine({ container });
    const result = engine.setGeoJsonData(SITES_SOURCE_ID, payload);
    expect(result.invalidCount).toBe(1);
    expect(engine.getSnapshot().featureCounts.sites).toBe(1);
    expect(engine.getSnapshot().errorMessage).toContain("SFO-BAD");
    engine.destroy();
  });

  it("recovers automatically from mobile WebGL context loss and restoration", () => {
    const container = document.createElement("div");
    const engine = new MapEngine({ container });
    const canvas = hoisted.mapInstances[0]!.getCanvas() as HTMLCanvasElement;

    const lostEvent = new Event("webglcontextlost", { cancelable: true });
    canvas.dispatchEvent(lostEvent);
    expect(lostEvent.defaultPrevented).toBe(true);
    expect(engine.getSnapshot().isLoaded).toBe(false);
    expect(engine.getSnapshot().errorMessage).toContain("Graphics memory reset");

    canvas.dispatchEvent(new Event("webglcontextrestored"));
    expect(engine.getSnapshot().isLoaded).toBe(true);
    expect(engine.getSnapshot().errorMessage).toBeNull();
    engine.destroy();
  });
});
