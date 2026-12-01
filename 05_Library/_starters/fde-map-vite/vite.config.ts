import { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          "maplibre-engine": ["maplibre-gl", "pmtiles"],
          "ui-primitives": ["radix-ui", "vaul", "@fluentui/react-icons"],
        },
      },
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
  },
});
