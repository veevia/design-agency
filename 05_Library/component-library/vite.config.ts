import { fileURLToPath, URL } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const libraryRoot = fileURLToPath(new URL(".", import.meta.url));
const sharedLibraryRoot = fileURLToPath(new URL("..", import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      tailwindcss: fileURLToPath(
        new URL("./node_modules/tailwindcss/index.css", import.meta.url),
      ),
    },
    dedupe: ["react", "react-dom", "@fluentui/react-components"],
  },
  server: {
    fs: {
      allow: [libraryRoot, sharedLibraryRoot],
    },
  },
});
