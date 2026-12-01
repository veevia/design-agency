#!/usr/bin/env node
/**
 * Audits React/Vite/Next UI projects in the workspace against shared UI library guardrails.
 * Usage: node 05_Library/tools/audit-ui-libraries.mjs [--project <dir>] [--json]
 */

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const toolDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(toolDir, "../..");
const argv = process.argv.slice(2);
const jsonMode = argv.includes("--json");

const explicit = [];
for (let i = 0; i < argv.length; i += 1) {
  if (argv[i].startsWith("--project=")) explicit.push(argv[i].slice("--project=".length));
  else if (argv[i] === "--project" && argv[i + 1]) {
    explicit.push(argv[i + 1]);
    i += 1;
  }
}

const defaultProjects = [
  "05_Library/component-library",
  "05_Library/fde-resources",
  "05_Library/_starters/next-tailwind",
  "05_Library/_starters/fde-map-vite",
  "05_Library/_starters/local-map",
];

const targets = (explicit.length ? explicit : defaultProjects).map((p) => {
  if (explicit.length) {
    const fromCwd = resolve(process.cwd(), p);
    if (existsSync(join(fromCwd, "package.json"))) return fromCwd;
  }
  return resolve(root, p);
});
const FORBIDDEN_PACKAGES = new Set(["mapbox-gl", "lucide-react"]);
const problems = [];
const results = [];

for (const dir of targets) {
  const pkgFile = join(dir, "package.json");
  const rel = relative(root, dir) || ".";
  if (!existsSync(pkgFile)) {
    problems.push(`${rel}: missing package.json`);
    continue;
  }
  const pkg = JSON.parse(readFileSync(pkgFile, "utf8"));
  const deps = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) };
  const forbidden = Object.keys(deps).filter((name) => FORBIDDEN_PACKAGES.has(name));
  if (forbidden.length) {
    problems.push(`${rel}: forbidden UI/map package(s): ${forbidden.join(", ")}`);
  }
  results.push({
    project: rel,
    name: pkg.name,
    ok: forbidden.length === 0,
    dependencyCount: Object.keys(deps).length,
  });
}

const report = {
  schema: "agency-ui-library-audit/v1",
  ok: problems.length === 0,
  projects: results,
  problems,
};

if (jsonMode) {
  console.log(JSON.stringify(report, null, 2));
} else {
  for (const p of problems) console.error(`FAIL ${p}`);
  console.log(`ui-libraries: ${results.length} project(s) audited, ${problems.length} problem(s)`);
}
process.exit(problems.length ? 1 : 0);
