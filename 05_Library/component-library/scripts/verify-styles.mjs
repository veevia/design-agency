// Checks makeStyles and inline style values in src/ against the token system.
// Usage: node scripts/verify-styles.mjs
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(path.join(root, "package.json"));
const ts = require("typescript");

// Values an authority specifies outright, or offsets that reserve room for a
// positioned element. Each needs a reason.
export const styleExceptions = [
  {
    file: "src/systems/fieldOps/foundations/fieldOps-style-hooks.ts",
    rules: ["spacing-token", "radius-token"],
    reason: "ClientSystem DESIGN.md component recipes: 6 px by 14 px control padding and a 12 px card radius.",
  },
  {
    file: "src/components/navigation/GlobalSearch.tsx",
    rules: ["spacing-token"],
    reason: "Reserves room for the absolutely positioned search icon and shortcut hint.",
  },
];

// Files that define a palette or recipe values, so literal colors, Fluent color
// tokens and CSS variable definitions belong there: Shared Core's themes and
// every product system's foundations/*-theme.ts and *-tokens.ts.
const themeFiles = /^src\/(foundations|systems\/[^/]+\/foundations)\/([\w-]+-(?:theme|tokens)|color-modes\.generated)\.ts$/;
const fluentSpacing = new Set(["2px", "4px", "6px", "8px", "10px", "12px", "16px", "20px", "24px", "32px"]);
const spacingKeys = /^(gap|rowGap|columnGap|padding|margin)(Top|Bottom|Left|Right|Inline|Block|InlineStart|InlineEnd|BlockStart|BlockEnd)?$/;
const colorLiteral = /#[0-9a-f]{3,8}\b|\b(rgba?|hsla?)\(/i;

export async function definedVariables() {
  const defined = new Set();
  const cssFiles = ["../_starters/next-tailwind/src/app/globals.css", "src/styles.css", "src/fonts.css"];
  for (const file of cssFiles) {
    const css = await readFile(path.join(root, file), "utf8").catch(() => "");
    for (const match of css.matchAll(/(--[\w-]+)\s*:/g)) defined.add(match[1]);
  }
  const tracked = execFileSync("git", ["ls-files", "-co", "--exclude-standard", "src"], { cwd: root, encoding: "utf8" }).split("\n")
    // A tracked file moved in the working tree is still listed until it is staged.
    .filter((file) => file && existsSync(path.join(root, file)));
  for (const file of tracked.filter((candidate) => themeFiles.test(candidate))) {
    const code = await readFile(path.join(root, file), "utf8");
    for (const match of code.matchAll(/"([a-z][\w-]+)"\s*:/g)) defined.add(`--${match[1]}`);
  }
  return defined;
}

export function lintStyles(fileName, code, defined) {
  const findings = [];
  const sourceFile = ts.createSourceFile(fileName, code, ts.ScriptTarget.Latest, true, fileName.endsWith(".ts") ? ts.ScriptKind.TS : ts.ScriptKind.TSX);
  const lineOf = (node) => sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1;
  const exempt = (rule) =>
    styleExceptions.some((exception) => exception.file === fileName && exception.rules.includes(rule));
  const report = (node, rule, message, value) => {
    if (!exempt(rule)) findings.push({ file: fileName, line: lineOf(node), rule, message, value });
  };
  const localVariables = new Set([...code.matchAll(/["'](--[\w-]+)["']\s*:/g)].map((match) => match[1]));

  const checkValue = (property, key, value) => {
    const raw = value.getText(sourceFile);
    const literal = ts.isStringLiteral(value) || ts.isNoSubstitutionTemplateLiteral(value) || ts.isNumericLiteral(value);
    const text = literal ? value.text : raw;
    if (colorLiteral.test(raw)) report(property, "color-token", "use a var(--color-*) role, not a literal color", raw);
    if (key === "textTransform" && /uppercase|capitalize/.test(raw)) {
      report(property, "sentence-case", "write the copy in sentence case instead of transforming it", raw);
    }
    if (key === "letterSpacing" && literal && /^[0-9.]+(em|px|rem)$/.test(text) && parseFloat(text) > 0) {
      report(property, "tracking", "labels use normal tracking; neither authority tracks text positively", raw);
    }
    if (/^(fontSize|fontWeight|lineHeight|fontFamily)$/.test(key) && literal && !/^(inherit|normal|0)$/.test(text)) {
      report(property, "type-token", "take type from tokens.fontSize*, fontWeight*, lineHeight* or fontFamily*", raw);
    }
    // Elevation comes from tokens.shadow* or var(--elevation-*). A ring or fill
    // drawn in a color role, such as a selection edge, is allowed.
    if (key === "boxShadow" && raw !== '"none"' && !/tokens\.shadow|var\(--(elevation-|color-)/.test(raw)) {
      report(property, "elevation-token", "use tokens.shadow* or var(--elevation-*)", raw);
    }
    if (/[Rr]adius$/.test(key) && literal && /^\d+(\.\d+)?px$/.test(text)) {
      report(property, "radius-token", "use tokens.borderRadius*", raw);
    }
    if (spacingKeys.test(key) && literal && fluentSpacing.has(text)) {
      report(property, "spacing-token", `${text} is a Fluent spacing step; use the token`, raw);
    }
    if (key === "clip" && /rect\(0,? 0,? 0,? 0\)/.test(raw) && !fileName.endsWith("style-recipes.ts")) {
      report(property, "recipe", "spread visuallyHidden from src/foundations/style-recipes.ts", raw);
    }
  };

  const visitStyleObject = (object) => {
    for (const property of object.properties) {
      if (ts.isSpreadAssignment(property)) continue;
      if (!ts.isPropertyAssignment(property)) continue;
      const key = property.name.getText(sourceFile).replace(/^["']|["']$/g, "");
      if (ts.isObjectLiteralExpression(property.initializer)) visitStyleObject(property.initializer);
      else checkValue(property, key, property.initializer);
    }
  };

  const visit = (node) => {
    if (ts.isCallExpression(node) && node.expression.getText(sourceFile) === "makeStyles") {
      const [styles] = node.arguments;
      if (styles && ts.isObjectLiteralExpression(styles)) visitStyleObject(styles);
    }
    if (ts.isJsxAttribute(node) && node.name.getText(sourceFile) === "style" && node.initializer && ts.isJsxExpression(node.initializer)) {
      const expression = node.initializer.expression;
      if (expression && ts.isObjectLiteralExpression(expression)) visitStyleObject(expression);
    }
    // 12 px is the smallest text either authority allows; Base100 and Caption2 are 10 px.
    if (ts.isPropertyAccessExpression(node) && node.expression.getText(sourceFile) === "tokens" && node.name.text === "fontSizeBase100") {
      report(node, "min-text-size", "text is at least 12 px; use tokens.fontSizeBase200", node.getText(sourceFile));
    }
    if (ts.isJsxOpeningLikeElement(node) && node.tagName.getText(sourceFile) === "Caption2") {
      report(node, "min-text-size", "Caption2 is 10 px; use Caption1", "Caption2");
    }
    if (!themeFiles.test(fileName) && ts.isPropertyAccessExpression(node) && node.expression.getText(sourceFile) === "tokens" && /^color[A-Z]/.test(node.name.text)) {
      report(node, "color-token", "use a var(--color-*) role so every profile and mode resolves it", node.getText(sourceFile));
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);

  for (const match of code.matchAll(/var\((--[\w-]+)/g)) {
    const name = match[1];
    const fluent = /^--(fui|fluent)-/.test(name) || /^--[a-z]+[A-Z]/.test(name);
    if (fluent || defined.has(name) || localVariables.has(name)) continue;
    const line = code.slice(0, match.index).split("\n").length;
    findings.push({ file: fileName, line, rule: "undefined-variable", message: "no theme, starter or local definition", value: name });
  }
  return findings;
}

async function main() {
  const defined = await definedVariables();
  const files = execFileSync("git", ["ls-files", "-co", "--exclude-standard", "src"], { cwd: root, encoding: "utf8" })
    .split("\n")
    // A tracked file moved in the working tree is still listed until it is staged.
    .filter((file) => file && existsSync(path.join(root, file)))
    .filter((file) => /\.tsx?$/.test(file) && !file.endsWith(".d.ts"));
  const findings = [];
  for (const file of files) findings.push(...lintStyles(file, await readFile(path.join(root, file), "utf8"), defined));
  for (const exception of styleExceptions) {
    if (!exception.reason) findings.push({ file: exception.file, line: 0, rule: "exception", message: "needs a reason", value: "" });
  }
  if (findings.length > 0) {
    console.error(findings.map((f) => `ERROR  ${f.file}:${f.line} [${f.rule}] ${f.message}: ${f.value}`).join("\n"));
    console.error(`\n${findings.length} style finding(s).`);
    process.exitCode = 1;
    return;
  }
  console.log(`Styles verified: ${files.length} files use tokens for color, type, spacing, radius and elevation; ${styleExceptions.length} reasoned exceptions.`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();
