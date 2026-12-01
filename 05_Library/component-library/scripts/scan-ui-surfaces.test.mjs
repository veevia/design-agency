import assert from "node:assert/strict";
import test from "node:test";
import { normalizeInventoryForCheck } from "./scan-ui-surfaces.mjs";

function sampleInventory({ sizeBytes = 1024, sha256 = "aaa111", designSha = "ddd999", htmlTitle = "Plant PoC" } = {}) {
  return {
    report: {
      version: 1,
      summary: { reactAppCount: 9, htmlSurfaceCount: 1 },
      reactApps: [{ id: "app-1", root: "01_Project-Hubs/app/web", componentExports: [] }],
      htmlSurfaces: [
        {
          id: "poc-html",
          path: "01_Project-Hubs/01_ClientSystem/03_build/poc.html",
          title: htmlTitle,
          classification: "active-prototype",
          sizeBytes,
          tokenCount: 18,
          hasInlineStyles: true,
          hasInlineScripts: true,
          patterns: ["status-matrix"],
        },
      ],
      fieldOpsHtmlCoverage: [
        {
          id: "poc-html",
          path: "01_Project-Hubs/01_ClientSystem/03_build/poc.html",
          title: htmlTitle,
          classification: "active-prototype",
          sizeBytes,
          tokenCount: 18,
          patterns: ["status-matrix"],
        },
      ],
      fieldOpsBuildSummary: {
        prototypeCount: 1,
        duplicateCopyCount: sizeBytes === 1024 ? 0 : 1,
        duplicateGroupCount: sizeBytes === 1024 ? 0 : 1,
      },
      fieldOpsDesignGuidance: { sourceSha256: designSha },
      fieldOpsDesignAudit: { sourceSha256: "eee888" },
    },
    build: {
      root: "01_Project-Hubs/01_ClientSystem/03_build",
      canonicalPaths: [],
      summary: {
        prototypeCount: 1,
        duplicateCopyCount: sizeBytes === 1024 ? 0 : 1,
        duplicateGroupCount: sizeBytes === 1024 ? 0 : 1,
      },
      canonicalPrototypes: [],
      patternClusters: [{ id: "status-matrix", prototypeCount: 1 }],
      duplicateGroups: sizeBytes === 1024 ? [] : [{ sha256, pathCount: 2 }],
      prototypes: [
        {
          id: "poc-html",
          path: "01_Project-Hubs/01_ClientSystem/03_build/poc.html",
          title: htmlTitle,
          workstream: "Relay Dispatch",
          classification: "active-prototype",
          canonical: false,
          sizeBytes,
          sha256,
          patternIds: ["status-matrix"],
        },
      ],
    },
  };
}

test("ignores byte-size and sha256 churn inside existing HTML prototypes during structural check", () => {
  const before = sampleInventory({ sizeBytes: 1024, sha256: "aaa111" });
  const after = sampleInventory({ sizeBytes: 2048, sha256: "bbb222" });
  assert.deepEqual(
    normalizeInventoryForCheck(before.report, before.build),
    normalizeInventoryForCheck(after.report, after.build),
  );
});

test("catches structural title/pattern changes and DESIGN.md authority hash drift", () => {
  const base = sampleInventory();
  const titleChanged = sampleInventory({ htmlTitle: "Renamed PoC" });
  const designChanged = sampleInventory({ designSha: "fff000" });

  assert.notDeepEqual(
    normalizeInventoryForCheck(base.report, base.build),
    normalizeInventoryForCheck(titleChanged.report, titleChanged.build),
  );
  assert.notDeepEqual(
    normalizeInventoryForCheck(base.report, base.build),
    normalizeInventoryForCheck(designChanged.report, designChanged.build),
  );
});
