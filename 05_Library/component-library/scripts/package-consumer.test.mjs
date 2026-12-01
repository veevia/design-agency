import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import React from "react";
import { renderToString } from "react-dom/server";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(root, "dist");

test("packaged ESM bundles carry 'use client', externalize react/jsx-runtime, and avoid eager G6 SSR imports", async () => {
  if (!existsSync(path.join(distDir, "index.js"))) return;

  const jsFiles = readdirSync(distDir).filter((file) => file.endsWith(".js"));
  assert.ok(jsFiles.includes("index.js"));
  assert.ok(jsFiles.includes("field-ops.js"));

  for (const file of jsFiles) {
    const content = readFileSync(path.join(distDir, file), "utf8");
    if (file === "index.js" || file === "field-ops.js") {
      assert.ok(
        content.startsWith('"use client";'),
        `dist/${file} must start with "use client"; for Next.js App Router compatibility`,
      );
    }
    assert.ok(
      !content.includes('Calling `require` for "react"'),
      `dist/${file} must not bundle CJS react/jsx-runtime shims`,
    );
  }

  const fieldOpsBundle = readFileSync(path.join(distDir, "field-ops.js"), "utf8");
  assert.ok(
    !/^import\s+.*from\s+["']@antv\/g6["']/m.test(fieldOpsBundle),
    "dist/field-ops.js must not import @antv/g6 at SSR evaluation time",
  );
  assert.ok(existsSync(path.join(distDir, "types/index.d.ts")));
  assert.ok(existsSync(path.join(distDir, "types/systems/field-ops/index.d.ts")));
});

test("packaged Shared Core and Field Ops profile render cleanly under Node SSR (renderToString) including empty/boundary inputs", async () => {
  if (!existsSync(path.join(distDir, "index.js"))) return;

  const core = await import(path.join(distDir, "index.js"));
  const fieldOps = await import(path.join(distDir, "field-ops.js"));

  const wrap = (element) =>
    React.createElement(
      core.WorkspaceProvider,
      { mode: "light", profile: fieldOps.fieldOpsProfile },
      element,
    );

  const cases = [
    [
      "WorkspaceShell + MetricCard + StatusBadge",
      wrap(
        React.createElement(core.WorkspaceShell, {
          brand: React.createElement("span", null, "Relay Field Dispatch"),
          compactBrand: React.createElement("span", null, "RF"),
          sections: [{ id: "main", label: "" }],
          items: [{ id: "home", section: "main", label: "Overview", shortLabel: "Home", active: true }],
          footerItems: [{ id: "data", section: "footer", label: "Data configuration", shortLabel: "Data" }],
          children: React.createElement(core.MetricCard, { label: "Unconfirmed requests", value: "8" }),
        }),
      ),
    ],
    [
      "EmptyState + ScoredTree with empty boundary inputs",
      wrap(
        React.createElement(
          "div",
          null,
          React.createElement(core.EmptyState, { title: "No unconfirmed requests", description: "All 38 items reviewed." }),
          React.createElement(core.ScoredTree, { ariaLabel: "Tree", items: [], periods: [] }),
        ),
      ),
    ],
  ];

  for (const [label, element] of cases) {
    const html = renderToString(element);
    assert.ok(html.length > 0, `${label} produced empty SSR HTML`);
    assert.ok(!/NaN|Infinity/.test(html), `${label} leaked NaN or Infinity into SSR HTML`);
  }
});
