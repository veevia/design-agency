---
title: Design Agency Storybook host
description: Run and extend the Foundations, Shared Core and product design-system Storybook catalog.
ms.date: 2026-11-23
ms.topic: tutorial
---

# Design Agency Storybook host

This package is the workspace UI host. It composes the Fluent foundation, a
brand-neutral Shared Core and independent product design systems. ClientSystem is the
first product system; future brands are siblings rather than forks of ClientSystem.

The catalog is private. A static Storybook build can contain source-level prototype
content, so publishing requires separate authorization.

## Organization

The Storybook sidebar has four layers:

```text
Workspace              Agent OS guide, Component explorer (by usage), Repository UI inventory
Foundations            UI controls by usage · Data visualization (Charts v9) ·
                       Icons (Fluent System Icons) · Upstream catalogs
Shared Core
├── Core contracts     Theme and provider · Accessibility and responsive ·
│                      State and data models · Wording
├── Components         Buttons & actions · Navigation · Inputs & forms · Titles & headers ·
│                      Cards & containers · Notifications & status · Tables & lists ·
│                      Data visualization · AI & provenance
└── Patterns           Connection gate, human review gate, case stepper, flows, table explorer
Design Systems
├── ClientSystem               Design authority · Foundations (with Fluent-to-ClientSystem bridge) ·
│                      Components (same 9 UI usage categories) · Patterns · Prototypes
└── <next brand>       The same five sections, created by npm run new:system
```

The source tree mirrors it. Dependencies point one way, Foundations ← Shared Core ←
each product, and `npm run verify:boundaries` fails on any other import:

| Layer | Location | Package entry |
|---|---|---|
| Shared Core contracts | `src/foundations/` | Design profile, `WorkspaceProvider`, Master Present theme, style recipes |
| Shared Core components | `src/components/` | `@design-agency/component-library` |
| Shared Core patterns | `src/patterns/` | `@design-agency/component-library` |
| Product systems | `src/systems/<id>/` with `authority/`, `foundations/`, `components/`, `patterns/`, `prototypes/` | `@design-agency/component-library/<id>` |
| Catalog pages | `src/catalog/workspace/`, `fluent/`, `shared-core/` | Storybook only |
| Stories | Next to each source file | Storybook only |

A product's `authority/` and `prototypes/` folders hold Storybook pages and are never
packaged. Each product's `foundations/profile.ts` exports its design profile; the
preview finds it automatically and applies it to every story under the product's
`storyPrefix`.

The component registry is the lifecycle source. Every item has a `systemId`, a
Storybook namespace and maturity evidence. Storybook stories are evidence.
Project-specific data and complete page experiences stay in their project hubs.

## Architecture decision

Use a host Storybook with composed product systems. A single theme-switching library
mixes brand and product semantics; separate packages for every system now add more
packaging work than the workspace needs. The host is the stable seam:

* Foundations and Shared Core remain central;
* ClientSystem owns its folder, package entry, namespace and design authority;
* a future brand gets a sibling system with the same five sections;
* each product already builds as its own entry (`dist/<id>.js`), so it can move to an
  independent package without changing its public Storybook hierarchy.

## ClientSystem source coverage

The `Design Systems / ClientSystem / Design authority / Source coverage` page records every component file under the
Ops, Sample Hub and Flywheel implementations, every current ClientSystem HTML surface, and
the Fluent primitives used by those sources. Each React source is marked:

* `promoted` when a library recipe has an explicit `observedConsumers` link;
* `direct-fluent` when a wrapper would only rename an upstream Fluent control;
* `project-shell` when the app boundary should remain local;
* `capture-required` when no recipe has been approved yet.

The goal is full visibility. Reuse only begins after a source is promoted and its
state, a11y and consumer evidence pass.

## ClientSystem 03_build extraction

The `Design Systems / ClientSystem / Prototypes / Build catalog` scans every repository-owned HTML
surface under `01_Project-Hubs/01_ClientSystem/03_build` (the live count is in the catalog and in
`fieldOps-build.generated.json`). Hidden directories and VPG film-run scratch (`work/` and
copied `sources/` beside a `vpg.project.yaml`) are excluded. It separates eight canonical
entry points from release copies, drafts, generated outputs, validation artifacts,
historical versions and film frames.

The scanner deduplicates identical copies and groups the lineages into reusable UI
families. The extraction maps the recurring pattern families (live count in the catalog) across Ops,
Queue, Water Signal Hub, Relay Dispatch, Waterplan and the combined Signal Hub POC.
New cross-prototype contracts are implemented as Fluent UI v9 components for:

* workspace connection and staged recovery;
* hub, role and plant switching through one `ContextSwitcher` (HubSwitcher and
  RoleSwitcher are presets of it);
* period/date monitoring controls;
* dense plant-monitor tables and responsive row cards;
* compact bar/mark evidence strips for daily, weekly and monthly density;
* threshold/reference-band trends and minute-zone distribution charts;
* record breadcrumbs and paging;
* queue search and filters;
* source freshness and demo/snapshot disclosure;
* process-stage and data-lineage flows;
* searchable, sortable, exportable table-explorer dialogs;
* rule definitions, validation checks and approval boundaries;
* signal indexes, signal reports and evidence-based decisions;
* decision and audit history;
* normalized evidence comparison;
* complete case workspaces, invitation responses and sharing;
* external risk: ranked sites to look at first, 1–5 risk scores with their change
  since the earlier assessment, evidence dots, a score-change (dumbbell) chart, site
  impact briefs, a G6 signal-to-metric pathway graph and AI ask-about panels;
* composed plant and operational monitors;
* global search with grouped results and a Ctrl/Cmd+K shortcut;
* state tabs with counts (`CountTabs`, also a `QueueToolbar` slot) and segmented
  single choices (`SegmentedControl`, the `segment-group` recipe);
* sortable, row-selectable tables with an optional card layout below 600 px;
* nested and disabled navigation-rail destinations;
* two-axis category heatmaps and scored risk hierarchies with period change;
* forecast (dashed) trend series and anomaly markers;
* what-if planning forms with inline validation;
* record facts (`FactList`), evidence provenance (`EvidenceTag`: observed, reported,
  assumed, simulated, AI draft) and transient action toasts with undo or retry.

All eight canonical entry points were route-audited against the registry: Relay Dispatch
first, then Signal Hub POC V3, both Queue builds, both Ops builds, Water Signal Hub and
Waterplan. Every recurring pattern the audits found maps to a registered component in
the build catalog; one-prototype layouts stay compositions of these components.

The `CaseStepper` supports both vertical case content and the compact horizontal
three- and four-step progress strips used by CoA and operational case workflows.

## Product system design guidance

Each product system under `src/systems/<id>/` is governed by its registered
[DESIGN.md](../../01_Project-Hubs/synthetic-field-ops/03_build/DESIGN.md). It includes the
color, type, spacing and component recipes, the full design prose, and the
governance and verification rules for that system.

The ClientSystem profile applies those recipes to Fluent controls through
`src/systems/fieldOps/foundations/fieldOps-style-hooks.ts`: medium buttons, inputs and selects are 34 px
with 6 × 14 px padding, icon buttons are 34 px square, controls use the 8 px radius
and medium or large cards use the 12 px container radius. Small cards stay at 8 px as
tiles. Links are Ink with a grey underline, tint badges are the 22 px pills, filter
chips are 30 px with 8 px corners and an Ink active chip, and checked checkboxes,
radios and switches are Ink, never Action Red. `WorkspaceProvider` remounts when the
profile changes, so a profile with style hooks and one without never share React hook
order.

Shared Core controls that are not Fluent components take **profile recipes** instead
of style hooks: `states.loading: "message"` says what is loading in words rather than
drawing grey bars, and `controls.segments: "filled"` fills the selected segment with
Ink. ClientSystem's profile sets both. Recipe values Fluent has no token for (the 13 px body,
the 6 px status cell, the h2 and h3 sizes) are `fieldOpsTokens` from
`foundations/fieldOps-tokens.ts`; ClientSystem maps Fluent's medium radius to DESIGN.md's 8 px
control corner and large to the 12 px container.

## ClientSystem Relay Dispatch conversion

Relay Dispatch, the preferred ClientSystem baseline, is converted into granular parts, each
with stories on the prototype's own copy and data
(`src/systems/fieldOps/prototypes/relay-dispatch/` holds the Storybook-only fixtures):

| Folder | Parts |
|---|---|
| `components/evidence` | Status cell, line and glyph, evidence strip and bullet, value against limit, status matrix, lens cell, finding chip, measure location, source cadence |
| `components/metrics` | KPI tile (with a share bar), KPI group, compared value |
| `components/analysis` | AI marker and verdict, file checks, explanation fit, lead list, calculation trace |
| `components/risk` | Risk score, score history and shift, score key, evidence dots and agreement, ranked site list, signal highlight, plant hypothesis |
| `components/charts` | Daily expected chart, score change chart, pathway graph (G6), operational evidence |
| `components/tables` | Record table: recessed heads, grouped column heads, sticky identifiers, row groups, labelled row cards at 719 px and below |
| `components/lineage` | Lineage summary (Input, Intelligence, Human), flow step card |
| `components/connection` | Data connection chip, source details |
| `components/cases` | Sharing marker, case step bar, case status bar, AI draft field, case signal list |
| `patterns/plant-monitor`, `signal-feed`, `finding-report`, `external-risk` | Each Relay Dispatch screen family |
| `patterns/cases` | Case table, case workspace, case summary, case notes, the four step forms (Assess, Collaborate, Monitor, Close), invitations |
| `patterns/data-configuration` | Findings flow (G6 links with tracing), validation checks |

`Prototypes / Relay Dispatch / Screens` composes them into the overview (bottler and
ClientSystem), both signal feeds, both finding reports, External risk, a site's impact
brief, all cases, a case on Assess and on Monitor, and Data configuration (its data
flow tab, and its metrics and rules tab). Report parts respond to their own width through container queries,
so they hold inside the workspace shell as well as on a page.

Where the prototype and DESIGN.md differ, DESIGN.md wins: links are Ink, not red; the
AI sparkle is Soft Ink, not violet; phone tables become labelled cards instead of
scrolling; selected segments and chips are Ink; loading is said in words. Waterplan's
ranked list, dumbbell and score shades are DESIGN.md D-7 candidates: their registry
entries carry `"decision": "D-7"`, and they use ClientSystem semantic tokens, never new
palette hues, until that decision closes. The lineage parts carry `"decision": "D-12"`:
Input Blue and AI Violet appear only on their 8 px marks and legend keys, so flow
links are neutral and a traced path is drawn in Ink. Cards off a traced path keep
full contrast, where the prototype fades them, so their text stays legible. Prose
tables, as in the prototype, fill their container down to a 620 px floor (560 px
inside a folded section), then scroll in their card. Identifiers wrap at their
seams with `breakableText`: after "_" and before a file extension's ".". The case
summary's first section is "AI finding", not the prototype's "AI insight", because the
wording vocabulary retires "insight". An outcome reads "Confirmed", never the raw
"APPROVED" key.

Not converted: the External risk locator map, which needs a map layer the approved
libraries do not provide (the ranked list carries the same order); the site page's
other tabs (risk tree, basin outlook, supply, mitigation actions and news), whose
content the impact brief already summarizes; and Data configuration's developer
references (the data model's columns, process stage coverage and recording rules),
which show only their introductions.

The `Shared Core / Foundations / Provider and theme` page shows neutral provider
behavior. The `Foundations / Fluent primitives` page shows the published components available to recipes.
Do not copy the generated guidance into a second component or Markdown source.

## Product system design audit

Each product system audit tracks version history, token drift fixes, and build evaluations while
keeping the registered [DESIGN.md](../../01_Project-Hubs/synthetic-field-ops/03_build/DESIGN.md) as the only
rule authority.

Run `npm run scan:ui` after the audit or design authority changes. The scanner
validates the audit structure and records a source hash in the generated catalog.
Do not edit the generated audit data directly.

## Run

```bash
cd 05_Library/component-library
npm ci
npm run storybook
```

Storybook opens on <http://localhost:6006>. The toolbar's color-mode control
previews Foundations and Shared Core in light or dark; ClientSystem stays light because its
`DESIGN.md` defines no dark palette.

### Find a component before writing one

```bash
npm run find -- heatmap
npm run find -- signal --system fieldOps
```

### Generate an AI agent build pack and screen recipe

Before building a React screen in a project hub, print the system's setup snippet,
9-category component directory, quality gates and canonical screen recipe:

```bash
npm run agent:context -- --system fieldOps --target 01_Project-Hubs/01_ClientSystem/03_build/<app>/web
npm run agent:context -- --system fieldOps --recipe shell
npm run agent:context -- --system fieldOps --recipe overview
```

`find` ranks registry entries by id, name, category and keywords and prints each
match's system, maturity, export and story. Agents run it before building UI;
reuse Shared Core anywhere and a product system's components only in that product.

## Complete Fluent UI catalog

The workspace Storybook composes the complete official catalogs:

* Fluent UI React v9
* Fluent UI Charts v9
* Fluent System Icons

These are references, not copied stories. Use Shared Core stories for brand-neutral
contracts and the matching product system for branded recipes.

To use a locally built copy of the pinned Fluent mirror, set one or more
composition URLs before starting Storybook:

```bash
FLUENT_UI_V9_STORYBOOK_URL=http://127.0.0.1:3000 \
FLUENT_CHARTS_STORYBOOK_URL=http://127.0.0.1:3001 \
FLUENT_ICONS_STORYBOOK_URL=http://127.0.0.1:3002 \
npm run storybook
```

## Verify

```bash
npm run check
```

`check` is the local merge gate. It runs `verify` (registry, boundary, style and
wording checks and their tests, TypeScript, package build and production Storybook build),
`test-storybook` and `audit:ui` (Fluent
package and import discipline). Hosted CI is not available: GitHub-hosted runners
are disabled for this enterprise repository and the lockfile resolves from the
internal Azure feed, so run `npm run check` before merging.

Component tests run in Playwright Chromium through the Storybook Vitest addon.
Install that browser once before running them:

```bash
npx playwright install chromium
```

Every story is tested in two projects. `storybook` renders with the system's
default colors under an operating system set to dark; `storybook-dark` renders the
dark palette under an operating system set to light. Each pass therefore catches
any color that follows the operating system instead of the provider. The dark
pass skips the layout and visual steps.

In each pass, every story is tested these ways:

* **Interactions:** the story's `play` function, when present.
* **Accessibility:** axe runs on every story (`a11y.test: "error"` blocks).
* **Layout gate:** `.storybook/layout-gate.ts` re-measures each story at 320, 768,
  1024 and 1440 px. It fails when the page scrolls sideways or when content is cut
  off by an `overflow: hidden` ancestor, and names the offending element.
  Intentional scroll regions (`overflow-x: auto`), ellipsis text and visually
  hidden labels are allowed. Narrow or skip it per story with
  `parameters.layoutGate: { widths, ignore }` or `layoutGate: false`, and state the
  reason in the story.

* **Visual regression:** `.storybook/visual-snapshot.ts` screenshots each story at
  1024 px wide and the story's full height (900–3000 px), with open popovers,
  listboxes and persistent toasts left in place, and compares it with its reference
  in `.storybook/visual-baselines/`
  (pixelmatch, about 180 px of tolerance; repeat runs on one machine are
  pixel-identical). A failure writes the actual and diff images to
  `test-results/visual-diffs/`. After an intended change, review those images, then
  refresh every reference with `npm run test-storybook:update-visual`, or one file
  with `npm run test-storybook:update-visual -- <story file>`. Never pass a path
  straight after a bare `--update`: Vitest reads it as the update mode. References
  are per platform (`-chromium-darwin.png`); another OS records its own on first run.
  A first run also writes a reference for any new story, so review new references
  like diffs. Pages generated from repository data set `parameters.visual: false`.
  Timed toasts dismiss during capture, so visual stories use `timeout: -1`.

The layout and visual steps run only under Vitest. In `npm run storybook` they do
nothing. Chromatic is not used: it uploads story renders to an external service,
which is not approved for ClientSystem content.

### Data views and status copy

A component registered with `"dataView": true` must export loading, error and empty
stories named in its `states` map; `verify:catalog` fails otherwise. Data views take
`dataState` (`ready` | `loading` | `error` | `empty`) and `dataStateDetails`, and
render through `DataStateView`. Write empty-state copy that says what to do next.

Status labels and tones come from `src/components/status/statusVocabulary.ts`. Do
not print raw state keys such as `requires-review` and do not map states to badge
colors inside a component. Every system uses the same four tones: success (done or
within limits), warning (needs attention or in progress), danger (blocked, failing
or outside limits) and neutral (information, unknown or not started). There is no
blue informational tone. **Shared Core › Foundations › State and data models**
renders every vocabulary from `statusVocabularies`.

### Wording

Copy follows the Storybook page **Shared Core › Foundations › Wording**, rendered from
`wording-vocabulary.json`. That file holds the rules, each with its source, and the
controlled vocabulary: one canonical term per concept, the synonyms it replaces,
evidence, and a status. Settled terms are enforced. Proposed terms carry an owner,
a trigger and an expiry, and wait for the owner's decision before enforcement.

`npm run verify:wording` reads the user-facing copy in every component and story
(JSX text, labels, titles, placeholders, descriptions and `*Label` props). It fails on:

* banned phrases: please, sorry, "successfully", "insights" and other hype;
* retired terms, such as Retry (write Try again), View (write Open), "AI assist"
  (write Ask AI) or a bare Confirm or OK;
* three-dot ellipses, exclamation marks, "Error:" prefixes and slash dates;
* title case in action labels.

The design authority comes first: Master Present's Voice, Component content and AI
sections for Foundations and Shared Core, and a product's DESIGN.md inside that
product. The vocabulary cites those sections rather than restating them. Record a
justified exception in `exceptions` with its file, rule, text and reason.

### Style checks

`npm run verify:styles` reads every `makeStyles` call and inline `style` object.
It fails when a component:

* uses a literal color, or a Fluent `tokens.color*` value, outside the theme files
  (use `var(--color-*)` roles so every profile and mode resolves them);
* sets type, radius or elevation by hand instead of through tokens;
* writes a Fluent spacing step (2, 4, 6, 8, 10, 12, 16, 20, 24 or 32 px) as a literal;
* uppercases or letter-spaces a label (both authorities set labels in sentence case
  with normal tracking);
* copies the visually hidden recipe instead of spreading `visuallyHidden` from
  `src/foundations/style-recipes.ts`;
* references a CSS variable that no theme, the starter or the file itself defines;
* sets text below 12 px with `tokens.fontSizeBase100` or `Caption2`.

`src/foundations/style-recipes.ts` holds the shared recipes: `visuallyHidden` and
`sectionLabel`, the 12 px semibold label for section titles and evidence fields.
Text never goes below the 12 px floor (`fontSizeBase200`). Monospace comes from
`tokens.fontFamilyMonospace`, which each theme sets: Geist Mono for Master Present
and Cascadia Code for ClientSystem. Exceptions with their reasons are listed at the top of
`scripts/verify-styles.mjs`.

### Color modes

Each registry system lists its `colorModes`. Foundations and Shared Core support
light and dark; ClientSystem supports light only. The palettes live in the Fluent themes,
so dialogs, menus and toasts that render in portals follow the provider's mode.
`src/foundations/color-modes.generated.ts` holds the Master Present light and dark
palettes; regenerate it from the starter with `npm run sync:color-modes`.
`verify:catalog` fails when it drifts from the starter's `globals.css`.

### Brand neutrality

Foundations and Shared Core contain no product copy. Each product system lists its
`brandTerms` in the registry (ClientSystem: ClientSystem, Brand, Relay Dispatch, Signal Hub, Ops and so
on), and `verify:catalog` fails when a Foundations or Shared Core source or story
uses one. `WorkspaceProvider` takes a profile instead of naming products, so Shared
Core needs no exception; a justified one goes in the neutral system's
`brandTermExceptions` with a reason.

### Selection and naming conventions

* Selectable table rows and cards use one radio group (`TableSelectionCell` or
  `Radio`): Tab reaches the group and arrow keys move the selection. A click
  elsewhere in a row also selects it unless it lands on a nested control
  (`isFromNestedControl` in `src/components/data-display/rowSelection.ts`).
* A repeated action inside cards is named for its card with `aria-labelledby`
  (button text plus card title), never with `String(node)`: titles are React
  nodes.
* A labelled container needs a role that accepts a name, usually `group`.

## Refresh the repository inventory

```bash
npm run scan:ui
```

The scan records package roots, React/Vite/Next surfaces, repeated exported
components, custom-token files, standalone HTML prototypes, the complete ClientSystem
`03_build` lineage, the ClientSystem design authority and the ClientSystem design audit. It excludes
vendored mirrors, installed dependencies, hidden directories and VPG film-run scratch.

The inventory reads the whole repository, so other workstreams make it stale without
touching the library. `verify:catalog` therefore reports drift as an advisory with a
summary of changed counts. `npm run verify:inventory` is the strict check: run it, then
`npm run scan:ui`, when you intend to refresh the catalog.

## Build the consumable package

```bash
npm run build
```

The package build emits one ES module entry per layer, TypeScript declarations and
shared styles under `dist/`: `index.js` for Shared Core and `<id>.js` for each product
system registered in `component-registry.json`. It does not publish. A consuming React
or Vite app can use the exported components after the package is built or linked:

```tsx
import { StatusBadge, WorkspaceProvider } from "@design-agency/component-library";
import { profile, SignalCard } from "@design-agency/component-library/fieldOps";

<WorkspaceProvider profile={profile}>{app}</WorkspaceProvider>;
```

`styles.css` carries tokens and profile variables only (about 5 kB gzipped). It no
longer inlines the Geist font: Vite library mode embeds every asset as base64, which
made the stylesheet 123 kB. Apps on the Shared Core or Master Present profile load
the fonts once themselves:

```ts
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "@design-agency/component-library/styles.css";
```

The ClientSystem profile uses its own font stack and needs no extra import.

For Next.js 16 (Turbopack) and React 19 apps, set `install-links=true` in `.npmrc`
and install with `npm install --install-links` so npm packs a clean copy of `dist/`
and `tokens/` instead of a symlink (avoiding Turbopack symlink restrictions and
duplicate `react` / `FluentProvider` contexts). Standalone CSS token bundles
(`@design-agency/component-library/tokens/master-present.css`, `tokens/fieldOps.css`,
and `tokens/fieldOps-legacy-aliases.css`) are verified by `npm run verify:tokens` and
regenerated with `npm run sync:tokens`.

## Add a component

1. Resolve the target's visual authority.
2. Check the Fluent UI and existing project implementations before writing a new
   wrapper.
3. Put brand-neutral source under `src/components/` or `src/patterns/`, and product
   source under `src/systems/<id>/components/` or `patterns/`.
4. Write its copy by the [wording guide](#wording) and its styles from tokens and
   `style-recipes.ts`; `verify:wording` and `verify:styles` check both.
5. Add states, controls and interaction evidence in an adjacent story. Data views
   also add `Loading`, `ErrorState` (`name: "Error"`) and `Empty` stories and declare
   them in the registry `states` map.
6. Export the component from `src/index.ts`, or from `src/systems/<id>/index.ts` for
   a product.
7. Register it in `component-registry.json`.
8. Run the complete verification command.
9. Set `systemId` to `shared-core` or the owning product system and use that system's
   Storybook prefix.

## Add a design system

```bash
npm run new:system -- contoso "Contoso" --authority ../../01_Project-Hubs/<hub>/_assets/DESIGN.md
```

The command creates `src/systems/contoso/` with a light theme copied from Shared
Core, its design profile, a color roles story and a Design authority overview. It
adds the registry entry and the `./contoso` package export; Storybook, the build and
the boundary check pick the system up from the registry. `--dry-run` shows the plan,
and an id or title already in use is refused. Then:

1. Replace the neutral theme values with the DESIGN.md palette, and add dark mode
   only if the authority defines one.
2. List the brand's names in `brandTerms`.
3. Import Fluent and Shared Core only. Never import another product system.
4. Record the first visual references, review them, and run `npm run check`.

The **Design Systems › Future Brand › Getting started** page in Storybook repeats
these steps.

Use the existing Fluent component directly when a wrapper would only rename it.
Create a shared recipe when the repetition includes layout, state semantics,
accessibility or Agent OS behavior.

## Adoption rule

Do not replace project-local copies in bulk. Adopt one component per app, verify the
same visual and interaction states in Storybook, then migrate the next call site.
Page-level shells, data stores, account logic and one-off guided tours remain local.

## Promotion contract

* `experimental` is available for evaluation but has no cross-project guarantee.
* `validated` has representative stories, passing accessibility tests and at least
  one real project use.
* `stable` has at least two project uses or an explicit workspace-wide decision, plus
  documented migration guidance.
* `deprecated` identifies the replacement and remains until consumers migrate.

The `component-registry.json` file is the machine-readable source for this lifecycle.
The Agent OS should update maturity only when the evidence for that transition exists.

A component that a design decision scopes, such as a candidate held until the decision
closes, names it in `decision` (for example `"D-7"`). `verify:catalog` checks that the
system's DESIGN.md defines it, and `npm run find` prints "scoped by D-7". Read the
decision before using the component outside the scope it names.

Adoption is recorded in `adoptedBy`: repository files that import the export from
`@design-agency/component-library`. `verify:catalog` rejects a `validated` component
without one verified adopter and a `stable` component without two (or a
`stableDecision`). `observedConsumers` is different: it lists places where a local copy
of the pattern exists, which are adoption candidates, not uses. The verifier prints how
many components are adopted; promote a component in the same change that adopts it.

## HTML-only prototypes

Keep full HTML experiences in their project hubs. Use `HtmlPrototypeFrame` to show
trusted local HTML inside the catalog or to create a linkable preview from a static
copy. The frame is a reference surface, not a replacement for direct component,
accessibility or interaction testing.

## Agent workflow

See [AGENTS.md](AGENTS.md) for the operating contract used by AI-assisted component
work.
