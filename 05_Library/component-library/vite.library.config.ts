import { readFileSync } from "node:fs";
import { fileURLToPath, URL } from "node:url";
import { defineConfig, mergeConfig } from "vite";
import viteConfig from "./vite.config.ts";

// One entry for Shared Core and one per product system, so an app imports only
// the brand it uses: "@design-agency/component-library" and ".../<system>".
const registry = JSON.parse(
  readFileSync(new URL("./component-registry.json", import.meta.url), "utf8"),
) as { systems: Array<{ id: string; kind: string }> };
const productEntries = Object.fromEntries(
  registry.systems
    .filter((system) => system.kind === "product-design-system")
    .map((system) => [
      system.id,
      fileURLToPath(new URL(`./src/systems/${system.id}/index.ts`, import.meta.url)),
    ]),
);

export default mergeConfig(
  viteConfig,
  defineConfig({
    build: {
      emptyOutDir: true,
      lib: {
        entry: {
          index: fileURLToPath(new URL("./src/index.ts", import.meta.url)),
          ...productEntries,
        },
        formats: ["es"],
        fileName: (_format, name) => `${name}.js`,
        // Keeps the "./styles.css" export stable with more than one entry.
        cssFileName: "index",
      },
      rolldownOptions: {
        output: {
          banner: '"use client";',
          chunkFileNames: "shared-[hash].js",
        },
        external: (id) =>
          id === "react" ||
          id.startsWith("react/") ||
          id === "react-dom" ||
          id.startsWith("react-dom/") ||
          id.startsWith("@fluentui/") ||
          id.startsWith("@antv/") ||
          id.startsWith("@fontsource-variable/"),
      },
    },
  }),
);
