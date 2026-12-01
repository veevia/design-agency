import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { open, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const workspaceRoot = path.resolve(packageRoot, "../..");
const outputPath = path.join(packageRoot, "src/catalog/workspace/ui-surfaces.generated.json");
const buildOutputPath = path.join(
  packageRoot,
  "src/catalog/workspace/ui-builds.generated.json",
);
const registryPath = path.join(packageRoot, "component-registry.json");
const hubDesignAuthorityPath =
  "01_Project-Hubs/synthetic-field-ops/03_build/DESIGN.md";
const hubDesignAuditPath =
  "01_Project-Hubs/synthetic-field-ops/04_learn/4-1-evidence-brief.md";
const hubBuildRoot = "01_Project-Hubs/synthetic-field-ops/03_build";
const canonicalBuildPrototypePaths = new Set([]);
const canonicalBuildCompanionDirectories = new Map([]);
const check = process.argv.includes("--check");
const strictBytes = process.argv.includes("--strict-bytes");
// Advisory checks report drift without failing: the inventory reads the whole
// repository, so unrelated workstreams must not break component verification.
const advisory = process.argv.includes("--advisory");

const ignoredDirectoryNames = new Set([
  ".git",
  ".next",
  ".next-dev",
  ".turbo",
  ".vite",
  ".venv",
  ".venv-neural",
  "__pycache__",
  "coverage",
  "dist",
  "node_modules",
  "out",
  "storybook-static",
  "test-results",
]);

const ignoredRoots = [
  "01_Project-Hubs/veevia-portfolio",
  "02_Workflows/music-generation/vendor",
  "03_Agents-and-Skills/Skills/fde-design-toolkit",
  "05_Library/component-library/tokens",
  "05_Library/diagram-design",
  "05_Library/fabric-icons",
  "05_Library/fluentui",
  "05_Library/fluentui-system-icons",
  "05_Library/g6",
  "05_Library/img2threejs",
  "05_Library/mapcn",
  "05_Library/maplibre-agent-skills",
  "03_Agents-and-Skills/Skills",
  "02_Workflows/prototype-design",
  "02_Workflows/video-production",
];

const relevantExtensions = new Set([".css", ".html", ".htm", ".jsx", ".tsx"]);
const allFiles = [];

function toRelative(absolutePath) {
  return path.relative(workspaceRoot, absolutePath).split(path.sep).join("/");
}

// VPG film runs keep attempt scratch in work/ and copied inputs in sources/;
// neither is an authored UI surface.
const vpgScratchDirectoryNames = new Set(["work", "sources"]);

function isVpgScratch(parentDirectory, name) {
  return (
    vpgScratchDirectoryNames.has(name) &&
    existsSync(path.join(parentDirectory, "vpg.project.yaml"))
  );
}

function isIgnoredRoot(relativePath) {
  return ignoredRoots.some(
    (root) => relativePath === root || relativePath.startsWith(`${root}/`),
  );
}

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });

  for (const entry of entries) {
    const absolutePath = path.join(directory, entry.name);
    const relativePath = toRelative(absolutePath);

    if (entry.isSymbolicLink()) continue;
    if (entry.isDirectory()) {
      if (
        entry.name.startsWith(".") ||
        ignoredDirectoryNames.has(entry.name) ||
        isIgnoredRoot(relativePath) ||
        isVpgScratch(directory, entry.name)
      ) {
        continue;
      }
      await walk(absolutePath);
      continue;
    }

    if (!entry.isFile()) continue;
    if (entry.name === "package.json" || relevantExtensions.has(path.extname(entry.name))) {
      allFiles.push({ absolutePath, relativePath });
    }
  }
}

async function fieldOpsBuildFiles() {
  const root = path.join(workspaceRoot, hubBuildRoot);
  const files = [];

  async function visit(directory) {
    const entries = await readdir(directory, { withFileTypes: true });

    for (const entry of entries) {
      const absolutePath = path.join(directory, entry.name);

      if (entry.isSymbolicLink()) continue;
      if (entry.isDirectory()) {
        if (
          entry.name.startsWith(".") ||
          ["node_modules", "__pycache__"].includes(entry.name) ||
          isVpgScratch(directory, entry.name)
        ) {
          continue;
        }
        await visit(absolutePath);
        continue;
      }

      if (
        entry.isFile() &&
        [".html", ".htm"].includes(path.extname(entry.name).toLowerCase())
      ) {
        files.push({
          absolutePath,
          relativePath: toRelative(absolutePath),
        });
      }
    }
  }

  await visit(root);
  return files.sort((left, right) =>
    left.relativePath.localeCompare(right.relativePath),
  );
}

async function fieldOpsBuildCompanionFiles(prototypePath) {
  const roots = canonicalBuildCompanionDirectories.get(prototypePath) ?? [];
  const files = [];

  async function visit(directory) {
    const entries = await readdir(directory, { withFileTypes: true });
    for (const entry of entries) {
      const absolutePath = path.join(directory, entry.name);
      if (entry.isSymbolicLink()) continue;
      if (entry.isDirectory()) {
        if (["tests", "data", "providers"].includes(entry.name)) continue;
        await visit(absolutePath);
        continue;
      }
      if (
        entry.isFile() &&
        [".css", ".html", ".htm", ".js", ".mjs"].includes(
          path.extname(entry.name).toLowerCase(),
        )
      ) {
        files.push({
          absolutePath,
          relativePath: toRelative(absolutePath),
        });
      }
    }
  }

  for (const root of roots) {
    await visit(path.join(workspaceRoot, root));
  }

  return files.sort((left, right) =>
    left.relativePath.localeCompare(right.relativePath),
  );
}

function manifestDependencies(manifest) {
  return {
    ...manifest.dependencies,
    ...manifest.devDependencies,
    ...manifest.peerDependencies,
  };
}

function componentExports(source) {
  const names = new Set();
  const functionPattern =
    /export\s+(?:default\s+)?(?:async\s+)?function\s+([A-Z][A-Za-z0-9_]*)/g;
  const declarationPattern =
    /export\s+(?:const|class)\s+([A-Z][A-Za-z0-9_]*)/g;

  for (const pattern of [functionPattern, declarationPattern]) {
    for (const match of source.matchAll(pattern)) names.add(match[1]);
  }

  return [...names].sort();
}

function cssTokens(source) {
  const values = [...source.matchAll(/--([A-Za-z0-9_-]+)\s*:/g)].map(
    (match) => match[1],
  );
  return [...new Set(values)].sort();
}

function appRole(relativePath) {
  if (relativePath === "05_Library/component-library") return "component-library";
  if (relativePath.includes("_starters")) return "starter";
  if (relativePath.endsWith("/legacy-vite")) return "frozen-historical";
  if (relativePath.startsWith("02_Workflows")) return "workflow-app";
  return "project-app";
}

function classifyHtml(relativePath) {
  const lowerPath = relativePath.toLowerCase();
  const segments = lowerPath.split("/");

  if (
    segments.some((segment) =>
      [
        "fixture",
        "fixtures",
        "__fixtures__",
        "test",
        "tests",
        "mutants",
      ].includes(segment),
    )
  ) {
    return "fixture";
  }

  if (
    lowerPath.includes("/_next/") ||
    lowerPath.includes("/_generated/")
  ) {
    return "generated-export";
  }

  const canonicalActive = new Set([]);

  if (canonicalActive.has(relativePath)) return "active-prototype";

  if (
    segments.some((segment) =>
      [
        "audits",
        "candidates",
        "iterations",
        "legacy-snapshot",
        "prior",
        "references",
        "sources",
        "work",
      ].includes(segment),
    )
  ) {
    return "historical-reference";
  }

  if (
    /(prototype|poc|demo|presentation|flywheel|dashboard|concept)/i.test(relativePath)
  ) {
    return "prototype";
  }

  if (path.basename(relativePath).toLowerCase() === "index.html") {
    return "standalone-entry";
  }

  return "html-reference";
}

function importNames(source, packageName) {
  const escapedPackage = packageName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(
    `import\\s*\\{([^}]*)\\}\\s*from\\s*["']${escapedPackage}["']`,
    "g",
  );
  const names = new Set();

  for (const match of source.matchAll(pattern)) {
    for (const declaration of match[1].split(",")) {
      const trimmed = declaration.trim();
      if (trimmed.startsWith("type ")) continue;
      const value = trimmed.split(/\s+as\s+/)[0];
      if (/^[A-Z][A-Za-z0-9_]*$/.test(value)) names.add(value);
    }
  }

  return [...names].sort();
}

const htmlPatternVocabulary = [
  ["shell", /\b(?:app|shell|sidebar|topbar)\b/i],
  ["navigation", /\b(?:nav|rail|workspace-switcher)\b/i],
  ["filters", /\b(?:filter|chip|segment|select)\b/i],
  ["cards", /\b(?:card|tile|panel)\b/i],
  ["status", /\b(?:status|badge|pill|phase|risk)\b/i],
  ["evidence", /\b(?:evidence|citation|provenance|source|proof)\b/i],
  ["tables", /\b(?:table|grid|matrix|cell|row)\b/i],
  ["drawers", /\b(?:drawer|detail|inspector)\b/i],
  ["dialogs", /\b(?:modal|dialog|overlay)\b/i],
  ["case-workflow", /\b(?:case|step|assessment|review)\b/i],
  ["charts", /\b(?:chart|gauge|spark|trend|bar|strip)\b/i],
  ["agentic", /\b(?:agent|copilot|ai|human)\b/i],
];

const buildPatternVocabulary = [
  ["app-shell", "App shell", /class=["'][^"']*\b(?:app|workspace|shell)\b|id=["'](?:app|workspace|main)["']/i, "workspace-shell"],
  ["navigation-rail", "Navigation rail", /class=["'][^"']*\b(?:sidebar|nav-item|rail)\b/i, "navigation-rail"],
  ["hub-switcher", "Hub and workspace switcher", /hub-picker|hub-option|switch hub|switch workspace|workspace-switcher/i, "hub-switcher"],
  ["page-header", "Page header", /class=["'][^"']*\b(?:page-head|view-head|page-header|view-title)\b|class=["']topbar/i, "page-header"],
  ["record-header", "Record header and pager", /breadcrumbs?|record pager|previous and next|class=["'][^"']*\bpager\b/i, "record-header"],
  ["queue-toolbar", "Search and filter toolbar", /top-filters|filter-bar|search.*filter|supplier.*material.*clear/i, "queue-toolbar"],
  ["data-table", "Responsive data table", /class=["'][^"']*\b(?:table|grid|matrix)\b|<table[\s>]/i, "responsive-table"],
  ["signal-card", "Signal and priority card", /signal-card|signal-alert-row|home-card|priority-card|feed-card/i, "signal-card"],
  ["status-mark", "Semantic status mark", /risk-badge|status-badge|status-cell|risk-level|status-mark|pill/i, "status-badge"],
  ["metric-card", "Metric and evidence tile", /metric|home-tile|evidence-tile|kpi|process-totals/i, "metric-card"],
  ["operational-monitor", "Operational monitor", /process monitor|plant monitor|process-monitor|operational monitor|monitor-grid/i, "operational-monitor"],
  ["evidence-strip", "Evidence strip", /evidence-strip|evidence-bar|hourly strip|evidence bars?|csv-strip|(?:hour|day|quality|lab)Strip\b/i, "evidence-strip"],
  ["status-matrix", "Status matrix", /status-matrix|process matrix|site-by-category|status-cell/i, "status-matrix"],
  ["trend-chart", "Trend chart and risk chart", /chart-wrap|line-chart|trend-chart|heatmap|risk meter|risk-gauge/i, "trend-chart"],
  ["case-workflow", "Case workflow stepper", /case-step|step-bar|case workflow|case-progress|aria-current=["']step/i, "case-stepper"],
  ["human-review", "Human review gate", /your decision|human decision|review-decision|review gate|override and accept/i, "review-decision-form"],
  ["detail-drawer", "Detail drawer", /feed-drawer|detail-drawer|side-panel|drawer/i, "detail-drawer"],
  ["evidence-viewer", "Evidence viewer", /evidence explorer|evidence-viewer|finding-to-evidence|highlighted evidence|ai validation/i, "evidence-comparison"],
  ["decision-history", "Decision and audit history", /audit history|review_history|decision history|timeline/i, "decision-timeline"],
  ["source-freshness", "Source, freshness and demo status", /source freshness|as of|demo data|example data|snapshot|provenance/i, "source-freshness"],
  ["external-risk", "External risk", /external risk|risk pathway|impact brief|look first|basin outlook/i, "risk-score-matrix"],
  ["sharing", "Case sharing and invitations", /ask to share|invitations?|shared case|case-sharing/i, "case-invitation"],
  ["connection-gate", "Workspace connection gate", /choose your bottler|data-csv=["'](?:pick-bottler|connect-bottler)["']|opening.*workspace/i, "connection-gate"],
  ["role-switcher", "Role view switcher", /switch role|role view|persona-switcher/i, "role-switcher"],
  ["monitor-toolbar", "Monitor period and date controls", /data-csv-review-cads|previous (?:day|week|month)|download day \(csv\)/i, "monitor-toolbar"],
  ["plant-monitor-table", "Plant monitor table", /data-csv-review-table|each plant(?:'|’)?s water efficiency and water quality/i, "plant-monitor-table"],
  ["process-stage-flow", "Process stage and coverage flow", /data-csv-flow-stages|plant process stages and the files that cover them|wh-flow/i, "process-stage-flow"],
  ["data-lineage-flow", "Data lineage flow", /how the files become findings|csv-edge|csv-node|separated tables/i, "findings-flow"],
  ["table-explorer", "Table explorer and row inspector", /table explorer|data-csv-inspector|csv-viewer-shell/i, "table-explorer-dialog"],
  ["rules-validation", "Rules and validation panel", /validation checks|business metrics.*rules|wh-validation/i, "validation-checks"],
  ["signal-index", "Signal index", /signal index|data-csv-index-wrap|data-csv-index-cell/i, "signal-index"],
  ["signal-report", "Signal analysis and decision report", /ai analysis to review|which explanation the evidence fits|csv-report-sec/i, "signal-report"],
  ["invitation-response", "Invitation response dialog", /respond to the invitation|data-cc-form=["']respond["']/i, "invitation-response-dialog"],
  ["case-workspace", "Case workspace composition", /v4-case-split|step \d+ of 4:|external context and notes|casePage\(/i, "case-workspace"],
  ["case-steps", "Case step bar", /v4-case-bar|aria-label=["']case steps["']/i, "case-step-bar"],
  ["case-summary", "Case signal summary", /v4-case-facts|csv-case-sum/i, "case-summary"],
  ["case-notes", "Case notes and external context", /cc-context|cc-add-bar/i, "case-notes"],
  ["ai-draft", "Insert the AI's draft", /wh-insert|data-wh-insert/i, "ai-draft-field"],
  ["zone-distribution", "Threshold zone distribution", /minute zone distribution|csv-zone-bar|below warning.*missing/i, "zone-distribution-bar"],
  ["threshold-trend", "Threshold and reference-band trend", /csv-dchart|csv-chart-hit|warning.*limit.*trend|line-chart/i, "trend-chart"],
  ["category-heatmap", "Two-axis category heatmap", /home-hm-cell|central-heatmap|risk-heatmap/i, "category-heatmap"],
  ["global-search", "Global search with grouped results", /global-search|wv-search-launch|hs-pop/i, "global-search"],
  ["count-tabs", "State tabs with counts", /feed-tabs|feed-tab\b|sharedTabs|state-tabs/i, "count-tabs"],
  ["segmented-control", "Segmented single choice", /home-seg|wp-seg|csv-seg|segment-group/i, "segmented-control"],
  ["scored-tree", "Scored risk hierarchy", /wp-tree|wp-branch/i, "scored-tree"],
  ["what-if-planner", "What-if planning form", /fp-outlook-form|planning-reset/i, "what-if-planner"],
  ["action-toast", "Transient action feedback", /class="[^"]*\btoast\b|showToast\(/i, "action-toaster"],
  ["fact-list", "Record facts list", /wp-facts|detail-meta|class="facts/i, "fact-list"],
  ["evidence-tag", "Evidence provenance tag", /is-sim|wp-ai\b|evidence-tag/i, "evidence-tag"],
];

function htmlPatterns(content) {
  const classNames = [
    ...content.matchAll(/class=["'`]([^"'`]+)["'`]/g),
  ]
    .flatMap((match) => match[1].split(/\s+/))
    .filter(Boolean);
  const vocabulary = classNames.join(" ");
  return htmlPatternVocabulary
    .filter(([, pattern]) => pattern.test(vocabulary))
    .map(([name]) => name);
}

function buildHtmlPatterns(content) {
  return buildPatternVocabulary
    .filter(([, , pattern]) => pattern.test(content))
    .map(([id, label, , componentId]) => ({
      id,
      label,
      componentId,
    }));
}

function fieldOpsBuildWorkstream(relativePath) {
  const pathInBuild = relativePath.slice(`${hubBuildRoot}/`.length);
  if (pathInBuild.startsWith("Ops_MVP/")) return "Ops MVP";
  if (pathInBuild.startsWith("Ops_signal_hub/")) return "Ops";
  if (pathInBuild.startsWith("Queue_signal_hub/")) return "Queue";
  if (pathInBuild.startsWith("Water_signal_hub/")) return "Water Signal Hub";
  if (pathInBuild.includes("waterplan")) return "Waterplan";
  if (pathInBuild.startsWith("Water_PoC/")) return "Relay Dispatch";
  if (pathInBuild.startsWith("Signal_Hub_POC/")) return "Combined Signal Hub";
  return "Other";
}

function classifyClientBrandBuildHtml(relativePath) {
  const lowerPath = relativePath.toLowerCase();
  if (canonicalBuildPrototypePaths.has(relativePath)) return "canonical";
  if (lowerPath.includes("/video/") || lowerPath.includes("/vpg/") || /\/film(?:\/|\.html)/.test(lowerPath)) {
    return "film";
  }
  if (
    /\/(?:audits|_qa|_evals?|tests?|mutants?|review|candidates|fixtures)\//.test(
      lowerPath,
    )
  ) {
    return "validation-artifact";
  }
  if (
    /\/(?:drafts|sources|work|revisions|iterations|prior)\//.test(lowerPath)
  ) {
    return "lineage-reference";
  }
  if (
    /\/(?:dist|_generated|build|pipeline)\//.test(lowerPath) ||
    lowerPath.includes("/.pdg/")
  ) {
    return "generated-copy";
  }
  if (lowerPath.includes("/releases/")) return "released-build";
  if (
    /\/(?:v1|v2|v3|v4|v5)(?:\/|-|_|\.)/.test(lowerPath) &&
    !lowerPath.endsWith("signal_hub_poc_v3.html")
  ) {
    return "historical-version";
  }
  if (
    lowerPath.endsWith(".template.html") ||
    lowerPath.includes("/providers/")
  ) {
    return "template-or-embed";
  }
  if (
    lowerPath.includes("/04_sop-pack/") ||
    lowerPath.includes("/poc-prototype/")
  ) {
    return "active-prototype";
  }
  return "prototype-reference";
}

function titleFromHtml(content, relativePath) {
  return (
    content
      .match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]
      .replace(/\s+/g, " ")
      .trim() ||
    path.basename(relativePath)
  );
}

function inlineMarkdown(value) {
  return value
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function headingSections(source, level) {
  const headingPattern = new RegExp(
    `^#{${level}}(?!#)\\s+(.+?)\\s*$`,
    "gm",
  );
  const matches = [...source.matchAll(headingPattern)];

  return matches.map((match, index) => {
    const bodyStart = (match.index ?? 0) + match[0].length;
    const bodyEnd = matches[index + 1]?.index ?? source.length;
    return {
      title: inlineMarkdown(match[1]),
      body: source.slice(bodyStart, bodyEnd).trim(),
    };
  });
}

function headingSection(source, level, title) {
  const section = headingSections(source, level).find(
    (candidate) => candidate.title === title,
  );
  if (!section) throw new Error(`Missing ClientSystem design audit heading: ${title}`);
  return section.body;
}

function markdownBullets(source) {
  const bullets = [];
  let current = null;

  for (const line of source.split("\n")) {
    const match = line.match(/^\*\s+(.+)$/);
    if (match) {
      if (current) bullets.push(inlineMarkdown(current));
      current = match[1];
      continue;
    }

    if (current && line.trim() && !line.startsWith("|") && !line.startsWith("#")) {
      current = `${current} ${line.trim()}`;
      continue;
    }

    if (current && !line.trim()) {
      bullets.push(inlineMarkdown(current));
      current = null;
    }
  }

  if (current) bullets.push(inlineMarkdown(current));
  return bullets;
}

function markdownNumberedItems(source) {
  const items = [];
  let current = null;

  for (const line of source.split("\n")) {
    const match = line.match(/^(\d+)\.\s+(.+)$/);
    if (match) {
      if (current) items.push(current);
      current = { number: Number(match[1]), text: match[2] };
      continue;
    }

    if (
      current &&
      line.trim() &&
      !line.startsWith("|") &&
      !line.startsWith("#") &&
      !line.startsWith("**")
    ) {
      current.text = `${current.text} ${line.trim()}`;
      continue;
    }

    if (current && (!line.trim() || line.startsWith("**"))) {
      items.push(current);
      current = null;
    }
  }

  if (current) items.push(current);
  return items.map((item) => ({
    number: item.number,
    text: inlineMarkdown(item.text),
  }));
}

function tableRow(line) {
  const content = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  return content.split("|").map((cell) => inlineMarkdown(cell));
}

function markdownTables(source) {
  const lines = source.split("\n");
  const tables = [];

  for (let index = 0; index < lines.length - 1; index += 1) {
    if (!lines[index].trim().startsWith("|")) continue;
    if (!/^\|\s*:?-+/.test(lines[index + 1].trim())) continue;

    const headers = tableRow(lines[index]);
    const rows = [];
    index += 2;

    while (index < lines.length && lines[index].trim().startsWith("|")) {
      rows.push(tableRow(lines[index]));
      index += 1;
    }

    tables.push({ headers, rows });
  }

  return tables;
}

function markdownParagraphs(source) {
  return source
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(
      (paragraph) =>
        paragraph &&
        !paragraph.startsWith("#") &&
        !paragraph.startsWith("|") &&
        !paragraph.startsWith("* ") &&
        !paragraph.startsWith(">") &&
        !paragraph.startsWith("`["),
    )
    .map(inlineMarkdown)
    .filter(Boolean);
}

function auditVersion(title) {
  const match = title.match(/^(.*?)\s+\((\d{4}-\d{2}-\d{2})\)$/);
  return {
    version: match?.[1] ?? title,
    date: match?.[2] ?? "",
  };
}

function frontMatter(source) {
  const match = source.match(/^---\n([\s\S]*?)\n---\s*(?:\n|$)/);
  if (!match) throw new Error("Missing ClientSystem design authority front matter.");
  return match[1];
}

function yamlValue(value) {
  const withoutComment = value.trim().replace(/\s+#\s+\[[^\]]+\].*$/, "");
  if (
    (withoutComment.startsWith('"') && withoutComment.endsWith('"')) ||
    (withoutComment.startsWith("'") && withoutComment.endsWith("'"))
  ) {
    return withoutComment.slice(1, -1);
  }
  return withoutComment;
}

function yamlSection(source, name) {
  const lines = source.split("\n");
  const start = lines.findIndex((line) => line === `${name}:`);
  if (start === -1) throw new Error(`Missing ClientSystem design token section: ${name}`);
  const end = lines.findIndex(
    (line, index) => index > start && /^[A-Za-z0-9_-]+:/.test(line),
  );
  return lines.slice(start + 1, end === -1 ? lines.length : end);
}

function flatYamlTokens(source, name) {
  return yamlSection(source, name)
    .map((line) => line.match(/^  ([A-Za-z0-9_-]+):\s*(.+)$/))
    .filter(Boolean)
    .map((match) => ({
      name: match[1],
      value: yamlValue(match[2]),
    }));
}

function nestedYamlTokens(source, name) {
  const tokens = [];
  let current = null;

  for (const line of yamlSection(source, name)) {
    const entry = line.match(/^  ([A-Za-z0-9_-]+):(?:\s*#.*)?$/);
    if (entry) {
      current = { name: entry[1], properties: [] };
      tokens.push(current);
      continue;
    }

    const property = line.match(/^    ([A-Za-z0-9_-]+):\s*(.+)$/);
    if (property && current) {
      current.properties.push({
        name: property[1],
        value: yamlValue(property[2]),
      });
    }
  }

  return tokens;
}

const fencedCodePattern = /^```[^\n]*\n([\s\S]*?)^```[ \t]*$/gm;

function markdownCodeBlocks(source) {
  return [...source.matchAll(fencedCodePattern)].map((match) =>
    match[1].replace(/\n$/, ""),
  );
}

function guidanceContent(source) {
  const prose = source.replace(fencedCodePattern, "");
  return {
    paragraphs: markdownParagraphs(prose),
    bullets: markdownBullets(prose),
    numberedItems: markdownNumberedItems(prose),
    tables: markdownTables(prose),
    codeBlocks: markdownCodeBlocks(source),
  };
}

function parseClientBrandDesignGuidance(designSource) {
  const matter = frontMatter(designSource);
  const document = designSource.slice(
    designSource.indexOf("\n# Client Brand ClientSystem Design System") + 1,
  );
  const sections = headingSections(document, 2)
    .filter((section) => section.title)
    .map((section) => {
      const firstSubsection = section.body.search(/^###\s+/m);
      const introduction =
        firstSubsection === -1
          ? section.body
          : section.body.slice(0, firstSubsection);

      return {
        id: section.title.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-"),
        title: section.title,
        ...guidanceContent(introduction),
        subsections: headingSections(section.body, 3).map((subsection) => ({
          id: subsection.title.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-"),
          title: subsection.title,
          ...guidanceContent(subsection.body),
        })),
      };
    });
  const colors = flatYamlTokens(matter, "colors");
  const typography = nestedYamlTokens(matter, "typography");
  const rounded = flatYamlTokens(matter, "rounded");
  const spacing = flatYamlTokens(matter, "spacing");
  const componentRecipes = nestedYamlTokens(matter, "components");

  if (
    colors.length === 0 ||
    typography.length === 0 ||
    componentRecipes.length === 0 ||
    sections.length === 0
  ) {
    throw new Error(
      "ClientSystem design authority format changed; update scan-ui-surfaces.mjs before rebuilding.",
    );
  }

  return {
    sourcePath: hubDesignAuthorityPath,
    auditPath: hubDesignAuditPath,
    sourceUrl: `https://github.com/agency-maintainer2_microsoft/design-agency/blob/main/${hubDesignAuthorityPath}`,
    auditUrl: `https://github.com/agency-maintainer2_microsoft/design-agency/blob/main/${hubDesignAuditPath}`,
    version:
      matter.match(/^version:\s*["']?([^"'\s]+)["']?$/m)?.[1] ?? "",
    name: yamlValue(matter.match(/^name:\s*(.+)$/m)?.[1] ?? ""),
    description: yamlValue(matter.match(/^description:\s*(.+)$/m)?.[1] ?? ""),
    sourceSha256: createHash("sha256").update(designSource).digest("hex"),
    colors,
    typography,
    rounded,
    spacing,
    componentRecipes,
    sections,
  };
}

const critiqueTitlePattern = /^(.+) critique, (\d{4}-\d{2}-\d{2})$/;

function critiqueSlice(source, startMarker) {
  const start = source.indexOf(startMarker);
  if (start === -1) return "";
  const rest = source.slice(start + startMarker.length);
  const next = rest.search(/^\*\*/m);
  return next === -1 ? rest : rest.slice(0, next);
}

function parseCritique(section) {
  const [, subject, date] = section.title.match(critiqueTitlePattern);
  const body = section.body;
  const tables = markdownTables(body);
  const firstBlock = body.search(/^\*\*/m);
  const decisionsMarker = [
    "Preferred decisions carried into the rules",
    "**Owner decisions.**",
  ].find((marker) => body.includes(marker));

  if (tables.length < 2) {
    throw new Error(
      `ClientSystem design audit critique "${section.title}" needs an inspector table and a top-changes table.`,
    );
  }

  return {
    id: section.title.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-"),
    title: section.title,
    subject,
    date,
    introduction: markdownParagraphs(firstBlock === -1 ? body : body.slice(0, firstBlock)),
    inspectorResults: tables[0],
    appScreenQuestions: markdownNumberedItems(
      critiqueSlice(body, "**App-screen questions,**"),
    ),
    priorityChanges: tables[1],
    exceptions: markdownBullets(
      critiqueSlice(body, "**Approved-authority exceptions,**"),
    ),
    decisions: decisionsMarker
      ? markdownBullets(body.slice(body.indexOf(decisionsMarker)))
      : [],
  };
}

function parseClientBrandDesignAudit(auditSource, designSource) {
  const versionHistory = headingSection(auditSource, 2, "Version history");
  const childDrift = headingSection(auditSource, 2, "Child drift fixes");
  const critiques = headingSections(auditSource, 2)
    .filter((section) => critiqueTitlePattern.test(section.title))
    .map(parseCritique)
    .sort((left, right) => right.date.localeCompare(left.date));
  const evaluations = headingSection(auditSource, 2, "Agent evaluations");
  const versions = headingSections(versionHistory, 3).map((section) => ({
    id: section.title.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-"),
    ...auditVersion(section.title),
    changes: markdownBullets(section.body),
  }));
  const driftFixes = headingSections(childDrift, 3).map((section) => ({
    id: section.title.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-"),
    title: section.title,
    changes: markdownBullets(section.body),
  }));
  const coldReads = headingSection(evaluations, 3, "Cold reads");
  const builds = headingSection(evaluations, 3, "Builds");
  const coldReadTables = markdownTables(coldReads);
  const buildTables = markdownTables(builds);
  const summary = auditSource
    .split("\n")
    .filter((line) => line.startsWith(">"))
    .map((line) => inlineMarkdown(line.replace(/^>\s*/, "")))
    .join(" ")
    .replace(/^TL;DR:\s*/, "");

  if (
    versions.length === 0 ||
    critiques.length === 0 ||
    coldReadTables.length === 0 ||
    buildTables.length === 0
  ) {
    throw new Error(
      "ClientSystem design audit format changed; update scan-ui-surfaces.mjs before rebuilding.",
    );
  }

  return {
    sourcePath: hubDesignAuditPath,
    authorityPath: hubDesignAuthorityPath,
    sourceUrl: `https://github.com/agency-maintainer2_microsoft/design-agency/blob/main/${hubDesignAuditPath}`,
    authorityUrl: `https://github.com/agency-maintainer2_microsoft/design-agency/blob/main/${hubDesignAuthorityPath}`,
    updatedAt:
      auditSource.match(/^ms\.date:\s*(\d{4}-\d{2}-\d{2})$/m)?.[1] ?? "",
    authorityVersion:
      designSource.match(/^version:\s*["']?([^"'\s]+)["']?$/m)?.[1] ?? "",
    sourceSha256: createHash("sha256").update(auditSource).digest("hex"),
    summary,
    authorityRule:
      "DESIGN.md contains the rules. This audit records why the rules changed and must never override the design authority.",
    versions,
    childDrift: driftFixes,
    critiques,
    agentEvaluations: {
      coldReads: coldReadTables[0],
      builds: buildTables[0],
      notes: [
        ...markdownParagraphs(builds),
        ...markdownBullets(builds),
      ].filter(
        (entry) =>
          entry &&
          !entry.startsWith("Version |") &&
          !entry.startsWith("Inspector FAIL |"),
      ),
    },
  };
}

async function readPrefix(absolutePath, maximumBytes = 768_000) {
  const handle = await open(absolutePath, "r");
  try {
    const stat = await handle.stat();
    const length = Math.min(stat.size, maximumBytes);
    const buffer = Buffer.alloc(length);
    await handle.read(buffer, 0, length, 0);
    return { content: buffer.toString("utf8"), size: stat.size };
  } finally {
    await handle.close();
  }
}

export function normalizeInventoryForCheck(invReport, buildReport) {
  const stripHtmlBytes = (surface) => {
    const { sizeBytes: _s, tokenCount: _t, ...rest } = surface;
    return rest;
  };
  const stripProtoBytes = (proto) => {
    const { sizeBytes: _s, sha256: _h, ...rest } = proto;
    return rest;
  };
  const stripBuildSummaryDuplicates = (summary = {}) => {
    const { duplicateCopyCount: _dc, duplicateGroupCount: _dg, ...rest } = summary;
    return rest;
  };

  return {
    report: {
      ...invReport,
      htmlSurfaces: (invReport.htmlSurfaces ?? []).map(stripHtmlBytes),
      fieldOpsHtmlCoverage: (invReport.fieldOpsHtmlCoverage ?? []).map(stripHtmlBytes),
      fieldOpsBuildSummary: stripBuildSummaryDuplicates(invReport.fieldOpsBuildSummary),
    },
    buildAnalysis: {
      ...buildReport,
      summary: stripBuildSummaryDuplicates(buildReport.summary),
      canonicalPrototypes: (buildReport.canonicalPrototypes ?? []).map(stripProtoBytes),
      duplicateGroups: undefined,
      prototypes: (buildReport.prototypes ?? []).map(stripProtoBytes),
    },
  };
}

async function runCli() {
await walk(workspaceRoot);
const registry = JSON.parse(await readFile(registryPath, "utf8"));
const fieldOpsDesignSource = existsSync(path.join(workspaceRoot, hubDesignAuthorityPath))
  ? await readFile(path.join(workspaceRoot, hubDesignAuthorityPath), "utf8")
  : "";
const fieldOpsDesignAudit = {
  sourcePath: hubDesignAuditPath,
  authorityPath: hubDesignAuthorityPath,
  sourceSha256: createHash("sha256").update(fieldOpsDesignSource).digest("hex"),
};
const fieldOpsDesignGuidance = {
  sourcePath: hubDesignAuthorityPath,
  sourceSha256: createHash("sha256").update(fieldOpsDesignSource).digest("hex"),
};

const manifests = allFiles.filter((file) => path.basename(file.relativePath) === "package.json");
const reactApps = [];
const reactRootPaths = [];

for (const file of manifests) {
  let manifest;
  try {
    manifest = JSON.parse(await readFile(file.absolutePath, "utf8"));
  } catch {
    continue;
  }

  const dependencies = manifestDependencies(manifest);
  if (!dependencies.react || !dependencies["react-dom"]) continue;

  const relativeRoot = path.dirname(file.relativePath);
  const absoluteRoot = path.dirname(file.absolutePath);
  reactRootPaths.push({ absoluteRoot, relativeRoot });

  const appSourceFiles = allFiles.filter(
    (candidate) =>
      candidate.relativePath.startsWith(`${relativeRoot}/`) &&
      [".tsx", ".jsx"].includes(path.extname(candidate.relativePath)) &&
      !candidate.relativePath.includes(".stories.") &&
      !candidate.relativePath.includes(".test.") &&
      !candidate.relativePath.includes(".spec."),
  );
  const styleFiles = allFiles.filter(
    (candidate) =>
      candidate.relativePath.startsWith(`${relativeRoot}/`) &&
      path.extname(candidate.relativePath) === ".css",
  );

  const components = new Map();
  for (const sourceFile of appSourceFiles) {
    const source = await readFile(sourceFile.absolutePath, "utf8");
    for (const name of componentExports(source)) {
      const occurrences = components.get(name) ?? [];
      occurrences.push(sourceFile.relativePath);
      components.set(name, occurrences);
    }
  }

  const styles = [];
  for (const styleFile of styleFiles) {
    const source = await readFile(styleFile.absolutePath, "utf8");
    const tokens = cssTokens(source);
    styles.push({
      path: styleFile.relativePath,
      tokenCount: tokens.length,
      tokenNames: tokens,
    });
  }

  reactApps.push({
    id: relativeRoot.replaceAll("/", "-"),
    name: manifest.name ?? path.basename(relativeRoot),
    root: relativeRoot,
    role: appRole(relativeRoot),
    framework: dependencies.next
      ? "next"
      : dependencies.vite
        ? "vite"
        : "react",
    react: dependencies.react,
    sourceFileCount: appSourceFiles.length,
    componentExports: [...components.entries()]
      .map(([name, files]) => ({ name, files: files.sort() }))
      .sort((left, right) => left.name.localeCompare(right.name)),
    styleFiles: styles.sort((left, right) => left.path.localeCompare(right.path)),
  });
}

reactApps.sort((left, right) => left.root.localeCompare(right.root));

const htmlSurfaces = [];
const htmlPatternByPath = new Map();
for (const file of allFiles.filter((candidate) =>
  [".html", ".htm"].includes(path.extname(candidate.relativePath)),
)) {
  const { content, size } = await readPrefix(file.absolutePath);
  const title = titleFromHtml(content, file.relativePath);
  const tokens = cssTokens(content);
  const patterns = htmlPatterns(content);
  htmlPatternByPath.set(file.relativePath, patterns);

  htmlSurfaces.push({
    id: file.relativePath.replaceAll("/", "-").replaceAll(".", "-"),
    path: file.relativePath,
    title: title || path.basename(file.relativePath),
    classification: classifyHtml(file.relativePath),
    sizeBytes: size,
    tokenCount: tokens.length,
    hasInlineStyles: /<style[\s>]/i.test(content),
    hasInlineScripts: /<script[\s>]/i.test(content),
    patterns,
  });
}
htmlSurfaces.sort((left, right) => left.path.localeCompare(right.path));

const componentOccurrences = new Map();
for (const app of reactApps) {
  for (const component of app.componentExports) {
    const occurrences = componentOccurrences.get(component.name) ?? [];
    occurrences.push(
      ...component.files.map((file) => ({ app: app.root, file })),
    );
    componentOccurrences.set(component.name, occurrences);
  }
}

const componentCandidates = [...componentOccurrences.entries()]
  .filter(([, occurrences]) => occurrences.length > 1)
  .map(([name, occurrences]) => ({
    name,
    occurrenceCount: occurrences.length,
    appCount: new Set(occurrences.map((occurrence) => occurrence.app)).size,
    occurrences: occurrences.sort((left, right) =>
      left.file.localeCompare(right.file),
    ),
  }))
  .sort(
    (left, right) =>
      right.appCount - left.appCount ||
      right.occurrenceCount - left.occurrenceCount ||
      left.name.localeCompare(right.name),
  );

const registeredSourceMap = new Map();
for (const component of registry.components) {
  for (const consumer of component.observedConsumers ?? []) {
    const mapped = registeredSourceMap.get(consumer) ?? [];
    mapped.push(component.id);
    registeredSourceMap.set(consumer, mapped);
  }
}

const fieldOpsSourceFiles = allFiles.filter(
  (file) =>
    [".tsx", ".jsx"].includes(path.extname(file.relativePath)) &&
    (file.relativePath.includes(
      "01_Project-Hubs/01_ClientSystem/02_design/01_Ops_Concept/02_prototypes/",
    ) ||
      file.relativePath.startsWith(
        "01_Project-Hubs/01_ClientSystem/02_design/Sample_Hub_Demo/src/components/",
      ) ||
      (file.relativePath.startsWith(
        "01_Project-Hubs/01_ClientSystem/02_design/00_Flywheel_concept/web/src/",
      ) &&
        !file.relativePath.endsWith("/main.jsx"))) &&
    (file.relativePath.includes("/components/") ||
      file.relativePath.includes("/00_Flywheel_concept/web/src/")),
);

const fieldOpsSourceCoverage = [];
for (const file of fieldOpsSourceFiles) {
  const source = await readFile(file.absolutePath, "utf8");
  const exports = componentExports(source);
  const componentIds = registeredSourceMap.get(file.relativePath) ?? [];
  const fluentComponents = importNames(source, "@fluentui/react-components");
  const fluentCharts = importNames(source, "@fluentui/react-charts");
  const kind = file.relativePath.includes("/00_Flywheel_concept/")
    ? "flywheel"
    : file.relativePath.includes("/actionable/")
      ? "actionable"
      : file.relativePath.includes("/feedback/")
        ? "feedback"
        : file.relativePath.includes("/system/")
          ? "system"
          : file.relativePath.includes("/ui/")
            ? "primitive"
            : file.relativePath.includes("/view/")
              ? "view-recipe"
              : "shell";

  fieldOpsSourceCoverage.push({
    id: file.relativePath.replaceAll("/", "-").replaceAll(".", "-"),
    path: file.relativePath,
    kind,
    exports,
    fluentComponents,
    fluentCharts,
    libraryComponentIds: componentIds.sort(),
    disposition:
      componentIds.length > 0
        ? "promoted"
        : kind === "shell" && /AppShell|Providers/i.test(path.basename(file.relativePath))
          ? "project-shell"
          : kind === "primitive"
            ? "direct-fluent"
            : "capture-required",
  });
}
fieldOpsSourceCoverage.sort((left, right) => left.path.localeCompare(right.path));

const fluentPrimitiveUsage = new Map();
for (const source of fieldOpsSourceCoverage) {
  for (const name of source.fluentComponents) {
    const entry = fluentPrimitiveUsage.get(name) ?? { files: [] };
    entry.files.push(source.path);
    fluentPrimitiveUsage.set(name, entry);
  }
}

const fluentUsage = [...fluentPrimitiveUsage.entries()]
  .map(([name, entry]) => ({
    name,
    useCount: entry.files.length,
    files: [...new Set(entry.files)].sort(),
  }))
  .sort(
    (left, right) =>
      right.useCount - left.useCount || left.name.localeCompare(right.name),
  );

const fieldOpsHtmlCoverage = htmlSurfaces
  .filter(
    (surface) =>
      surface.path.startsWith("01_Project-Hubs/01_ClientSystem/") &&
      !["fixture", "generated-export", "historical-reference"].includes(
        surface.classification,
      ),
  )
  .map((surface) => ({
    ...surface,
    patterns: htmlPatternByPath.get(surface.path) ?? [],
  }));

const counts = (items, getValue) =>
  Object.fromEntries(
    [...items.reduce((map, item) => {
      const value = getValue(item);
      map.set(value, (map.get(value) ?? 0) + 1);
      return map;
    }, new Map()).entries()].sort(([left], [right]) =>
      left.localeCompare(right),
    ),
  );

const fieldOpsBuildFilesList = await fieldOpsBuildFiles();
const fieldOpsBuildPrototypeFiles = [];
for (const file of fieldOpsBuildFilesList) {
  const content = await readFile(file.absolutePath, "utf8");
  const size = Buffer.byteLength(content);
  const companionFiles = await fieldOpsBuildCompanionFiles(file.relativePath);
  const companionContent = [];
  for (const companion of companionFiles) {
    companionContent.push(await readFile(companion.absolutePath, "utf8"));
  }
  const evidenceContent = [content, ...companionContent].join("\n");
  fieldOpsBuildPrototypeFiles.push({
    id: file.relativePath.replaceAll("/", "-").replaceAll(".", "-"),
    path: file.relativePath,
    relativeToBuild: file.relativePath.slice(`${hubBuildRoot}/`.length),
    title: titleFromHtml(content, file.relativePath),
    workstream: fieldOpsBuildWorkstream(file.relativePath),
    classification: classifyClientBrandBuildHtml(file.relativePath),
    canonical: canonicalBuildPrototypePaths.has(file.relativePath),
    sizeBytes: size,
    sha256: createHash("sha256").update(content).digest("hex"),
    evidenceSources: companionFiles.map((companion) => companion.relativePath),
    patternIds: buildHtmlPatterns(evidenceContent).map((pattern) => pattern.id),
  });
}
fieldOpsBuildPrototypeFiles
  .sort(
    (left, right) =>
      Number(right.canonical) - Number(left.canonical) ||
      left.workstream.localeCompare(right.workstream) ||
      left.path.localeCompare(right.path),
  );

const fieldOpsBuildByHash = new Map();
for (const prototype of fieldOpsBuildPrototypeFiles) {
  const matches = fieldOpsBuildByHash.get(prototype.sha256) ?? [];
  matches.push(prototype.path);
  fieldOpsBuildByHash.set(prototype.sha256, matches);
}

const fieldOpsBuildDuplicateGroups = [...fieldOpsBuildByHash.entries()]
  .filter(([, paths]) => paths.length > 1)
  .map(([sha256, paths]) => ({
    sha256,
    pathCount: paths.length,
    paths: paths.sort(),
  }))
  .sort((left, right) =>
    right.pathCount - left.pathCount || left.sha256.localeCompare(right.sha256),
  );

const registryById = new Map(
  registry.components.map((component) => [component.id, component]),
);
const buildPatternClusters = buildPatternVocabulary
  .map(([id, label, , componentId]) => {
    const consumers = fieldOpsBuildPrototypeFiles.filter((prototype) =>
      prototype.patternIds.includes(id),
    );
    const canonicalConsumers = consumers.filter(
      (prototype) => prototype.canonical,
    );

    return {
      id,
      label,
      prototypeCount: consumers.length,
      canonicalCount: canonicalConsumers.length,
      workstreams: [...new Set(consumers.map((prototype) => prototype.workstream))].sort(),
      canonicalPaths: canonicalConsumers.map((prototype) => prototype.path).sort(),
      libraryComponentId: componentId,
      libraryStatus: registryById.has(componentId)
        ? "existing"
        : ["hub-switcher", "record-header", "queue-toolbar", "decision-timeline", "source-freshness", "risk-lens-summary", "evidence-comparison", "case-invitation"].includes(componentId)
          ? "planned-extraction"
          : "not-mapped",
    };
  })
  .filter((cluster) => cluster.prototypeCount > 0)
  .sort(
    (left, right) =>
      right.prototypeCount - left.prototypeCount ||
      left.label.localeCompare(right.label),
  );

const fieldOpsBuildAnalysis = {
  root: hubBuildRoot,
  canonicalPaths: [...canonicalBuildPrototypePaths],
  summary: {
    prototypeCount: fieldOpsBuildPrototypeFiles.length,
    canonicalCount: fieldOpsBuildPrototypeFiles.filter(
      (prototype) => prototype.canonical,
    ).length,
    workstreamCount: new Set(
      fieldOpsBuildPrototypeFiles.map((prototype) => prototype.workstream),
    ).size,
    duplicateCopyCount: fieldOpsBuildDuplicateGroups.reduce(
      (total, group) => total + group.pathCount - 1,
      0,
    ),
    duplicateGroupCount: fieldOpsBuildDuplicateGroups.length,
    patternCount: buildPatternClusters.length,
    byClassification: counts(
      fieldOpsBuildPrototypeFiles,
      (prototype) => prototype.classification,
    ),
    byWorkstream: counts(
      fieldOpsBuildPrototypeFiles,
      (prototype) => prototype.workstream,
    ),
  },
  canonicalPrototypes: fieldOpsBuildPrototypeFiles.filter(
    (prototype) => prototype.canonical,
  ),
  patternClusters: buildPatternClusters,
  duplicateGroups: fieldOpsBuildDuplicateGroups,
  prototypes: fieldOpsBuildPrototypeFiles,
};

const looseComponentFiles = allFiles
  .filter((file) => [".tsx", ".jsx"].includes(path.extname(file.relativePath)))
  .filter(
    (file) =>
      !reactRootPaths.some(({ relativeRoot }) =>
        file.relativePath.startsWith(`${relativeRoot}/`),
      ) &&
      !file.relativePath.includes(".stories.") &&
      !file.relativePath.includes(".test.") &&
      !file.relativePath.includes(".spec."),
  )
  .map((file) => file.relativePath)
  .sort();

const report = {
  version: 1,
  excludedRoots: ignoredRoots,
  excludedDirectoryNames: [...ignoredDirectoryNames].sort(),
  excludedDirectoryRules: [
    "hidden directories (names starting with .)",
    "VPG work/ and sources/ directories beside vpg.project.yaml",
  ],
  summary: {
    reactAppCount: reactApps.length,
    reactSourceFileCount: reactApps.reduce(
      (total, app) => total + app.sourceFileCount,
      0,
    ),
    componentExportCount: reactApps.reduce(
      (total, app) => total + app.componentExports.length,
      0,
    ),
    htmlSurfaceCount: htmlSurfaces.length,
    htmlByClassification: counts(
      htmlSurfaces,
      (surface) => surface.classification,
    ),
    looseComponentFileCount: looseComponentFiles.length,
    fieldOpsSourceCount: fieldOpsSourceCoverage.length,
    fieldOpsPromotedSourceCount: fieldOpsSourceCoverage.filter(
      (source) => source.disposition === "promoted",
    ).length,
    fieldOpsHtmlCoverageCount: fieldOpsHtmlCoverage.length,
    fluentPrimitiveCount: fluentUsage.length,
    fieldOpsBuildPrototypeCount: fieldOpsBuildAnalysis.summary.prototypeCount,
    fieldOpsBuildCanonicalCount: fieldOpsBuildAnalysis.summary.canonicalCount,
    fieldOpsBuildPatternCount: fieldOpsBuildAnalysis.summary.patternCount,
  },
  reactApps,
  htmlSurfaces,
  componentCandidates,
  fieldOpsSourceCoverage,
  fieldOpsHtmlCoverage,
  fluentUsage,
  looseComponentFiles,
  fieldOpsBuildSummary: fieldOpsBuildAnalysis.summary,
  fieldOpsDesignAudit,
  fieldOpsDesignGuidance,
};

const rendered = `${JSON.stringify(report, null, 2)}\n`;
const renderedBuildAnalysis = `${JSON.stringify(fieldOpsBuildAnalysis, null, 2)}\n`;

if (check) {
  let saved = "";
  let savedBuildAnalysis = "";
  try {
    saved = await readFile(outputPath, "utf8");
    savedBuildAnalysis = await readFile(buildOutputPath, "utf8");
  } catch {
    // A missing generated file is a check failure.
  }

  let hasDrift =
    saved !== rendered ||
    savedBuildAnalysis !== renderedBuildAnalysis;

  if (hasDrift && !strictBytes && saved && savedBuildAnalysis) {
    try {
      const savedNormalized = normalizeInventoryForCheck(
        JSON.parse(saved),
        JSON.parse(savedBuildAnalysis),
      );
      const liveNormalized = normalizeInventoryForCheck(
        report,
        fieldOpsBuildAnalysis,
      );
      hasDrift =
        JSON.stringify(savedNormalized) !== JSON.stringify(liveNormalized);
    } catch {
      hasDrift = true;
    }
  }

  if (hasDrift) {
    let previous = {};
    try {
      previous = JSON.parse(saved).summary ?? {};
    } catch {
      // Treat an unreadable inventory as entirely changed.
    }
    const drift = Object.entries(report.summary)
      .filter(
        ([key, value]) => JSON.stringify(previous[key]) !== JSON.stringify(value),
      )
      .map(
        ([key, value]) =>
          `  ${key}: ${JSON.stringify(previous[key] ?? null)} -> ${JSON.stringify(value)}`,
      );
    const message = [
      "UI surface inventory is stale. Run `npm run scan:ui` from 05_Library/component-library.",
      drift.length > 0 ? `Summary drift:\n${drift.join("\n")}` : "Summary unchanged; structural or authority entries differ.",
    ].join("\n");
    if (advisory) {
      console.warn(`[advisory] ${message}`);
    } else {
      console.error(message);
      process.exitCode = 1;
    }
  } else {
    console.log(
      `UI surface inventory verified: ${reactApps.length} React apps, ${htmlSurfaces.length} HTML surfaces, ${fieldOpsBuildAnalysis.summary.prototypeCount} ClientSystem 03_build prototypes.`,
    );
  }
} else {
  await writeFile(outputPath, rendered);
  await writeFile(buildOutputPath, renderedBuildAnalysis);
  console.log(
    `UI surface inventory written: ${reactApps.length} React apps, ${htmlSurfaces.length} HTML surfaces, ${componentCandidates.length} repeated component candidates, ${fieldOpsBuildAnalysis.summary.prototypeCount} ClientSystem 03_build prototypes.`,
  );
}
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await runCli();
}
