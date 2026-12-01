// Enforces the library's dependency direction:
//   Foundations (Fluent) <- Shared Core <- each product system, never sideways.
// Usage: node scripts/verify-boundaries.mjs
import { existsSync, statSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Storybook-only pages inside a product system: never part of its package.
const productDocsFolders = new Set(["authority", "prototypes"]);

/**
 * Where a library file sits. `zone` is "shared", "system", "catalog" or
 * "outside"; `docs` marks Storybook-only files that are never packaged.
 */
export function classify(relativePath) {
  const file = relativePath.split(path.sep).join("/");
  if (!file.startsWith("src/")) return { zone: "outside", docs: true, system: null };
  const story = /\.stories\.tsx?$|\.mdx$/.test(file);
  const system = /^src\/systems\/([^/]+)\//.exec(file);
  if (system) {
    const folder = file.split("/")[3];
    return { zone: "system", system: system[1], docs: story || productDocsFolders.has(folder) };
  }
  if (file.startsWith("src/catalog/")) {
    // Workspace pages describe every system; Fluent and Shared Core pages stay neutral.
    const section = /^src\/catalog\/([^/]+)\//.exec(file)?.[1] ?? "workspace";
    return { zone: section === "workspace" ? "catalog" : "shared", docs: true, system: null };
  }
  return { zone: "shared", docs: story, system: null };
}

export function importsOf(code) {
  const specifiers = [];
  const pattern = /(?:\bfrom\s*|\bimport\s*\(?\s*)["']([^"']+)["']/g;
  for (const match of code.matchAll(pattern)) specifiers.push(match[1]);
  return specifiers;
}

function resolveImport(fromFile, specifier) {
  if (!specifier.startsWith(".")) return null;
  const base = path.resolve(root, path.dirname(fromFile), specifier);
  for (const candidate of [base, ...[".ts", ".tsx", ".mjs", ".json", ".css"].map((ext) => base + ext), path.join(base, "index.ts")]) {
    if (existsSync(candidate) && statSync(candidate).isFile()) return path.relative(root, candidate);
  }
  return path.relative(root, base);
}

/** Returns a message when importing `target` from `source` crosses a boundary. */
export function violation(source, target) {
  const from = classify(source);
  const to = classify(target);
  if (to.zone === "system" && from.zone === "shared") {
    return "Shared Core and Foundations must not import a product system; the product passes its profile or props in";
  }
  if (to.zone === "system" && from.zone === "system" && to.system !== from.system) {
    return `product systems are siblings: ${from.system} must not import ${to.system}`;
  }
  if (!from.docs && to.docs) {
    return to.zone === "outside"
      ? "packaged code must not import files outside src/"
      : "packaged code must not import Storybook-only pages or stories";
  }
  return null;
}

async function main() {
  const files = execFileSync("git", ["ls-files", "-co", "--exclude-standard", "src"], { cwd: root, encoding: "utf8" })
    .split("\n")
    .filter((file) => /\.(tsx?|mdx)$/.test(file) && existsSync(path.join(root, file)));
  const findings = [];
  for (const file of files) {
    const code = await readFile(path.join(root, file), "utf8");
    for (const specifier of importsOf(code)) {
      const target = resolveImport(file, specifier);
      if (!target) continue;
      const message = violation(file, target);
      if (message) findings.push(`${file} -> ${target}: ${message}`);
    }
  }
  if (findings.length > 0) {
    console.error(findings.map((finding) => `ERROR  ${finding}`).join("\n"));
    console.error(`\n${findings.length} boundary violation(s).`);
    process.exitCode = 1;
    return;
  }
  console.log(`Boundaries verified: ${files.length} files; Shared Core imports no product, products import no sibling, packages import no Storybook pages.`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();
