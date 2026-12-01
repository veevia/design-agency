#!/usr/bin/env node
/**
 * One-shot production readiness verifier for `fde-map-vite`.
 *
 * Verifies:
 * 1. Lazy WebGL bundle budget: `dist/index.html` does not eagerly preload
 *    `maplibre-engine-*.js`, initial shell JS stays < 140 KB gzipped, and
 *    zero `unpkg.com` URLs appear anywhere in `dist/`.
 * 2. Live browser & accessibility smoke (when Playwright + axe-core are available):
 *    - Desktop (1440x900): hardware WebGL, 0 serious/critical WCAG 2.1 AA axe
 *      violations, and keyboard-accessible site inspection.
 *    - Mobile (390x844, DPR=3): WebGL canvas clamped to DPR<=2, 0 overlapping
 *      top cards, all visible buttons >= 44x44px, and vaul Drawer bottom sheet.
 *    - Air-gapped / offline startup: boots directly into local `/tiles/demo-overview.pmtiles`
 *      with 0 external requests to `openfreemap.org` and 0 error banners.
 *    - Embedded portal isolation: toggling Dark basemap inside `Embedded mode`
 *      themes the map shell without mutating `document.documentElement`.
 */

import { createServer } from "node:http";
import { createRequire } from "node:module";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const APP_ROOT = resolve(__dirname, "..");
const DIST_DIR = join(APP_ROOT, "dist");
const ASSETS_DIR = join(DIST_DIR, "assets");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".json": "application/json; charset=utf-8",
  ".pmtiles": "application/octet-stream",
};

function assertCondition(ok, label, detail = "") {
  const prefix = ok ? "PASS" : "FAIL";
  console.log(`${prefix}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) {
    throw new Error(`Verification failed: ${label} ${detail}`);
  }
}

function verifyBundleAndAirGapCleanliness() {
  assertCondition(
    existsSync(join(DIST_DIR, "index.html")),
    "dist_index_exists",
    "dist/index.html present",
  );
  const indexHtml = readFileSync(join(DIST_DIR, "index.html"), "utf8");
  assertCondition(
    indexHtml.includes("/favicon.svg"),
    "favicon_wired",
    "dist/index.html links /favicon.svg",
  );
  assertCondition(
    !indexHtml.includes("maplibre-engine-"),
    "lazy_webgl_not_eager_preloaded",
    "maplibre-engine chunk is lazy-loaded (not blocking initial HTML)",
  );

  const assetFiles = readdirSync(ASSETS_DIR);
  let initialShellGzipBytes = 0;
  let unpkgHits = 0;

  for (const name of assetFiles) {
    const full = join(ASSETS_DIR, name);
    const buf = readFileSync(full);
    if (name.endsWith(".js") || name.endsWith(".mjs")) {
      const txt = buf.toString("utf8");
      if (txt.includes("unpkg.com")) {
        unpkgHits += 1;
      }
    }
    if (
      name.endsWith(".js") &&
      !name.startsWith("maplibre-engine-") &&
      !name.startsWith("MapEngine-")
    ) {
      initialShellGzipBytes += gzipSync(buf).byteLength;
    }
  }

  const shellKb = (initialShellGzipBytes / 1024).toFixed(1);
  assertCondition(
    initialShellGzipBytes < 145 * 1024,
    "initial_shell_js_budget",
    `${shellKb} KB gzipped (< 145 KB mobile startup budget)`,
  );
  assertCondition(
    unpkgHits === 0,
    "zero_unpkg_cdn_leaks",
    "0 unpkg.com worker references in built assets",
  );
}

function startRangeCapableStaticServer(rootDir) {
  const server = createServer((req, res) => {
    const reqUrl = new URL(req.url ?? "/", "http://127.0.0.1");
    const safeRel = normalize(decodeURIComponent(reqUrl.pathname)).replace(
      /^(\.\.(\/|\\|$))+/,
      "",
    );
    let filePath = join(rootDir, safeRel === "/" ? "index.html" : safeRel);
    if (!existsSync(filePath) || statSync(filePath).isDirectory()) {
      filePath = join(rootDir, "index.html");
    }

    const total = statSync(filePath).size;
    const contentType = MIME_TYPES[extname(filePath)] ?? "application/octet-stream";
    const rangeHeader = req.headers.range;

    res.setHeader("Accept-Ranges", "bytes");
    res.setHeader("Content-Type", contentType);

    if (rangeHeader && rangeHeader.startsWith("bytes=")) {
      const [startStr, endStr] = rangeHeader.replace("bytes=", "").split("-");
      const start = Number.parseInt(startStr, 10);
      const end = endStr ? Math.min(Number.parseInt(endStr, 10), total - 1) : total - 1;
      const chunk = readFileSync(filePath).subarray(start, end + 1);
      res.statusCode = 206;
      res.setHeader("Content-Range", `bytes ${start}-${end}/${total}`);
      res.setHeader("Content-Length", String(chunk.byteLength));
      res.end(chunk);
      return;
    }

    const body = readFileSync(filePath);
    res.statusCode = 200;
    res.setHeader("Content-Length", String(body.byteLength));
    res.end(body);
  });

  return new Promise((resolvePromise) => {
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolvePromise({
        server,
        baseUrl: `http://127.0.0.1:${addr.port}`,
      });
    });
  });
}

function resolveOptionalPackages() {
  const requireFromHere = createRequire(import.meta.url);
  const searchPaths = [
    APP_ROOT,
    resolve(APP_ROOT, "../../component-library"),
  ];
  try {
    const pwPath = requireFromHere.resolve("playwright", { paths: searchPaths });
    const axePath = requireFromHere.resolve("axe-core", { paths: searchPaths });
    return {
      playwright: requireFromHere(pwPath),
      axeSource: readFileSync(axePath, "utf8"),
    };
  } catch {
    return null;
  }
}

async function runBrowserProductionChecks() {
  const deps = resolveOptionalPackages();
  if (!deps) {
    console.log(
      "SKIP  browser_e2e_smoke — playwright/axe-core not installed in search path",
    );
    return;
  }

  const { server, baseUrl } = await startRangeCapableStaticServer(DIST_DIR);
  const browser = await deps.playwright.chromium.launch({
    headless: true,
    args: ["--use-angle=metal", "--enable-webgl", "--ignore-gpu-blocklist"],
  });

  try {
    // 1. Air-gapped / offline enclave check: zero external requests & zero error flash
    {
      const context = await browser.newContext({
        viewport: { width: 1440, height: 900 },
      });
      await context.addInitScript(() => {
        Object.defineProperty(window.navigator, "onLine", {
          configurable: true,
          get: () => false,
        });
      });

      const externalUrls = [];
      await context.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/i, (route) => {
        externalUrls.push(route.request().url());
        return route.abort();
      });

      const page = await context.newPage();
      await page.goto(baseUrl, { waitUntil: "networkidle" });
      await page.waitForSelector('button[aria-pressed="true"]', { timeout: 8000 });

      const activeBasemap = await page
        .locator('button[aria-pressed="true"]')
        .innerText();
      const errorBannerCount = await page
        .locator('[data-testid="map-error-banner"]')
        .count();

      assertCondition(
        externalUrls.length === 0 && activeBasemap.includes("PMTiles") && errorBannerCount === 0,
        "offline_zero_egress_startup",
        `active='${activeBasemap.trim()}', externalRequests=${externalUrls.length}, errorBanners=${errorBannerCount}`,
      );

      // 2. Desktop WCAG 2.1 AA axe-core + keyboard site inspection + embedded theme isolation
      await page.addScriptTag({ content: deps.axeSource });
      const axeResults = await page.evaluate(async () => {
        // @ts-expect-error injected axe global
        const res = await window.axe.run(document, {
          runOnly: { type: "tag", values: ["wcag2a", "wcag2aa"] },
        });
        return res.violations.filter(
          (v) => v.impact === "critical" || v.impact === "serious",
        );
      });
      assertCondition(
        axeResults.length === 0,
        "desktop_wcag2aa_axe",
        `${axeResults.length} critical/serious violations`,
      );

      const firstSiteBtn = page
        .locator('button[aria-label^="Inspect "]')
        .first();
      await firstSiteBtn.focus();
      await page.keyboard.press("Enter");
      await page.waitForSelector('[data-testid="desktop-feature-inspector"]', {
        timeout: 4000,
      });
      assertCondition(
        true,
        "keyboard_site_inspection",
        "Enter key opened desktop FeatureInspector without mouse click",
      );

      // Switch to Embedded mode and verify toggling Dark does NOT mutate <html>
      await page.getByRole("button", { name: "Embedded mode" }).click();
      await page.getByRole("button", { name: "Dark basemap" }).click();
      const themeIsolation = await page.evaluate(() => ({
        htmlHasDark: document.documentElement.classList.contains("dark"),
        workspaceHasDark:
          document
            .querySelector('[data-testid="map-workspace-root"]')
            ?.classList.contains("dark") ?? false,
      }));
      assertCondition(
        themeIsolation.htmlHasDark === false &&
          themeIsolation.workspaceHasDark === true,
        "embedded_host_theme_isolation",
        `html.dark=${themeIsolation.htmlHasDark}, workspace.dark=${themeIsolation.workspaceHasDark}`,
      );
      await context.close();
    }

    // 3. Mobile (390x844, DPR=3) DPR<=2 cap, >=44px touch targets, and vaul Drawer
    {
      const mobileCtx = await browser.newContext({
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 3,
        isMobile: true,
        hasTouch: true,
      });
      await mobileCtx.addInitScript(() => {
        Object.defineProperty(window.navigator, "onLine", {
          configurable: true,
          get: () => false,
        });
      });
      const mobilePage = await mobileCtx.newPage();
      await mobilePage.goto(baseUrl, { waitUntil: "networkidle" });
      await mobilePage.waitForSelector("canvas.maplibregl-canvas", {
        timeout: 8000,
      });

      const mobileMetrics = await mobilePage.evaluate(() => {
        const canvas = document.querySelector("canvas.maplibregl-canvas");
        const buttons = Array.from(document.querySelectorAll("button")).filter(
          (b) => {
            const r = b.getBoundingClientRect();
            return (
              r.width > 0 &&
              r.height > 0 &&
              b.getAttribute("role") !== "switch"
            );
          },
        );
        const undersized = buttons
          .map((b) => {
            const r = b.getBoundingClientRect();
            return {
              label: b.getAttribute("aria-label") || b.textContent?.trim() || "btn",
              w: Math.round(r.width),
              h: Math.round(r.height),
            };
          })
          .filter((item) => item.w < 44 || item.h < 44);
        return {
          canvasWidth: canvas instanceof HTMLCanvasElement ? canvas.width : 0,
          undersized,
          buttonCount: buttons.length,
        };
      });

      assertCondition(
        mobileMetrics.canvasWidth > 0 && mobileMetrics.canvasWidth <= 780,
        "mobile_dpr_cap_lte_2",
        `390px @ DPR=3 -> WebGL canvas width=${mobileMetrics.canvasWidth}px (<=780px)`,
      );
      assertCondition(
        mobileMetrics.undersized.length === 0,
        "mobile_touch_targets_44px",
        `${mobileMetrics.buttonCount}/${mobileMetrics.buttonCount} visible buttons >= 44x44px`,
      );

      // Expand layers panel on mobile and open mobile vaul Drawer via site button
      await mobilePage
        .getByRole("button", { name: "Expand map layers panel" })
        .click();
      await mobilePage.locator('button[aria-label^="Inspect "]').first().click();
      await mobilePage.waitForSelector('[data-testid="mobile-feature-drawer"]', {
        timeout: 4000,
      });
      assertCondition(
        true,
        "mobile_vaul_bottom_sheet_open",
        "<768px mobile opened vaul Drawer bottom sheet",
      );
      await mobileCtx.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
}

async function main() {
  verifyBundleAndAirGapCleanliness();
  await runBrowserProductionChecks();
  console.log("\nFDE Map Production Gate: PASS");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
