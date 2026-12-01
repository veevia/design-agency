#!/usr/bin/env node
// Deterministic AI-agent build pack and screen-recipe generator for workspace design systems.
// Usage:
//   npm --prefix 05_Library/component-library run agent:context -- --system fieldOps
//   npm --prefix 05_Library/component-library run agent:context -- --system fieldOps --recipe overview --target 01_Project-Hubs/01_ClientSystem/03_build/new-app/web
//   npm --prefix 05_Library/component-library run agent:context -- --system fieldOps --json
import { existsSync, readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const libraryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const workspaceRoot = path.resolve(libraryRoot, "../..");
const require = createRequire(path.join(libraryRoot, "package.json"));
const ts = require("typescript");

const propCache = new Map();

/** Extracts top-level prop keys (marking optional ones with `?`) from a component's source AST. */
export function extractComponentProps(relativeSourcePath, exportName, root = libraryRoot) {
  const cacheKey = `${relativeSourcePath}#${exportName}`;
  if (propCache.has(cacheKey)) return propCache.get(cacheKey);
  const fullPath = path.join(root, relativeSourcePath);
  if (!existsSync(fullPath)) return [];

  const code = readFileSync(fullPath, "utf8");
  const sf = ts.createSourceFile(fullPath, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const typeDecls = new Map();
  let fnParamNode = null;

  for (const stmt of sf.statements) {
    if (ts.isTypeAliasDeclaration(stmt)) {
      typeDecls.set(stmt.name.text, stmt.type);
    } else if (ts.isInterfaceDeclaration(stmt)) {
      typeDecls.set(stmt.name.text, stmt);
    } else if (ts.isFunctionDeclaration(stmt) && stmt.name?.text === exportName && stmt.parameters[0]) {
      fnParamNode = stmt.parameters[0];
    }
  }

  const keys = [];
  const collectFromMembers = (members) => {
    for (const member of members) {
      if (ts.isPropertySignature(member) && member.name) {
        const name = member.name.getText(sf).replace(/^["']|["']$/g, "");
        keys.push(member.questionToken ? `${name}?` : name);
      }
    }
  };
  const collectFromType = (typeNode) => {
    if (!typeNode) return;
    if (ts.isTypeLiteralNode(typeNode)) collectFromMembers(typeNode.members);
    else if (ts.isInterfaceDeclaration(typeNode)) collectFromMembers(typeNode.members);
    else if (ts.isIntersectionTypeNode(typeNode)) {
      for (const part of typeNode.types) collectFromType(part);
    } else if (ts.isTypeReferenceNode(typeNode)) {
      const refName = typeNode.typeName.getText(sf);
      if (typeDecls.has(refName)) collectFromType(typeDecls.get(refName));
    }
  };

  if (typeDecls.has(`${exportName}Props`)) {
    collectFromType(typeDecls.get(`${exportName}Props`));
  } else if (fnParamNode?.type) {
    collectFromType(fnParamNode.type);
  }
  if (keys.length === 0 && fnParamNode && ts.isObjectBindingPattern(fnParamNode.name)) {
    for (const el of fnParamNode.name.elements) {
      const name = (el.propertyName ?? el.name).getText(sf);
      keys.push(el.initializer ? `${name}?` : name);
    }
  }

  const unique = [...new Set(keys)];
  propCache.set(cacheKey, unique);
  return unique;
}

export const fieldOpsScreenRecipes = {
  shell: {
    title: "White-label FDE application shell (WorkspaceProvider + WorkspaceShell + QueueToolbar)",
    designAnchor: "01_Project-Hubs/synthetic-field-ops/03_build/DESIGN.md",
    code: `"use client";

import "@design-agency/component-library/styles.css";
import { useState, type ReactNode } from "react";
import { WorkspaceProvider, WorkspaceShell } from "@design-agency/component-library";
import { fieldOpsProfile } from "@design-agency/component-library/field-ops";
import { AppsListDetail20Regular, Home20Regular } from "@fluentui/react-icons";

export function FieldOpsAppShell({ appName, children }: { appName: string; children: ReactNode }) {
  const [compact, setCompact] = useState(false);
  const [route, setRoute] = useState("overview");

  return (
    <WorkspaceProvider profile={fieldOpsProfile} mode="light">
      <WorkspaceShell
        brand={<span>{appName}</span>}
        compactBrand={<span>{appName.slice(0, 2)}</span>}
        compact={compact}
        onToggleRail={() => setCompact((v) => !v)}
        sections={[{ id: "primary", label: "" }]}
        items={[
          { id: "overview", section: "primary", label: appName, shortLabel: "Home", icon: <Home20Regular />, active: route === "overview", onSelect: setRoute },
          { id: "queue", section: "primary", label: "Triage queue", shortLabel: "Queue", icon: <AppsListDetail20Regular />, count: 8, active: route === "queue", onSelect: setRoute },
        ]}
      >
        {children}
      </WorkspaceShell>
    </WorkspaceProvider>
  );
}`,
  },
};

export function computeFileDependency(targetDir, libDir = libraryRoot, repoRoot = workspaceRoot) {
  if (!targetDir) return "file:../../../05_Library/component-library";
  const resolvedTarget = path.isAbsolute(targetDir)
    ? targetDir
    : path.resolve(repoRoot, targetDir);
  const rel = path.relative(resolvedTarget, libDir).split(path.sep).join("/");
  return `file:${rel.startsWith(".") ? rel : `./${rel}`}`;
}

export async function buildAgentContext({
  systemId = "shared-core",
  recipe,
  category,
  target,
  root = libraryRoot,
} = {}) {
  const registry = JSON.parse(
    await readFile(path.join(root, "component-registry.json"), "utf8"),
  );
  const system = registry.systems.find((entry) => entry.id === systemId);
  if (!system || system.id === "foundation") {
    throw new Error(
      `Unknown system "${systemId}". Available systems: ${registry.systems
        .filter((s) => s.id !== "foundation")
        .map((s) => s.id)
        .join(", ")}`,
    );
  }

  const isProduct = system.kind === "product-design-system";
  const fileDep = computeFileDependency(target, root);
  const eligible = registry.components
    .filter((c) => c.maturity !== "deprecated")
    .filter((c) => c.systemId === "shared-core" || (isProduct && c.systemId === systemId))
    .filter(
      (c) =>
        !category ||
        (c.uiCategory ?? c.category).toLowerCase().includes(category.toLowerCase()),
    );

  const grouped = {};
  for (const item of eligible) {
    const group = item.uiCategory ?? item.category;
    if (!grouped[group]) grouped[group] = [];
    grouped[group].push({
      id: item.id,
      export: item.export,
      maturity: item.maturity,
      adoptedByCount: (item.adoptedBy ?? []).length,
      importFrom:
        item.systemId === "shared-core"
          ? "@design-agency/component-library"
          : `@design-agency/component-library/${item.systemId}`,
      props: extractComponentProps(item.source, item.export, root),
      dataView: Boolean(item.dataView),
      decision: item.decision ?? null,
      purpose: item.purpose ?? "",
      fluentBase: item.fluentBase ?? "",
    });
  }

  const selectedRecipe =
    recipe && recipe !== "list" ? fieldOpsScreenRecipes[recipe] ?? null : null;
  if (recipe && recipe !== "list" && !selectedRecipe) {
    throw new Error(
      `Unknown recipe "${recipe}". Available recipes: ${Object.keys(fieldOpsScreenRecipes).join(", ")}`,
    );
  }

  const tokenBundles = ["@design-agency/component-library/tokens/master-present.css"];
  const htmlStandaloneBundle = "05_Library/component-library/tokens/master-present.css";
  const camelId = system.id.replace(/-([a-z0-9])/g, (_, letter) => letter.toUpperCase());

  return {
    system: {
      id: system.id,
      title: system.title,
      kind: system.kind,
      designProfile: system.designProfile,
      colorMode: system.colorMode,
      colorModes: system.colorModes,
      designAuthority: system.designAuthority
        ? path.relative(workspaceRoot, path.resolve(root, system.designAuthority)).split(path.sep).join("/")
        : "05_Library/design-system/master-present-DESIGN.md",
    },
    setup: {
      npmrcConfig: "install-links=true",
      packageDependency: { "@design-agency/component-library": fileDep },
      stylesheetImport: '@design-agency/component-library/styles.css',
      tokenBundles,
      htmlStandaloneBundle,
      providerImport: isProduct
        ? `import { WorkspaceProvider } from "@design-agency/component-library";\nimport { ${camelId}Profile } from "@design-agency/component-library/${system.id}";`
        : 'import { WorkspaceProvider, sharedCoreProfile } from "@design-agency/component-library";',
    },
    availableRecipes: isProduct && system.id === "field-ops" ? Object.keys(fieldOpsScreenRecipes) : [],
    selectedRecipe: selectedRecipe ? { id: recipe, ...selectedRecipe } : null,
    componentCount: eligible.length,
    categories: grouped,
    guardrails: [
      "Search before writing any new component: npm --prefix 05_Library/component-library run find -- <keywords>",
      "Never hardcode hex colors, font sizes under 12 px, uppercase tracked labels or raw SVG statistical charts.",
      "Every data-fetching view must render ready, loading, empty and error states (ClientSystem loading states use plain words, never grey skeleton bars).",
      "Use statusVocabulary.ts and wording-vocabulary.json: sentence case, verb + object on every action, Try again for retries, Record decision for human commits.",
      ...(system.id === "fieldOps"
        ? [
            "ClientSystem D-3 / selection rule: Action Red (#D6000A) is for the single primary commit only; selected checkboxes, radios, switches, chips and segments fill Ink (#1A1F26).",
            "ClientSystem D-14: record pages set the record name in h1 and the computed claim in a 16 px lead sentence.",
            "ClientSystem D-15: within-target status cells and row glyphs stay neutral white with a grey check; reserve color for review and action.",
          ]
        : []),
      "Verify DESIGN.md and CSS token parity: node 05_Library/tools/verify-design-tokens.mjs --check",
      "Record adopted library exports in component-registry.json `adoptedBy`, and verify the app with: node 05_Library/tools/audit-ui-libraries.mjs --project <app-dir>",
    ],
  };
}

export function formatAgentContext(pack) {
  const lines = [];
  lines.push(`# ${pack.system.title} — AI Agent Component Reuse Pack`);
  lines.push(`Authority: ${pack.system.designAuthority}`);
  lines.push(`Profile: ${pack.system.designProfile} (modes: ${pack.system.colorModes.join(", ")})`);
  lines.push("");
  lines.push("## 1. Link and wrap the app");
  lines.push(`Ensure .npmrc sets \`${pack.setup.npmrcConfig}\` (prevents Next.js Turbopack symlink errors and duplicate React contexts).`);
  lines.push(`Add to package.json dependencies (then run \`npm install --install-links\`):`);
  lines.push(`  "@design-agency/component-library": "${pack.setup.packageDependency["@design-agency/component-library"]}"`);
  lines.push("Wrap your app root (e.g. src/components/Providers.tsx):");
  lines.push(`  import "${pack.setup.stylesheetImport}";`);
  for (const line of pack.setup.providerImport.split("\n")) lines.push(`  ${line}`);
  lines.push("Standalone CSS token bundles (for CSS Modules or HTML surfaces):");
  for (const bundle of pack.setup.tokenBundles) lines.push(`  @import "${bundle}";`);
  lines.push(`Single-file HTML PoCs (inline or link): ${pack.setup.htmlStandaloneBundle}`);
  lines.push("");

  if (pack.selectedRecipe) {
    lines.push(`## 2. Screen recipe: ${pack.selectedRecipe.id} — ${pack.selectedRecipe.title}`);
    lines.push(`Anchor: ${pack.selectedRecipe.designAnchor}`);
    if (pack.selectedRecipe.summary) lines.push(pack.selectedRecipe.summary);
    if (pack.selectedRecipe.imports) {
      lines.push("");
      for (const imp of pack.selectedRecipe.imports) lines.push(`  ${imp}`);
    }
    if (pack.selectedRecipe.code) {
      lines.push("");
      lines.push("```tsx");
      lines.push(pack.selectedRecipe.code);
      lines.push("```");
    }
    lines.push("");
  } else if (pack.availableRecipes.length > 0) {
    lines.push("## 2. Canonical screen recipes (pass --recipe <name> for code)");
    for (const [id, rec] of Object.entries(fieldOpsScreenRecipes)) {
      lines.push(`  * ${id.padEnd(16)} ${rec.title}`);
    }
    lines.push("");
  }

  lines.push(`## 3. Reusable components by UI category (${pack.componentCount} total)`);
  for (const [group, items] of Object.entries(pack.categories)) {
    lines.push(`\n### ${group} (${items.length})`);
    for (const item of items) {
      const shortEntry = item.importFrom.endsWith(`/${pack.system.id}`)
        ? `/${pack.system.id}`
        : "root";
      const tags = [
        shortEntry,
        item.maturity === "stable" ? "stable" : null,
        item.dataView ? "dataView" : null,
        item.decision ? item.decision : null,
      ]
        .filter(Boolean)
        .join(", ");
      lines.push(`  * ${item.export} [${tags}] — ${item.purpose}`);
      if (item.props?.length) {
        lines.push(`      props: { ${item.props.join(", ")} }`);
      }
    }
  }

  lines.push("\n## 4. Quality & consistency gates");
  for (const rule of pack.guardrails) lines.push(`  * ${rule}`);
  return lines.join("\n");
}

function parseArgs(argv) {
  const opts = { systemId: "fieldOps", json: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--json") opts.json = true;
    else if (arg === "--system" && argv[i + 1]) opts.systemId = argv[(i += 1)];
    else if (arg === "--recipe" && argv[i + 1]) opts.recipe = argv[(i += 1)];
    else if (arg === "--category" && argv[i + 1]) opts.category = argv[(i += 1)];
    else if (arg === "--target" && argv[i + 1]) opts.target = argv[(i += 1)];
  }
  return opts;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  try {
    const pack = await buildAgentContext(opts);
    if (opts.json) console.log(JSON.stringify(pack, null, 2));
    else console.log(formatAgentContext(pack));
  } catch (error) {
    console.error(`ERROR  ${error.message}`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
