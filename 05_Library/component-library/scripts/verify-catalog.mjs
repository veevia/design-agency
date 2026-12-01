import { access, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const registryPath = path.join(root, "component-registry.json");
const registry = JSON.parse(await readFile(registryPath, "utf8"));
const packageJson = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
const productKind = "product-design-system";

// Shared Core ships from src/index.ts; each product system from its own entry,
// src/systems/<id>/index.ts, published as "<package>/<id>".
const entryFor = (systemId) =>
  registry.systems?.find((system) => system.id === systemId)?.kind === productKind
    ? `src/systems/${systemId}/index.ts`
    : "src/index.ts";
const entryExports = new Map();
async function valueExportsOf(entry) {
  if (!entryExports.has(entry)) {
    const code = await readFile(path.join(root, entry), "utf8").catch(() => "");
    entryExports.set(entry, collectValueExports(code));
  }
  return entryExports.get(entry);
}

// Value (runtime) names exported from src/index.ts; type-only exports do not count.
function collectValueExports(source) {
  const names = new Set();
  const code = source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
  for (const match of code.matchAll(/export\s+(type\s+)?\{([^}]*)\}/g)) {
    if (match[1]) continue;
    for (const raw of match[2].split(",")) {
      const specifier = raw.trim();
      if (!specifier || /^type\s/.test(specifier)) continue;
      const alias = specifier.split(/\s+as\s+/);
      names.add(alias[alias.length - 1].trim());
    }
  }
  for (const match of code.matchAll(
    /export\s+(?:declare\s+)?(?:const|let|var|function\*?|class|async\s+function)\s+([A-Za-z_$][\w$]*)/g,
  )) {
    names.add(match[1]);
  }
  return names;
}
const allowedMaturity = new Set(registry.maturity);
const allowedCategories = new Set(registry.categories ?? []);
const systemIds = new Set();
const systems = new Map(
  (registry.systems ?? []).map((system) => [system.id, system]),
);
const storySources = new Map();
const ids = new Set();
const exports = new Set();
const errors = [];

if (registry.version !== 2) {
  errors.push("component-registry.json version must be 2");
}

for (const requiredSystem of ["foundation", "shared-core"]) {
  if (!systems.has(requiredSystem)) {
    errors.push(`component-registry.json is missing system: ${requiredSystem}`);
  }
}

for (const system of registry.systems ?? []) {
  if (!system.id || systemIds.has(system.id)) {
    errors.push(`duplicate or empty system id: ${system.id}`);
  }
  systemIds.add(system.id);

  if (!system.storyPrefix) {
    errors.push(`${system.id} is missing storyPrefix`);
  }
  if (!system.designProfile) {
    errors.push(`${system.id} is missing designProfile`);
  }
  if (!["light", "dark", "system"].includes(system.colorMode)) {
    errors.push(`${system.id} has invalid colorMode: ${system.colorMode}`);
  }
  const modes = system.colorModes ?? [];
  if (modes.length === 0 || modes.some((mode) => !["light", "dark"].includes(mode))) {
    errors.push(`${system.id} must list supported colorModes from: light, dark`);
  }
  if (system.colorMode !== "system" && !modes.includes(system.colorMode)) {
    errors.push(`${system.id} default colorMode ${system.colorMode} is not in colorModes`);
  }

  if (system.designAuthority) {
    try {
      await access(path.resolve(root, system.designAuthority));
    } catch {
      errors.push(
        `${system.id} design authority does not exist: ${system.designAuthority}`,
      );
    }
  }
}

for (const item of registry.components) {
  if (!item.id || ids.has(item.id)) errors.push(`duplicate or empty component id: ${item.id}`);
  ids.add(item.id);

  if (!item.export || exports.has(item.export)) {
    errors.push(`duplicate or empty component export: ${item.export}`);
  }
  exports.add(item.export);

  if (!allowedMaturity.has(item.maturity)) {
    errors.push(`${item.id} has unknown maturity: ${item.maturity}`);
  }

  if (!allowedCategories.has(item.category)) {
    errors.push(`${item.id} has unknown category: ${item.category}`);
  }

  const system = systems.get(item.systemId);
  if (!system) {
    errors.push(`${item.id} has unknown systemId: ${item.systemId}`);
  }

  const entry = entryFor(item.systemId);
  if (!(await valueExportsOf(entry)).has(item.export)) {
    errors.push(`${item.id} is not exported as a value from ${entry}`);
  }

  // A product's components live in its own folder; Shared Core never does.
  const product = system?.kind === productKind;
  for (const field of ["source", "story"]) {
    const inOwnFolder = (item[field] ?? "").startsWith(`src/systems/${item.systemId}/`);
    const inAnyProduct = (item[field] ?? "").startsWith("src/systems/");
    if (product && !inOwnFolder) {
      errors.push(`${item.id} ${field} must live under src/systems/${item.systemId}/`);
    } else if (!product && inAnyProduct) {
      errors.push(`${item.id} ${field} belongs to ${item.systemId} but lives in a product folder`);
    }
  }

  for (const field of ["source", "story"]) {
    const relativePath = item[field];
    if (!relativePath) {
      errors.push(`${item.id} is missing ${field}`);
      continue;
    }

    const absolutePath = path.resolve(root, relativePath);
    if (!absolutePath.startsWith(`${root}${path.sep}`)) {
      errors.push(`${item.id} ${field} escapes the component library`);
      continue;
    }

    try {
      await access(absolutePath);
      if (field === "story" && system) {
        const source = storySources.get(absolutePath) ??
          await readFile(absolutePath, "utf8");
        storySources.set(absolutePath, source);
        if (!source.includes(`"${system.storyPrefix}/`)) {
          errors.push(
            `${item.id} story must live under the ${system.storyPrefix} namespace`,
          );
        }
      }
    } catch {
      errors.push(`${item.id} ${field} does not exist: ${relativePath}`);
    }
  }
}

// Maturity is earned by adoption, per the README promotion contract. `adoptedBy`
// lists repository files that import the package and use the export;
// `observedConsumers` only records where a local copy of the pattern exists.
const workspaceRoot = path.resolve(root, "../..");
const packageName = "@design-agency/component-library";
let adoptedCount = 0;
for (const item of registry.components) {
  const adopters = item.adoptedBy ?? [];
  const verified = [];
  for (const relativePath of adopters) {
    try {
      const source = await readFile(path.resolve(workspaceRoot, relativePath), "utf8");
      if (source.includes(packageName) && new RegExp(`\\b${item.export}\\b`).test(source)) {
        verified.push(relativePath);
      } else {
        errors.push(`${item.id} adoptedBy ${relativePath} does not import ${item.export} from ${packageName}`);
      }
    } catch {
      errors.push(`${item.id} adoptedBy file does not exist: ${relativePath}`);
    }
  }
  if (verified.length > 0) adoptedCount += 1;
  if (item.maturity === "validated" && verified.length < 1) {
    errors.push(`${item.id} is validated without a verified adoptedBy consumer`);
  }
  if (item.maturity === "stable" && verified.length < 2 && !item.stableDecision) {
    errors.push(`${item.id} is stable without two adoptedBy consumers or a stableDecision`);
  }
}

// Every product system has a folder, an entry, a profile and a package export,
// and every folder under src/systems is a registered product system.
const productIds = new Set(
  (registry.systems ?? []).filter((system) => system.kind === productKind).map((system) => system.id),
);
const systemFolders = await readdir(path.join(root, "src/systems"), { withFileTypes: true })
  .then((entries) => entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name))
  .catch(() => []);
for (const folder of systemFolders) {
  if (!productIds.has(folder)) errors.push(`src/systems/${folder} is not a registered product system`);
}
for (const id of productIds) {
  for (const required of [`src/systems/${id}/index.ts`, `src/systems/${id}/foundations/profile.ts`]) {
    try {
      await access(path.join(root, required));
    } catch {
      errors.push(`${id} is missing ${required}`);
    }
  }
  const exported = packageJson.exports?.[`./${id}`];
  if (!exported || !String(exported.import ?? "").endsWith(`/${id}.js`)) {
    errors.push(`package.json exports is missing "./${id}" pointing at dist/${id}.js`);
  }
  // Every product entry exports `profile`, so apps import the same name from any brand.
  if (!(await valueExportsOf(entryFor(id))).has("profile")) {
    errors.push(`src/systems/${id}/index.ts must export profile`);
  }
  const profile = await readFile(path.join(root, `src/systems/${id}/foundations/profile.ts`), "utf8").catch(() => "");
  const system = systems.get(id);
  if (profile && !profile.includes(`id: "${system.designProfile}"`)) {
    errors.push(`${id} profile.ts must declare id: "${system.designProfile}" to match its designProfile`);
  }
  if (profile && (system.colorModes ?? []).includes("dark") !== /\bdark:/.test(profile)) {
    errors.push(`${id} colorModes and profile.ts disagree about dark mode`);
  }
}

// A former name keeps old notes and prototypes findable; it must not name a current component.
const currentNames = new Set(registry.components.map((item) => item.name));
for (const item of registry.components) {
  for (const former of item.formerNames ?? []) {
    if (currentNames.has(former)) errors.push(`${item.id} formerNames ${former} is still a current component name`);
  }
}

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// A component scoped by a design decision names one its system's authority defines,
// such as "D-7" for a candidate held until a decision closes.
const authorityText = new Map();
for (const item of registry.components) {
  if (!item.decision) continue;
  const system = systems.get(item.systemId);
  if (!system?.designAuthority) {
    errors.push(`${item.id} names decision ${item.decision} but ${item.systemId} has no design authority`);
    continue;
  }
  if (!authorityText.has(system.id)) {
    authorityText.set(system.id, await readFile(path.resolve(root, system.designAuthority), "utf8").catch(() => ""));
  }
  if (!new RegExp(`^\\* ${escapeRegExp(item.decision)},`, "m").test(authorityText.get(system.id))) {
    errors.push(`${item.id} names decision ${item.decision}, which ${system.designAuthority} does not define`);
  }
}

// Data views must ship loading, error and empty stories next to the happy path.
const requiredStates = ["loading", "error", "empty"];
for (const item of registry.components) {
  if (item.maturity === "deprecated") {
    if (!item.replacedBy || !ids.has(item.replacedBy)) {
      errors.push(`${item.id} is deprecated without a valid replacedBy component`);
    }
  }

  if (!item.dataView) continue;
  const storyPath = path.resolve(root, item.story ?? "");
  const source = storySources.get(storyPath);
  for (const state of requiredStates) {
    const exportName = item.states?.[state];
    if (!exportName) {
      errors.push(`${item.id} is a data view without a ${state} story`);
      continue;
    }
    if (source && !new RegExp(`^export const ${exportName}\\b`, "m").test(source)) {
      errors.push(`${item.id} ${state} story ${exportName} is not exported from ${item.story}`);
    }
  }
}

// Foundation and Shared Core stay brand-neutral: no product system's brand
// terms in their sources or stories. Each product system declares its terms.
const neutralKinds = new Set(["reference", "brand-neutral"]);
const brandTerms = [];
for (const system of registry.systems ?? []) {
  if (system.brandTerms === undefined) continue;
  if (neutralKinds.has(system.kind)) {
    errors.push(`${system.id} is brand-neutral and must not declare brandTerms`);
    continue;
  }
  if (!Array.isArray(system.brandTerms) || system.brandTerms.some((term) => !term?.trim?.())) {
    errors.push(`${system.id} brandTerms must be a list of non-empty strings`);
    continue;
  }
  for (const term of system.brandTerms) {
    brandTerms.push({
      system: system.id,
      term,
      pattern: new RegExp(`\\b${escapeRegExp(term)}s?\\b`, "i"),
    });
  }
}
const neutralSystems = (registry.systems ?? []).filter((system) => neutralKinds.has(system.kind));
const brandExceptions = new Map();
for (const system of neutralSystems) {
  for (const exception of system.brandTermExceptions ?? []) {
    if (!exception.file || !exception.reason) {
      errors.push(`${system.id} brandTermExceptions entries need a file and a reason`);
      continue;
    }
    brandExceptions.set(path.resolve(root, exception.file), exception.reason);
  }
}
const neutralSystemIds = new Set(neutralSystems.map((system) => system.id));
const neutralFiles = new Set(
  registry.components
    .filter((item) => neutralSystemIds.has(item.systemId))
    .flatMap((item) => [item.source, item.story])
    .filter(Boolean)
    .map((file) => path.resolve(root, file)),
);
for (const file of neutralFiles) {
  if (brandExceptions.has(file)) continue;
  let source;
  try {
    source = storySources.get(file) ?? (await readFile(file, "utf8"));
  } catch {
    continue;
  }
  const lines = source.split("\n");
  for (const { system, term, pattern } of brandTerms) {
    const line = lines.findIndex((text) => pattern.test(text));
    if (line >= 0) {
      errors.push(
        `${path.relative(root, file)}:${line + 1} uses ${system} brand term "${term}"; brand-neutral systems must use generic copy`,
      );
    }
  }
}

if (errors.length > 0) {
  console.error(errors.map((error) => `ERROR  ${error}`).join("\n"));
  process.exitCode = 1;
} else {
  const dataViews = registry.components.filter((item) => item.dataView).length;
  const deprecated = registry.components.filter(
    (item) => item.maturity === "deprecated",
  ).length;
  console.log(
    `Catalog verified: ${registry.components.length} registered components, ${dataViews} data views with loading/error/empty stories, ${deprecated} deprecated, ${adoptedCount} adopted by a project.`,
  );
}
