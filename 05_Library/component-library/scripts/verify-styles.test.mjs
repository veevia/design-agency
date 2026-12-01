import assert from "node:assert/strict";
import test from "node:test";
import { lintStyles } from "./verify-styles.mjs";

const defined = new Set(["--color-ink", "--color-surface", "--scrim", "--elevation-2", "--font-geist-mono"]);
const rulesFor = (body, fileName = "src/fixture.tsx") =>
  lintStyles(fileName, `const useStyles = makeStyles({ root: { ${body} } });`, defined).map((finding) => finding.rule);

test("flags off-system values in makeStyles", () => {
  assert.deepEqual(rulesFor(`color: "#171717"`), ["color-token"]);
  assert.deepEqual(rulesFor(`background: "rgb(0 0 0 / 48%)"`), ["color-token"]);
  assert.deepEqual(rulesFor(`color: tokens.colorNeutralForeground1`), ["color-token"]);
  assert.deepEqual(rulesFor(`textTransform: "uppercase"`), ["sentence-case"]);
  assert.deepEqual(rulesFor(`letterSpacing: "0.04em"`), ["tracking"]);
  assert.deepEqual(rulesFor(`fontSize: "13px"`), ["type-token"]);
  assert.deepEqual(rulesFor(`fontWeight: 600`), ["type-token"]);
  assert.deepEqual(rulesFor(`fontFamily: "var(--font-geist-mono), monospace"`), ["type-token"]);
  assert.deepEqual(rulesFor(`borderRadius: "6px"`), ["radius-token"]);
  assert.deepEqual(rulesFor(`gap: "8px"`), ["spacing-token"]);
  assert.deepEqual(rulesFor(`boxShadow: "0 8px 16px black"`), ["elevation-token"]);
  assert.deepEqual(rulesFor(`clip: "rect(0, 0, 0, 0)"`), ["recipe"]);
  assert.deepEqual(rulesFor(`fontSize: tokens.fontSizeBase100`), ["min-text-size"]);
  assert.deepEqual(rulesFor(`fontSize: tokens.fontSizeBase200`), []);
  assert.deepEqual(lintStyles("src/a.tsx", `<Caption2>Note</Caption2>`, defined).map((finding) => finding.rule), ["min-text-size"]);
});

test("flags nested selectors and inline story styles", () => {
  assert.deepEqual(rulesFor(`":hover": { color: "#fff" }`), ["color-token"]);
  const inline = lintStyles("src/a.stories.tsx", `<dd style={{ fontWeight: 600 }} />`, defined);
  assert.deepEqual(inline.map((finding) => finding.rule), ["type-token"]);
});

test("flags undefined CSS variables but not local or Fluent ones", () => {
  const code = `const s = makeStyles({ a: { color: "var(--color-inkk)", width: "var(--local-width)", gap: "var(--spacingHorizontalS)", "--local-width": "4px" } });`;
  assert.deepEqual(
    lintStyles("src/fixture.tsx", code, defined).map((finding) => `${finding.rule}:${finding.value}`),
    ["undefined-variable:--color-inkk"],
  );
});

test("accepts token-based styles", () => {
  const clean = [
    `color: "var(--color-ink)", background: "var(--color-surface)"`,
    `fontSize: tokens.fontSizeBase200, fontWeight: tokens.fontWeightSemibold, fontFamily: tokens.fontFamilyMonospace`,
    `gap: tokens.spacingHorizontalS, padding: \`\${tokens.spacingVerticalXS} \${tokens.spacingHorizontalM}\``,
    `margin: "-1px", paddingTop: "1px", gridTemplateColumns: "180px repeat(4, 48px)"`,
    `borderRadius: tokens.borderRadiusMedium, letterSpacing: "-0.04em"`,
    `boxShadow: "var(--elevation-2)"`,
    `boxShadow: \`inset 3px 0 0 var(--color-ink)\``,
    `background: "var(--scrim)", textTransform: "none"`,
    `...visuallyHidden`,
  ];
  for (const body of clean) assert.deepEqual(rulesFor(body), [], body);
});

test("allows literal colors only in theme files and honors reasoned exceptions", () => {
  assert.deepEqual(
    lintStyles("src/systems/fieldOps/foundations/fieldOps-theme.ts", `export const t = { colorBrandBackground: tokens.colorBrandBackground };`, defined),
    [],
  );
  assert.deepEqual(rulesFor(`paddingLeft: "24px"`, "src/components/navigation/GlobalSearch.tsx"), []);
  assert.deepEqual(rulesFor(`paddingLeft: "24px"`, "src/components/navigation/Other.tsx"), ["spacing-token"]);
});
