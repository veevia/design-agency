import path from "node:path";
import { fileURLToPath } from "node:url";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config.ts";

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      fileParallelism: false,
      projects: [
        {
          extends: true,
          plugins: [
            storybookTest({
              configDir: path.join(dirname, ".storybook"),
              storybookScript: "npm run storybook -- --ci",
            }),
          ],
          test: {
            name: "storybook",
            // Failure attachments are scratch output; keep them in ignored test-results/.
            attachmentsDir: "test-results/vitest-attachments",
            setupFiles: [path.join(dirname, ".storybook/vitest.setup.ts")],
            browser: {
              enabled: true,
              headless: true,
              provider: playwright({
                contextOptions: {
                  reducedMotion: "reduce",
                  // The OS is dark while stories default to light, so any color
                  // that follows the OS instead of WorkspaceProvider shows up.
                  colorScheme: "dark",
                  // Large enough that the test iframe is never scaled down: 1440 px
                  // for the layout gate and 3000 px tall for full-height screenshots.
                  viewport: { width: 1600, height: 3100 },
                },
              }),
              instances: [{ browser: "chromium" }],
              expect: {
                toMatchScreenshot: {
                  // Reference images live with the Storybook config, not in src/.
                  resolveScreenshotPath: ({
                    arg,
                    browserName,
                    ext,
                    platform,
                    root,
                    testFileDirectory,
                    testFileName,
                  }) =>
                    path.join(
                      root,
                      ".storybook/visual-baselines",
                      testFileDirectory,
                      testFileName,
                      `${arg}-${browserName}-${platform}${ext}`,
                    ),
                  // Actual and diff images are scratch output (git-ignored).
                  resolveDiffPath: ({
                    arg,
                    browserName,
                    ext,
                    platform,
                    root,
                    testFileDirectory,
                    testFileName,
                  }) =>
                    path.join(
                      root,
                      "test-results/visual-diffs",
                      testFileDirectory,
                      testFileName,
                      `${arg}-${browserName}-${platform}${ext}`,
                    ),
                },
              },
            },
          },
        },
        {
          // Dark pass: same stories, dark mode, render + play + axe only.
          extends: true,
          plugins: [
            storybookTest({
              configDir: path.join(dirname, ".storybook"),
              storybookScript: "npm run storybook -- --ci",
            }),
          ],
          test: {
            name: "storybook-dark",
            attachmentsDir: "test-results/vitest-attachments-dark",
            setupFiles: [path.join(dirname, ".storybook/vitest.dark.setup.ts")],
            browser: {
              enabled: true,
              headless: true,
              provider: playwright({
                contextOptions: {
                  reducedMotion: "reduce",
                  // Inverse of the light pass: dark must come from the provider.
                  colorScheme: "light",
                  viewport: { width: 1600, height: 3100 },
                },
              }),
              instances: [{ browser: "chromium" }],
            },
          },
        },
      ],
    },
  }),
);
