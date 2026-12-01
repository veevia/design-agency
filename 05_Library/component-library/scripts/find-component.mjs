import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { extractComponentProps } from "./agent-context.mjs";

/**
 * Search the component registry before building UI:
 *   npm run find -- heatmap
 *   npm run find -- "status badge" --system fieldOps
 * Matches ids, names, former names, categories, `uses` keywords and the files
 * the pattern was seen in (`observedConsumers`); every term must match.
 */
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const registry = JSON.parse(await readFile(path.join(root, "component-registry.json"), "utf8"));

const args = process.argv.slice(2);
const systemFlag = args.indexOf("--system");
const system = systemFlag >= 0 ? args[systemFlag + 1] : undefined;
const terms = args
  .filter((_, index) => systemFlag < 0 || (index !== systemFlag && index !== systemFlag + 1))
  .join(" ")
  .toLowerCase()
  .split(/[\s,]+/)
  .filter(Boolean);

if (terms.length === 0) {
  console.error("Usage: npm run find -- <keywords> [--system shared-core|fieldOps]");
  process.exit(1);
}

// Prototype files the pattern was seen in, such as CopilotDock for AssistantRail.
const observedNames = (item) => [
  ...new Set((item.observedConsumers ?? []).map((file) => path.basename(file).replace(/\.[^.]+$/, ""))),
];

const haystack = (item) =>
  [
    item.id,
    item.name,
    ...(item.formerNames ?? []),
    item.category,
    item.uiCategory ?? "",
    item.purpose ?? "",
    item.fluentBase ?? "",
    item.systemId,
    ...(item.uses ?? []),
    ...observedNames(item),
  ]
    .join(" ")
    .toLowerCase();

const exactName = (item) =>
  [item.name, ...(item.formerNames ?? [])].some((name) => name.toLowerCase() === terms.join(""));

const matches = registry.components
  .filter((item) => !system || item.systemId === system)
  .filter((item) => terms.every((term) => haystack(item).includes(term)))
  // Deprecated last; an exact current or observed name first.
  .sort(
    (left, right) =>
      Number(left.maturity === "deprecated") - Number(right.maturity === "deprecated") ||
      Number(exactName(right)) - Number(exactName(left)),
  );

if (matches.length === 0) {
  console.log(`No registered component matches "${terms.join(" ")}".`);
  console.log("Check Fluent UI next; if the pattern recurs in two projects, add it here.");
  process.exit(0);
}

for (const item of matches) {
  const flags = [
    item.maturity,
    item.dataView ? "loading/error/empty" : undefined,
    item.replacedBy ? `use ${item.replacedBy}` : undefined,
    item.decision ? `scoped by ${item.decision}` : undefined,
  ].filter(Boolean);
  console.log(`${item.name}  (${item.systemId} · ${flags.join(" · ")})`);
  const system = registry.systems.find((candidate) => candidate.id === item.systemId);
  const entry = system?.kind === "product-design-system" ? `/${system.id}` : "";
  console.log(`  import { ${item.export} } from "@design-agency/component-library${entry}";`);
  const propList = extractComponentProps(item.source, item.export);
  if (propList.length) console.log(`  props  { ${propList.join(", ")} }`);
  if (item.uiCategory) console.log(`  group  ${item.uiCategory}`);
  if (item.purpose) console.log(`  when   ${item.purpose}`);
  if (item.fluentBase) console.log(`  fluent ${item.fluentBase}`);
  console.log(`  source ${item.source}`);
  console.log(`  story  ${item.story}`);
  console.log(`  uses   ${(item.uses ?? []).join(", ")}`);
  if (item.formerNames?.length) console.log(`  formerly ${item.formerNames.join(", ")}`);
  const seenIn = observedNames(item).filter((name) => name !== item.name);
  if (seenIn.length) console.log(`  seen in ${seenIn.join(", ")}`);
}
