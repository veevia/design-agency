import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { compileVocabulary, lintCopy } from "./verify-wording.mjs";

const vocabulary = JSON.parse(readFileSync(new URL("../wording-vocabulary.json", import.meta.url), "utf8"));
const compiled = compileVocabulary(vocabulary);
const lint = (code) => lintCopy("fixture.tsx", code, compiled).map((finding) => `${finding.rule}:${finding.text}`);

test("flags retired action labels on buttons and action props", () => {
  assert.deepEqual(lint(`<Button>Retry</Button>`), ["retired-term:Retry"]);
  assert.deepEqual(lint(`<Button>View case</Button>`), ["retired-term:View case"]);
  assert.deepEqual(lint(`const d = ({ confirmLabel = "Confirm" }) => null;`), ["retired-term:Confirm"]);
  assert.deepEqual(lint(`notify({ actionLabel: "OK" });`), ["retired-term:OK"]);
});

test("flags retired phrases in any copy", () => {
  assert.deepEqual(lint(`<p>Use AI assist to draft it.</p>`), ["retired-term:Use AI assist to draft it."]);
  assert.deepEqual(lint(`<Input placeholder="Message the workspace agent" />`), [
    "retired-term:Message the workspace agent",
  ]);
  assert.deepEqual(lint(`const s = { label: "Action needed" };`), ["retired-term:Action needed"]);
  assert.deepEqual(lint(`<p>Ask the user first</p>`), ["retired-term:Ask the user first"]);
});

test("flags banned phrases, punctuation, error prefixes and slash dates", () => {
  assert.deepEqual(lint(`<p>Please try later</p>`), ["no-apology:Please try later"]);
  assert.deepEqual(lint(`<p>Saved successfully</p>`), ["no-apology:Saved successfully"]);
  assert.deepEqual(lint(`<p>New insights</p>`), ["no-hype:New insights", "retired-term:New insights"]);
  assert.deepEqual(lint(`<p>Saving...</p>`), ["punctuation:Saving..."]);
  assert.deepEqual(lint(`<p>All done!</p>`), ["punctuation:All done!"]);
  assert.deepEqual(lint(`<p>Error: request failed</p>`), ["error:Error: request failed"]);
  assert.deepEqual(lint(`<p>Data through 7/31/26</p>`), ["dates:Data through 7/31/26"]);
});

test("flags title case in action labels", () => {
  assert.deepEqual(lint(`<Button>Save View</Button>`), ["sentence-case:Save View"]);
  assert.deepEqual(lint(`<MenuItem>Open Case</MenuItem>`), ["sentence-case:Open Case"]);
});

test("accepts the library's legitimate copy", () => {
  const clean = [
    `<Button>Try again</Button>`,
    `<Button>Open case</Button>`,
    `<Radio value="no" label="No" />`,
    `<Button aria-label={\`Remove \${label}\`} />`,
    `const meta = { title: "Shared Core/Components/Feedback/Action toaster" };`,
    `<p>Recording decision…</p>`,
    `<span>! Needs action</span>`,
    `<p>Jul 22–31, 2026 · 4.2× usual</p>`,
    `const smartDefault = computeDefault();`,
    `<p>{count > 1 ? "items" : "item"}</p>`,
    `<p>Reads the user-facing copy</p>`,
  ];
  for (const code of clean) assert.deepEqual(lint(code), [], code);
});

test("honors a reasoned exception for its file only", () => {
  const withException = compileVocabulary({
    ...vocabulary,
    exceptions: [{ file: "fixture.tsx", rule: "sentence-case", text: "Add Waterplan signal", reason: "Product name" }],
  });
  assert.deepEqual(lintCopy("fixture.tsx", `<Button>Add Waterplan signal</Button>`, withException), []);
  assert.equal(lintCopy("other.tsx", `<Button>Add Waterplan signal</Button>`, withException).length, 1);
});

test("keeps one term per concept across the vocabulary", () => {
  const owners = new Map();
  for (const concept of vocabulary.concepts) {
    for (const term of [concept.canonical, ...concept.synonyms]) {
      const key = term.toLowerCase();
      assert.ok(!owners.has(key), `"${term}" maps to both ${owners.get(key)} and ${concept.id}`);
      owners.set(key, concept.id);
    }
  }
});
