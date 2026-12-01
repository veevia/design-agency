import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { createSystem, validateSystem } from "./new-system.mjs";

const registry = {
  systems: [
    { id: "foundation", title: "Foundations", kind: "foundation" },
    { id: "shared-core", title: "Shared Core", kind: "shared-core" },
    { id: "fieldOps", title: "ClientSystem", kind: "product-design-system" },
  ],
  components: [],
};
const packageJson = {
  name: "@design-agency/component-library",
  exports: { ".": { import: "./dist/index.js" }, "./fieldOps": { import: "./dist/fieldOps.js" }, "./styles.css": "./dist/index.css" },
};

async function fixture() {
  const root = await mkdtemp(path.join(tmpdir(), "new-system-"));
  await writeFile(path.join(root, "component-registry.json"), JSON.stringify(registry));
  await writeFile(path.join(root, "package.json"), JSON.stringify(packageJson));
  return root;
}

test("rejects ids, titles and authorities that cannot be used", async () => {
  const root = await fixture();
  try {
    const problems = (options) => validateSystem(options, { registry, root });
    assert.deepEqual(problems({ id: "contoso", title: "Contoso" }), []);
    assert.match(problems({ id: "Contoso", title: "Contoso" }).join(), /kebab-case/);
    assert.match(problems({ id: "shared-core", title: "Neutral" }).join(), /reserved/);
    assert.match(problems({ id: "fieldOps", title: "Other" }).join(), /already registered/);
    assert.match(problems({ id: "contoso", title: "Shared Core" }).join(), /already registered/);
    assert.match(problems({ id: "contoso", title: "Contoso/Retail" }).join(), /no "\/"/);
    assert.match(problems({ id: "contoso", title: "Contoso", authority: "missing/DESIGN.md" }).join(), /does not exist/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("creates the system as a sibling product with its own package entry", async () => {
  const root = await fixture();
  try {
    await writeFile(path.join(root, "DESIGN.md"), "# Contoso\n");
    const { problems } = await createSystem({ id: "contoso-retail", title: "Contoso Retail", authority: "DESIGN.md" }, { root });
    assert.deepEqual(problems, []);

    const profile = await readFile(path.join(root, "src/systems/contoso-retail/foundations/profile.ts"), "utf8");
    assert.match(profile, /id: "contoso-retail"/);
    assert.match(profile, /light: contosoRetailLightTheme/);
    assert.match(profile, /export const contosoRetailProfile = profile/);
    assert.doesNotMatch(profile, /\bdark:/);
    assert.match(
      await readFile(path.join(root, "src/systems/contoso-retail/index.ts"), "utf8"),
      /export \{ profile, contosoRetailProfile \}/,
    );
    assert.match(
      await readFile(path.join(root, "src/systems/contoso-retail/authority/Overview.mdx"), "utf8"),
      /title="Design Systems\/Contoso Retail\/Design authority\/Overview"/,
    );
    for (const section of ["components", "patterns", "prototypes"]) {
      assert.equal(
        existsSync(path.join(root, `src/systems/contoso-retail/${section}/README.md`)),
        true,
      );
    }

    const written = JSON.parse(await readFile(path.join(root, "component-registry.json"), "utf8"));
    assert.deepEqual(written.systems.map((system) => system.id), ["foundation", "shared-core", "fieldOps", "contoso-retail"]);
    assert.deepEqual(written.systems.at(-1), {
      id: "contoso-retail",
      title: "Contoso Retail",
      kind: "product-design-system",
      storyPrefix: "Design Systems/Contoso Retail",
      designProfile: "contoso-retail",
      colorMode: "light",
      colorModes: ["light"],
      designAuthority: "DESIGN.md",
      brandTerms: ["Contoso Retail"],
    });
    const exports = JSON.parse(await readFile(path.join(root, "package.json"), "utf8")).exports;
    assert.deepEqual(Object.keys(exports), [".", "./fieldOps", "./contoso-retail", "./styles.css"]);
    assert.equal(exports["./contoso-retail"].import, "./dist/contoso-retail.js");

    // Running it twice never overwrites the first system.
    const again = await createSystem({ id: "contoso-retail", title: "Contoso Retail" }, { root });
    assert.match(again.problems.join(), /already registered/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("a dry run writes nothing", async () => {
  const root = await fixture();
  try {
    const { problems, plan } = await createSystem({ id: "contoso", title: "Contoso" }, { root, dryRun: true });
    assert.deepEqual(problems, []);
    assert.equal(plan.files.length, 8);
    assert.equal(existsSync(path.join(root, "src/systems/contoso")), false);
    assert.deepEqual(JSON.parse(await readFile(path.join(root, "component-registry.json"), "utf8")), registry);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
