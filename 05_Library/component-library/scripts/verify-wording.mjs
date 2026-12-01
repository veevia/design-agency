// Checks user-facing copy in src/ against wording-vocabulary.json.
// Usage: node scripts/verify-wording.mjs
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(path.join(root, "package.json"));
const ts = require("typescript");

const actionTags = new Set([
  "Button",
  "ToggleButton",
  "CompoundButton",
  "SplitButton",
  "MenuButton",
  "MenuItem",
  "MenuItemRadio",
  "MenuItemCheckbox",
  "Link",
  "Tab",
  "BreadcrumbButton",
  "InteractionTagPrimary",
  "ToolbarButton",
]);
const copyAttributes = new Set(["aria-label", "title", "placeholder", "label", "description", "alt", "hint", "content", "header"]);
const copyProperties = new Set(["label", "title", "description", "summary", "detail", "note", "hint", "message", "text", "caption", "placeholder", "content"]);
const copySuffix = /(Label|Title|Description|Message|Text|Placeholder)$/;
// Props that label a button or menu item rather than a field or a region.
const actionProps = new Set(
  "actionLabel confirmLabel cancelLabel openLabel retryLabel approveLabel requestChangesLabel resetLabel dismissLabel submitLabel closeLabel saveLabel deleteLabel applyLabel primaryActionLabel secondaryActionLabel".split(" "),
);
const storyTitle = /^(Workspace|Foundations?|Shared Core|Design Systems)\//;
const verbs = new Set(
  "Open Close Dismiss Cancel Save Apply Record Remove Delete Clear Reset Undo Try Ask Download Export Share Add Create Edit Send Start Stop Show Upload Copy Approve Request Reject Hold Respond Connect Disconnect Archive Review Search Filter Select Choose Switch Message Finish Sync Verify Inspect Flag Override Collapse Expand View Go".split(" "),
);

const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// A hyphen joins words, so "user-facing" never matches "the user".
const phrase = (term) => new RegExp(`(^|[^\\p{L}\\p{N}-])${escape(term)}(s|es)?(?=$|[^\\p{L}\\p{N}-])`, "iu");

export function compileVocabulary(vocabulary) {
  const banned = vocabulary.bannedPhrases.map(({ term, rule }) => ({ term, rule, pattern: phrase(term) }));
  const retired = [];
  for (const concept of vocabulary.concepts) {
    if (concept.status !== "settled") continue;
    for (const { term, match } of concept.retired ?? []) {
      retired.push({
        term,
        match,
        canonical: concept.canonical,
        concept: concept.id,
        pattern:
          match === "label-exact"
            ? new RegExp(`^${escape(term)}[.…]?$`, "i")
            : match === "label-start"
              ? new RegExp(`^${escape(term)}(?=$|\\s)`, "i")
              : phrase(term),
      });
    }
  }
  return { banned, retired, exceptions: vocabulary.exceptions ?? [] };
}

/** Collects the user-facing strings in one source file; `action` marks action labels. */
export function collectCopy(fileName, code) {
  const sourceFile = ts.createSourceFile(fileName, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const copy = [];
  const lineOf = (node) => sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1;
  const textOf = (node) => {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
    if (ts.isTemplateExpression(node)) {
      return node.head.text + node.templateSpans.map((span) => `{…}${span.literal.text}`).join("");
    }
    return null;
  };
  const push = (node, text, action) => {
    const value = text?.replace(/\s+/g, " ").trim();
    if (!value || !/\p{L}/u.test(value) || storyTitle.test(value)) return;
    copy.push({ line: lineOf(node), text: value, action });
  };
  const tagName = (node) => node.tagName.getText(sourceFile);

  const visit = (node) => {
    if (ts.isJsxText(node)) {
      const parent = node.parent;
      const action = ts.isJsxElement(parent) && actionTags.has(tagName(parent.openingElement));
      push(node, node.getText(sourceFile), action);
    } else if (ts.isJsxAttribute(node) && node.initializer) {
      const name = node.name.getText(sourceFile);
      const value = ts.isJsxExpression(node.initializer) ? node.initializer.expression : node.initializer;
      if (value && (copyAttributes.has(name) || copySuffix.test(name))) {
        const owner = node.parent.parent;
        const onAction = (ts.isJsxOpeningElement(owner) || ts.isJsxSelfClosingElement(owner)) && actionTags.has(tagName(owner));
        push(node, textOf(value), actionProps.has(name) || (onAction && name === "aria-label"));
      }
    } else if (ts.isJsxExpression(node) && node.expression && ts.isJsxElement(node.parent)) {
      const value = textOf(node.expression);
      if (value !== null) push(node, value, actionTags.has(tagName(node.parent.openingElement)));
    } else if (ts.isPropertyAssignment(node) && !ts.isComputedPropertyName(node.name)) {
      const name = node.name.getText(sourceFile).replace(/^["']|["']$/g, "");
      if (copyProperties.has(name) || copySuffix.test(name)) push(node, textOf(node.initializer), actionProps.has(name));
    } else if ((ts.isParameter(node) || ts.isBindingElement(node)) && node.initializer) {
      const name = node.name.getText(sourceFile);
      if (copySuffix.test(name) || copyProperties.has(name) || name === "ariaLabel") {
        push(node, textOf(node.initializer), actionProps.has(name));
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return copy;
}

export function lintCopy(fileName, code, compiled) {
  const findings = [];
  const excepted = (rule, text) =>
    compiled.exceptions.some(
      (exception) => exception.file === fileName && exception.rule === rule && text.includes(exception.text),
    );
  const report = (entry, rule, message) => {
    if (!excepted(rule, entry.text)) findings.push({ file: fileName, line: entry.line, rule, message, text: entry.text });
  };

  for (const entry of collectCopy(fileName, code)) {
    const { text, action } = entry;
    for (const { term, rule, pattern } of compiled.banned) {
      if (pattern.test(text)) report(entry, rule, `remove "${term}"`);
    }
    for (const retired of compiled.retired) {
      if (retired.match !== "phrase" && !action) continue;
      if (retired.pattern.test(text)) {
        report(entry, "retired-term", `"${retired.term}" is retired; use "${retired.canonical}" (${retired.concept})`);
      }
    }
    if (/\.\.\.(?!\s*\{)/.test(text) && !/\{…\}/.test(text.replace(/\.\.\./, ""))) {
      report(entry, "punctuation", 'use the ellipsis character "…", not three dots');
    }
    if (/[\p{L}\p{N})]!(?=$|[\s"'.,])/u.test(text)) report(entry, "punctuation", "remove the exclamation mark");
    if (/^(error|warning|failed)\s*:/i.test(text)) report(entry, "error", 'say what failed instead of an "Error:" prefix');
    if (/(^|\s)\d{1,2}\/\d{1,2}\/\d{2,4}(?=$|\s|[.,])/.test(text)) report(entry, "dates", 'write dates as "Jul 31, 2026"');
    if (action) {
      const words = text.split(" ");
      if (words.length >= 2 && verbs.has(words[0]) && /^[A-Z][a-z]+$/.test(words[1])) {
        report(entry, "sentence-case", "use sentence case in action labels");
      }
    }
  }
  return findings;
}

async function main() {
  const vocabulary = JSON.parse(await readFile(path.join(root, "wording-vocabulary.json"), "utf8"));
  const compiled = compileVocabulary(vocabulary);
  const files = execFileSync("git", ["ls-files", "-co", "--exclude-standard", "src"], { cwd: root, encoding: "utf8" })
    .split("\n")
    // A tracked file moved in the working tree is still listed until it is staged.
    .filter((file) => file && existsSync(path.join(root, file)))
    .filter((file) => /\.tsx$/.test(file) && !file.includes(".generated."));
  const findings = [];
  for (const file of files) {
    findings.push(...lintCopy(file, await readFile(path.join(root, file), "utf8"), compiled));
  }
  for (const exception of compiled.exceptions) {
    if (!exception.reason) findings.push({ file: exception.file, line: 0, rule: "exception", message: "exceptions need a reason", text: exception.text });
  }
  if (findings.length > 0) {
    console.error(
      findings.map((f) => `ERROR  ${f.file}:${f.line} [${f.rule}] ${f.message}: "${f.text}"`).join("\n"),
    );
    console.error(`\n${findings.length} wording finding(s). Rules: wording-vocabulary.json, Storybook "Shared Core/Core contracts/Wording".`);
    process.exitCode = 1;
    return;
  }
  const settled = vocabulary.concepts.filter((concept) => concept.status === "settled").length;
  console.log(
    `Wording verified: ${files.length} files, ${settled} settled terms, ${compiled.retired.length} retired terms and ${compiled.banned.length} banned phrases enforced.`,
  );
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();
