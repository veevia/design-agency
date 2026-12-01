import { defineConfig } from "vite";

export default defineConfig({
  build: {
    // MapLibre GL JS (~1.06 MB minified) is dynamically imported into an isolated WebGL chunk.
    chunkSizeWarningLimit: 1200,
  },
});
