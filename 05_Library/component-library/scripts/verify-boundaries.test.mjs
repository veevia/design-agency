import assert from "node:assert/strict";
import test from "node:test";
import { classify, importsOf, violation } from "./verify-boundaries.mjs";

test("classifies shared, product, docs and outside files", () => {
  assert.deepEqual(classify("src/components/layout/PageHeader.tsx"), { zone: "shared", docs: false, system: null });
  assert.deepEqual(classify("src/systems/fieldOps/components/SignalCard.tsx"), { zone: "system", system: "fieldOps", docs: false });
  assert.equal(classify("src/systems/fieldOps/authority/DesignAudit.tsx").docs, true);
  assert.equal(classify("src/systems/fieldOps/patterns/Case.stories.tsx").docs, true);
  assert.equal(classify("src/catalog/workspace/SystemRegistry.tsx").zone, "catalog");
  assert.equal(classify("src/catalog/shared-core/WordingGuide.tsx").zone, "shared");
  assert.equal(classify("component-registry.json").zone, "outside");
});

test("blocks Shared Core and Shared Core pages from importing a product", () => {
  assert.match(violation("src/foundations/WorkspaceProvider.tsx", "src/systems/fieldOps/foundations/profile.ts"), /must not import a product/);
  assert.match(violation("src/catalog/shared-core/StateModels.tsx", "src/systems/fieldOps/index.ts"), /must not import a product/);
  assert.match(violation("src/components/a/A.stories.tsx", "src/systems/fieldOps/index.ts"), /must not import a product/);
});

test("blocks sibling products and packaged imports of docs", () => {
  assert.match(violation("src/systems/brand-b/components/X.tsx", "src/systems/fieldOps/index.ts"), /siblings/);
  assert.match(violation("src/systems/fieldOps/components/X.tsx", "src/systems/fieldOps/authority/Guide.tsx"), /Storybook-only/);
  assert.match(violation("src/components/a/A.tsx", "src/components/a/A.stories.tsx"), /Storybook-only/);
  assert.match(violation("src/components/a/A.tsx", "component-registry.json"), /outside src/);
});

test("allows the intended directions", () => {
  const allowed = [
    ["src/systems/fieldOps/components/X.tsx", "src/components/status/StatusBadge.tsx"],
    ["src/systems/fieldOps/components/X.tsx", "src/systems/fieldOps/foundations/profile.ts"],
    ["src/systems/fieldOps/authority/Audit.tsx", "src/catalog/workspace/ui-surfaces.generated.json"],
    ["src/catalog/workspace/SystemRegistry.tsx", "component-registry.json"],
    ["src/catalog/workspace/Overview.tsx", "src/systems/fieldOps/index.ts"],
    ["src/components/a/A.stories.tsx", "src/components/a/A.tsx"],
  ];
  for (const [source, target] of allowed) assert.equal(violation(source, target), null, `${source} -> ${target}`);
});

test("finds static, side-effect and dynamic imports", () => {
  const code = `import a from "./a";\nexport { b } from "../b";\nimport "./c.css";\nconst d = import("./d");`;
  assert.deepEqual(importsOf(code), ["./a", "../b", "./c.css", "./d"]);
});
