import assert from "node:assert/strict";
import test from "node:test";
import {
  buildAgentContext,
  computeFileDependency,
  formatAgentContext,
} from "./agent-context.mjs";

test("computes relative file: dependency from a ClientSystem hub target", () => {
  const dep = computeFileDependency(
    "01_Project-Hubs/01_ClientSystem/03_build/water-app/web",
  );
  assert.equal(dep, "file:../../../../../05_Library/component-library");
});

test("builds complete Field Ops agent pack with Shared Core components and shell recipe", async () => {
  const pack = await buildAgentContext({
    systemId: "field-ops",
    recipe: "shell",
    target: "01_Project-Hubs/synthetic-field-ops/03_build/triage-app/web",
  });

  assert.equal(pack.system.id, "field-ops");
  assert.equal(
    pack.system.designAuthority,
    "01_Project-Hubs/synthetic-field-ops/03_build/DESIGN.md",
  );
  assert.ok(pack.componentCount >= 50);
  assert.ok(pack.categories["Navigation"]?.some((c) => c.export === "WorkspaceShell"));
  assert.ok(pack.selectedRecipe?.code.includes("fieldOpsProfile"));
  assert.equal(pack.setup.npmrcConfig, "install-links=true");
  assert.deepEqual(pack.setup.tokenBundles, [
    "@design-agency/component-library/tokens/master-present.css",
  ]);
  assert.equal(
    pack.setup.htmlStandaloneBundle,
    "05_Library/component-library/tokens/master-present.css",
  );

  const formatted = formatAgentContext(pack);
  assert.match(formatted, /@design-agency\/component-library\/field-ops/);
  assert.match(formatted, /install-links=true/);
  assert.match(formatted, /verify-design-tokens\.mjs --check/);
});

test("shared-core pack excludes ClientSystem-only brand exports", async () => {
  const pack = await buildAgentContext({ systemId: "shared-core" });
  const allExports = Object.values(pack.categories)
    .flat()
    .map((item) => item.importFrom);
  assert.ok(allExports.every((entry) => entry === "@design-agency/component-library"));
  assert.deepEqual(pack.setup.tokenBundles, [
    "@design-agency/component-library/tokens/master-present.css",
  ]);
});
