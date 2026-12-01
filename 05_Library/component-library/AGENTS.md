# Component library agent contract

## Scope

Use this package as the Storybook host for the workspace UI foundation, Shared Core
contracts and independent product design systems.

Project-specific copy, data, one-off tours, films and complete page experiences stay
in their owning project hub.

The public Storybook tree has four layers:

* `Workspace/` for cross-system Agent OS guidance, the usage-filterable Component
  explorer and repository UI inventory;
* `Foundations/` for live Fluent UI v9 control showcases by usage category, live
  Charts v9 and System Icons browsers, plus the composed upstream Fluent catalogs;
* `Shared Core/` for brand-neutral Core contracts (theme and provider, accessibility
  and responsive, state and data models, wording), Components (organized by the nine
  UI usage categories) and Patterns;
* `Design Systems/<brand>/` for each product, always in five sections: Design
  authority, Foundations (including the live Fluent-to-brand bridge), Components (in
  the same nine UI usage categories), Patterns and Prototypes. ClientSystem is the first; a
  future brand is a sibling, never a child of ClientSystem.

Source mirrors the tree. Shared Core lives in `src/foundations/`, `src/components/`
and `src/patterns/` and ships from `src/index.ts`. Each product lives in
`src/systems/<id>/` and ships from `src/systems/<id>/index.ts` as
`@design-agency/component-library/<id>`, which exports its design `profile`.
Dependencies point one way, Foundations ← Shared Core ← product: Shared Core never
imports `src/systems`, a product never imports a sibling, and packaged code never
imports a Storybook page. `npm run verify:boundaries` enforces all three.

Every registry item carries a `systemId`: `shared-core` or `fieldOps`. The verifier also
checks that a story title lives under that system's `storyPrefix`.

The `Design Systems / ClientSystem / Prototypes / Build catalog` is generated from every
repository-owned HTML surface in `01_Project-Hubs/01_ClientSystem/03_build`. Canonical entry
points drive ClientSystem promotion. Released copies, drafts, generated files, validation
artifacts, historical versions and film frames remain lineage evidence and are not
promoted as independent products.

## Agentic OS loop

1. Scope the consumer, target file and required states. Analysis or a prototype link
   does not authorize migration.
2. Retrieve the selected design authority with the resolver, then inspect existing
   project and Fluent implementations.
3. Execute the smallest reusable source change. Prefer Fluent primitives and semantic
   tokens. Do not copy a component when a direct Fluent import already satisfies the
   contract.
4. Verify the catalog registry, TypeScript, Storybook production build, browser
   component tests and relevant accessibility state.
5. Hand off the registry ID, maturity, evidence and consumers. Do not publish the
   static Storybook build without explicit approval.

## Required component evidence

Every registry item needs:

* one typed source file;
* one adjacent Storybook file;
* realistic default, boundary and unhappy states;
* a11y coverage for every user-visible state;
* an interaction story when the component changes state;
* a public export from `src/index.ts`, or `src/systems/<id>/index.ts` for a product;
* a registry entry with accurate maturity.
* a `systemId` and story title matching its system namespace.
* for data views, `"dataView": true` plus loading, error and empty stories named in
  the registry `states` map;
* status labels and tones from `statusVocabulary.ts`, never raw state keys;
* a passing layout gate at 320, 768, 1024 and 1440 px. Grid tracks use
  `minmax(0, 1fr)`, not a bare `1fr` or an implicit `auto` column, so long content
  cannot widen a card past its edge.

A deprecated component names its successor in `replacedBy`. A renamed one keeps its old
export names in `formerNames`, so `npm run find` still resolves them. A component scoped
by a design decision names it in `decision` ("D-7"); read that decision before using it
outside its scope.

Product recipes reach Shared Core two ways: Fluent controls through the profile's
`customStyleHooks`, and Shared Core's own controls through profile recipes
(`states.loading`, `controls.segments`). Add a recipe to the profile rather than a
product check inside a Shared Core component.

Visual references in `.storybook/visual-baselines/` are review evidence. Refresh them
with `npm run test-storybook:update-visual` only after inspecting the diff images in
`test-results/visual-diffs/` and confirming the change is intended; never refresh to
make a failing check pass. Promote maturity only with verified `adoptedBy` consumers.

Shared Core is brand-neutral:

* no brand colors, logos, proprietary copy, domain roles or project datasets
  (`verify:catalog` fails on any product system's registered `brandTerms`);
* no ClientSystem-only imports hidden behind a generic export;
* no behavior that depends on a project account, role or workflow;
* use semantic tokens so a future provider can supply another brand.

ClientSystem owns product semantics:

* `DESIGN.md` is the sole ClientSystem authority;
* Signal Hub, Relay Dispatch, CoA, cases and operational evidence stay in
  `Design Systems/ClientSystem/`;
* ClientSystem components may compose Shared Core and Foundations, but other systems may not
  import ClientSystem components.

Before writing a component, print the system's build pack and screen recipes with
`npm run agent:context -- --system <id> --target <app-dir>` and search the registry
with `npm run find -- <keywords>`, reusing any match.

Write copy by `wording-vocabulary.json` (Storybook: Shared Core › Foundations ›
Wording): sentence case, a verb and its object on every action, the canonical term
for each concept (Try again, Open, Ask AI, assistant, finding, Needs review) and no
hype, apologies or exclamation marks. Status words come from `statusVocabulary.ts`.
Propose a new or contested term as `"status": "proposed"` with an owner, trigger and
expiry; never enforce it before the owner decides.

Take every style value from tokens: `var(--color-*)` roles, `tokens.fontSize*`,
`tokens.spacing*`, `tokens.borderRadius*`, `tokens.fontFamilyMonospace`, and the
recipes in `src/foundations/style-recipes.ts`. No uppercase or tracked labels and no
text below 12 px. `verify:wording` and `verify:styles` fail otherwise. File, field and
status names wrap at their seams through `breakableText`, never mid-word. A finding's
review state takes its words and tone from `findingStatusWords`.
Card, panel and row edges use `var(--color-line-soft)` (Hairline); `var(--color-line)`
(Divider Grey) is for rules, table seams and data marks. Wrappers around Fluent
cartesian charts spread `chartAxisText`, which lifts their 10 px ticks to 12 px.

Colors come from the provider theme, never from `prefers-color-scheme` or a raw
value: both test projects run against the opposite operating-system setting and
fail on colors that follow it. Visual stories keep overlays open and toasts
persistent (`timeout: -1`) so the reference captures them.

Create a future system with `npm run new:system -- <id> "<Title>" --authority
<DESIGN.md>` (`--dry-run` first); never copy a sibling's folder. It registers the
story prefix, profile, color modes, `brandTerms` and package export. The preview
applies the profile from `src/systems/<id>/foundations/profile.ts` by story prefix;
story authors do not choose a brand with globals.

Run `npm run scan:ui` when repository UI files change. The generated inventory is
evidence, not runtime source. Never add project data, credentials or copied prototype
content to the inventory.

## 03_build extraction

Promote a component from 03_build only when the same interaction contract appears
across canonical ClientSystem entry points or has an explicit design-authority recipe.
Capture both React and HTML consumers in the registry. Keep customer-confidential
copy and data synthetic. Do not rewrite original HTML prototypes in place during
library extraction; create typed Fluent recipes in this package and preserve the
source as evidence.

## Design authority evidence

`01_Project-Hubs/01_ClientSystem/_assets/DESIGN.md` owns ClientSystem rules. The Storybook
`Design guidance` page and generated token records come from that file.
`design-audit.md` records version history, critique findings and agent evaluations.
The Storybook audit page reads generated scanner output from the sibling audit file.
It never changes rule precedence or writes back to either canonical file.

Run `npm run scan:ui` after either ClientSystem source changes. The scanner fails when the
audit headings or required evidence tables drift from the supported structure.

## HTML boundaries

Full HTML prototypes remain directly openable in their original location. The
`HtmlPrototypeFrame` component may reference a trusted local copy or embed sanitized
synthetic markup. Do not copy confidential project data into the shared static folder.

## Verification

Run:

```bash
npm run check
```

`check` runs `verify`, `test-storybook` (the `storybook` and `storybook-dark`
projects) and `audit:ui`
(`node 05_Library/tools/audit-ui-libraries.mjs --project 05_Library/component-library`
from the repository root). Hosted CI is disabled for this
repository, so this local gate is the merge evidence. Run `npm run verify:inventory`
and `npm run scan:ui` only when the task is to refresh the repository inventory.

The UI audit is authoritative for required Fluent packages and import discipline.
