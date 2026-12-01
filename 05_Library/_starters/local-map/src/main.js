import "./style.css";
import points from "./points.json";

const list = document.querySelector("#points");
const status = document.querySelector("#status");
const container = document.querySelector("#map");
for (const { properties, geometry } of points.features) {
  const row = document.createElement("li");
  row.textContent = `${properties.label}: ${geometry.coordinates.join(", ")}`;
  list.append(row);
}

function showFallback(error) {
  console.error("Could not draw the local grid:", error);
  container.hidden = true;
  status.textContent = "The map could not be drawn. Use the grid point list below.";
}

async function renderGrid() {
  const theme = getComputedStyle(document.documentElement);
  try {
    const [{ Map, setWorkerUrl }, { default: workerUrl }] = await Promise.all([
      import("maplibre-gl"),
      import("maplibre-gl/dist/maplibre-gl-worker.mjs?url"),
      import("maplibre-gl/dist/maplibre-gl.css"),
    ]);
    setWorkerUrl(workerUrl);
    const map = new Map({
      container,
      interactive: false,
      attributionControl: false,
      center: [0, 0],
      zoom: 5,
      style: {
        version: 8,
        sources: { points: { type: "geojson", data: points } },
        layers: [
          { id: "paper", type: "background", paint: { "background-color": theme.getPropertyValue("--paper").trim() } },
          { id: "points", type: "circle", source: "points", paint: {
            "circle-color": theme.getPropertyValue("--ink").trim(), "circle-radius": 7
          } }
        ]
      }
    });
    map.on("error", (event) => showFallback(event.error));
    map.on("idle", () => {
      if (container.hidden) return;
      const visible = new Set(map.queryRenderedFeatures({ layers: ["points"] }).map((point) => point.id));
      status.textContent = `${visible.size} synthetic points drawn.`;
    });
  } catch (error) {
    if (!(error instanceof Error) || !/webgl/i.test(error.message)) throw error;
    showFallback(error);
  }
}

if (!points.features.length) {
  container.hidden = true;
  status.textContent = "No grid points to draw. Add a fictional point to the local fixture.";
} else {
  renderGrid();
}
