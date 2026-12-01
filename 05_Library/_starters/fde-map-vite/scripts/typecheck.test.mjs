// @vitest-environment node
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";

it("reports type errors in both the application and Vite config", () => {
  const starter = fileURLToPath(new URL("../", import.meta.url));
  const dir = mkdtempSync(join(tmpdir(), "fde-map-typecheck-"));
  try {
    for (const file of ["package.json", "tsconfig.json", "tsconfig.app.json", "tsconfig.node.json"]) {
      copyFileSync(join(starter, file), join(dir, file));
    }
    mkdirSync(join(dir, "src"));
    for (const file of ["src/probe.ts", "vite.config.ts"]) {
      writeFileSync(join(dir, file), 'export const invalid: number = "not a number";\n');
    }

    const result = spawnSync("npm run --silent typecheck", {
      shell: true, cwd: dir, encoding: "utf8",
      env: { ...process.env, PATH: join(starter, "node_modules", ".bin") + delimiter + process.env.PATH },
    });
    expect(result.status).not.toBe(0);
    expect(result.stdout).toMatch(/src[/\\]probe\.ts.*TS2322/);
    expect(result.stdout).toMatch(/vite\.config\.ts.*TS2322/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
