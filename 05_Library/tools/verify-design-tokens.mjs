#!/usr/bin/env node
/**
 * Validates governed DESIGN.md files and CSS token bundles under 05_Library/.
 * Usage: node 05_Library/tools/verify-design-tokens.mjs [--check] [--write] [--root <dir>] [--file <DESIGN.md>] [--json]
 */

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const toolDir = dirname(fileURLToPath(import.meta.url));
const defaultRoot = resolve(toolDir, "../..");
const argv = process.argv.slice(2);
const args = new Set(argv);

function optionValues(flag) {
  const out = [];
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i].startsWith(`${flag}=`)) out.push(argv[i].slice(flag.length + 1));
    else if (argv[i] === flag && argv[i + 1]) {
      out.push(argv[i + 1]);
      i += 1;
    }
  }
  return out;
}

const root = resolve(optionValues("--root")[0] ?? defaultRoot);
const explicitFiles = optionValues("--file");
const jsonMode = args.has("--json");

const defaultTargets = [
  "05_Library/design-system/master-present-DESIGN.md",
  "05_Library/design-system/design_md/master-DESIGN.md",
  "05_Library/design-system/design_md/Present_design.md",
].filter((rel) => existsSync(join(root, rel)));

const targets = explicitFiles.length
  ? explicitFiles.map((f) => resolve(root, f))
  : defaultTargets.map((f) => join(root, f));

const HEX_RE = /^#[0-9A-Fa-f]{6}$/;
const problems = [];
const checked = [];

for (const filePath of targets) {
  const rel = relative(root, filePath);
  if (!existsSync(filePath)) {
    problems.push(`${rel}: file does not exist`);
    continue;
  }
  const text = readFileSync(filePath, "utf8");
  const hasFrontmatter = text.startsWith("---\n");
  const hexMatches = text.match(/#[0-9A-Fa-f]{6}\b/g) ?? [];
  if (!hasFrontmatter && !text.startsWith("# ")) {
    problems.push(`${rel}: expected YAML front-matter or H1 heading`);
  }
  if (hexMatches.length < 4) {
    problems.push(`${rel}: expected semantic hex color tokens (found ${hexMatches.length})`);
  }
  for (const h of hexMatches.slice(0, 20)) {
    if (!HEX_RE.test(h)) problems.push(`${rel}: malformed hex color ${h}`);
  }
  checked.push({ file: rel, tokenColorsFound: hexMatches.length });
}

const cssBundle = join(root, "05_Library/component-library/tokens/master-present.css");
if (!explicitFiles.length && existsSync(cssBundle)) {
  const css = readFileSync(cssBundle, "utf8");
  for (const requiredVar of ["--color-canvas", "--color-surface", "--color-ink", "--color-accent"]) {
    if (!css.includes(requiredVar)) {
      problems.push(`05_Library/component-library/tokens/master-present.css: missing ${requiredVar}`);
    }
  }
  checked.push({ file: "05_Library/component-library/tokens/master-present.css", status: "verified" });
}

const report = {
  schema: "agency-design-tokens-audit/v1",
  ok: problems.length === 0,
  checked,
  problems,
};

if (jsonMode) {
  console.log(JSON.stringify(report, null, 2));
} else {
  if (problems.length) {
    for (const p of problems) console.error(`FAIL ${p}`);
  }
  console.log(`design-tokens: ${checked.length} file(s) checked, ${problems.length} problem(s)`);
}
process.exit(problems.length ? 1 : 0);
