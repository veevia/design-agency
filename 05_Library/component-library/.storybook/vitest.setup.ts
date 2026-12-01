import { expect } from "vitest";
import { page } from "vitest/browser";
import "./test-bridges";

// Lets the Storybook `layoutGate` afterEach resize the test iframe.
globalThis.__workspaceLayoutViewport = (width, height) =>
  page.viewport(width, height);

// Lets the Storybook `visualSnapshot` afterEach compare against a reference image.
globalThis.__workspaceVisualSnapshot = async (name) => {
  await expect
    .element(page.elementLocator(document.body))
    .toMatchScreenshot(name, {
      comparatorName: "pixelmatch",
      comparatorOptions: {
        // Repeat runs on one machine are pixel-identical, so the budget is tight:
        // ~180 px at 1024 x 900. A moved 1 px rule or a recolored badge exceeds it.
        allowedMismatchedPixelRatio: 0.0002,
      },
    });
};
