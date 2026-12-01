// Scaffolds a product design system as a sibling of the existing ones.
// Usage: npm run new:system -- <id> "<Title>" [--authority <path to DESIGN.md>] [--dry-run]
//   id         kebab-case package name, such as "contoso" -> "@design-agency/component-library/contoso"
//   Title      sidebar name, such as "Contoso" -> "Design Systems/Contoso"
//   authority  the brand's DESIGN.md, relative to this library
// Storybook, the library build and the boundary checks discover the new system
// from component-registry.json; nothing else needs registering.
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const defaultRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const productKind = "product-design-system";
// Names the package or the shared layers already use.
const reservedIds = new Set(["index", "styles", "shared", "shared-core", "foundation", "foundations", "catalog", "systems"]);

const camel = (id) => id.replace(/-([a-z0-9])/g, (_, letter) => letter.toUpperCase());

/** Returns the reasons the id, title or authority cannot be used; empty when they can. */
export function validateSystem({ id, title, authority }, { registry, root }) {
  const problems = [];
  if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(id ?? "")) problems.push(`id "${id ?? ""}" must be kebab-case, such as "contoso"`);
  if (reservedIds.has(id)) problems.push(`id "${id}" is reserved`);
  if (!/^[A-Za-z0-9][A-Za-z0-9 &.-]*$/.test(title ?? "")) problems.push(`title "${title ?? ""}" must be a plain name with no "/"`);
  for (const system of registry.systems ?? []) {
    if (system.id === id) problems.push(`a system with id "${id}" is already registered`);
    if (system.title === title) problems.push(`a system titled "${title}" is already registered`);
  }
  if (id && existsSync(path.join(root, "src/systems", id))) problems.push(`src/systems/${id} already exists`);
  if (authority && !existsSync(path.resolve(root, authority))) problems.push(`authority ${authority} does not exist`);
  return problems;
}

/** The files, registry entry and package export for a new system. Pure: writes nothing. */
export function planSystem({ id, title, authority }) {
  const base = `src/systems/${id}`;
  const theme = `${camel(id)}LightTheme`;
  const profileAlias = `${camel(id)}Profile`;
  const prefix = `Design Systems/${title}`;
  const authorityLine = authority
    ? `Its rules come from \`${authority}\`. Where this Storybook and that file disagree, the file wins.`
    : `No DESIGN.md is registered yet. Add it as \`designAuthority\` on the \`${id}\` entry in \`component-registry.json\`.`;

  const files = [
    {
      path: `${base}/index.ts`,
      content: `// ${title} product design system. Import from "@design-agency/component-library/${id}";
// Shared Core comes from the package root. Wrap screens in <WorkspaceProvider profile={${profileAlias}}>.
export { profile, ${profileAlias} } from "./foundations/profile";
export { ${theme} } from "./foundations/${id}-theme";
`,
    },
    {
      path: `${base}/foundations/${id}-theme.ts`,
      content: `import type { Theme } from "@fluentui/react-components";
import { masterPresentLightTheme } from "../../../foundations/master-present-theme";

/**
 * ${title} light theme. It starts as a copy of Shared Core's neutral theme:
 * replace the color-* roles and the Fluent brand ramp with values from DESIGN.md.
 */
export const ${theme}: Theme = {
  ...masterPresentLightTheme,
};
`,
    },
    {
      path: `${base}/foundations/profile.ts`,
      content: `import type { DesignProfile } from "../../../foundations/design-profile";
import { ${theme} } from "./${id}-theme";

/** ${title} is light-only until its DESIGN.md defines a dark palette. */
export const profile: DesignProfile = {
  id: "${id}",
  light: ${theme},
};

export const ${profileAlias} = profile;
`,
    },
    {
      path: `${base}/foundations/ColorRoles.stories.tsx`,
      content: `import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { ColorRoles } from "../../../catalog/shared-core/ColorRoles";

const meta = {
  title: "${prefix}/Foundations/Color roles",
  component: ColorRoles,
  parameters: {
    layout: "padded",
  },
} satisfies Meta<typeof ColorRoles>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Roles: Story = {
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("Primary")).toBeVisible();
    await expect(canvasElement.querySelector('[data-design-profile="${id}"]')).toBeInTheDocument();
  },
};
`,
    },
    {
      path: `${base}/authority/Overview.mdx`,
      content: `import { Meta } from "@storybook/addon-docs/blocks";

<Meta title="${prefix}/Design authority/Overview" />

# ${title}

${title} is a product design system built on Shared Core. ${authorityLine}

## Sections

* **Design authority** (\`${base}/authority/\`): the DESIGN.md this system follows, its audits and coverage.
* **Foundations** (\`${base}/foundations/\`): the design profile, theme, color roles, type and wording.
* **Components** (\`${base}/components/\`): branded components organized under the 9 UI usage categories.
* **Patterns** (\`${base}/patterns/\`): branded multi-component workflow compositions.
* **Prototypes** (\`${base}/prototypes/\`): Storybook screen compositions and HTML prototype references.

## Next steps

1. Replace the neutral values in \`foundations/${id}-theme.ts\` with the DESIGN.md palette.
2. List the brand's names in \`brandTerms\` so Shared Core can never use them.
3. Before building a component, run \`npm run agent:context -- --system ${id}\` and \`npm run find -- <need>\` to reuse Shared Core first.
4. Register each component with \`"systemId": "${id}"\` and \`"uiCategory"\`, and export it from \`${base}/index.ts\`.
5. Record the first visual references with \`npm run test-storybook:update-visual -- ${base}\`, review them,
   then run \`npm run check\`.
`,
    },
    {
      path: `${base}/components/README.md`,
      content: `# ${title} — Components

Place ${title}-specific components here when Shared Core does not already provide the contract.
Use the nine canonical \`uiCategory\` values in \`component-registry.json\` and under \`${prefix}/Components/<category>/...\`:

1. \`Buttons and actions\`
2. \`Navigation\`
3. \`Inputs and forms\`
4. \`Titles and headers\`
5. \`Cards and containers\`
6. \`Notifications and status\`
7. \`Tables and lists\`
8. \`Data visualization\`
9. \`AI and provenance\`
`,
    },
    {
      path: `${base}/patterns/README.md`,
      content: `# ${title} — Patterns

Place multi-component workflow patterns specific to ${title} here, story-prefixed under \`${prefix}/Patterns/...\`, and export public contracts from \`../index.ts\`.
`,
    },
    {
      path: `${base}/prototypes/README.md`,
      content: `# ${title} — Prototypes

Place Storybook-only screen compositions and \`HtmlPrototypeFrame\` references here under \`${prefix}/Prototypes/...\`. Prototype fixtures are never re-exported from \`../index.ts\`.
`,
    },
  ];

  const system = {
    id,
    title,
    kind: productKind,
    storyPrefix: prefix,
    designProfile: id,
    colorMode: "light",
    colorModes: ["light"],
    ...(authority ? { designAuthority: authority } : {}),
    brandTerms: [title],
  };
  const packageExport = { types: `./dist/types/systems/${id}/index.d.ts`, import: `./dist/${id}.js` };
  return { files, system, packageExport };
}

/** Adds the system after the last product system, keeping the registry's order. */
export function addToRegistry(registry, system) {
  const systems = [...(registry.systems ?? [])];
  const lastProduct = systems.map((entry) => entry.kind).lastIndexOf(productKind);
  systems.splice(lastProduct === -1 ? systems.length : lastProduct + 1, 0, system);
  return { ...registry, systems };
}

/** Adds "./<id>" before the stylesheet export so product entries stay together. */
export function addToPackage(packageJson, id, packageExport) {
  const exports = {};
  for (const [key, value] of Object.entries(packageJson.exports ?? {})) {
    if (key === "./styles.css") exports[`./${id}`] = packageExport;
    exports[key] = value;
  }
  if (!exports[`./${id}`]) exports[`./${id}`] = packageExport;
  return { ...packageJson, exports };
}

export async function createSystem(options, { root = defaultRoot, dryRun = false } = {}) {
  const registryPath = path.join(root, "component-registry.json");
  const packagePath = path.join(root, "package.json");
  const registry = JSON.parse(await readFile(registryPath, "utf8"));
  const problems = validateSystem(options, { registry, root });
  if (problems.length) return { problems };

  const plan = planSystem(options);
  if (!dryRun) {
    for (const file of plan.files) {
      await mkdir(path.dirname(path.join(root, file.path)), { recursive: true });
      await writeFile(path.join(root, file.path), file.content, { flag: "wx" });
    }
    await writeFile(registryPath, `${JSON.stringify(addToRegistry(registry, plan.system), null, 2)}\n`);
    const packageJson = JSON.parse(await readFile(packagePath, "utf8"));
    await writeFile(packagePath, `${JSON.stringify(addToPackage(packageJson, options.id, plan.packageExport), null, 2)}\n`);
  }
  return { problems: [], plan };
}

function parseArgs(argv) {
  const positional = [];
  const options = { dryRun: false };
  for (let index = 0; index < argv.length; index += 1) {
    if (argv[index] === "--dry-run") options.dryRun = true;
    else if (argv[index] === "--authority") options.authority = argv[(index += 1)];
    else positional.push(argv[index]);
  }
  [options.id, options.title] = positional;
  return options;
}

async function main() {
  const { dryRun, ...options } = parseArgs(process.argv.slice(2));
  const { problems, plan } = await createSystem(options, { dryRun });
  if (problems.length) {
    for (const problem of problems) console.error(`ERROR  ${problem}`);
    console.error('\nUsage: npm run new:system -- <id> "<Title>" [--authority <path to DESIGN.md>] [--dry-run]');
    process.exitCode = 1;
    return;
  }
  const verb = dryRun ? "Would create" : "Created";
  for (const file of plan.files) console.log(`${verb} ${file.path}`);
  console.log(`${dryRun ? "Would register" : "Registered"} "${plan.system.storyPrefix}" and the "./${options.id}" package export.`);
  if (!options.authority) console.log("No --authority given: add designAuthority to the registry entry once DESIGN.md exists.");
  if (!dryRun) {
    console.log(`Next: npm run storybook, then npm run test-storybook:update-visual -- src/systems/${options.id}, then npm run check.`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
