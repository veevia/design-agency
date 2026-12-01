---
title: Master and Present workspace design sources
description: Current fallback, broad master source, specialized Present guide and release verification
ms.date: 2026-11-19
ms.topic: reference
---

# Master and Present workspace design sources

> **TL;DR:** Use [`master-present-DESIGN.md`](master-present-DESIGN.md) as the current
> workspace visual fallback. Keep the two source profiles for distinct jobs:
> [`master-DESIGN.md`](design_md/master-DESIGN.md) for broad cross-surface and AI behavior,
> and [`Present_design.md`](design_md/Present_design.md) for editorial narratives, diagrams
> and motion. Historical experiments stay outside this workspace copy.

## Files

| File | Purpose |
| --- | --- |
| [`master-present-DESIGN.md`](master-present-DESIGN.md) | Canonical release 1.2.0 for product screens, decks, diagrams, motion and accessibility |
| [`design_md/master-DESIGN.md`](design_md/master-DESIGN.md) | Broad combined source for evidence-led product UI, editorial pages, 16:9 presentations and AI behavior; use for projects that need all three composition modes |
| [`design_md/Present_design.md`](design_md/Present_design.md) | Specialized reproduction guide for monochrome scrolling narratives, relationship diagrams, motion formulas, fixed-frame slides, video and GIF |

## How agents use it

Run the resolver from the repository root before any visual work:

```bash
python3 03_Agents-and-Skills/Skills/design-system-as-infrastructure/scripts/resolve_design_authority.py <target>
```

It applies the precedence in
[`DESIGN-SYSTEM-AI-INSTRUCTIONS.md`](../DESIGN-SYSTEM-AI-INSTRUCTIONS.md#resolve-the-visual-authority-first):
Client System always uses its Client Brand parent, a project or hub `DESIGN.md` wins next, and only then does
this folder apply. Select a profile with that file's
[fallback-profile table](../DESIGN-SYSTEM-AI-INSTRUCTIONS.md#fallback-profiles) and build static
diagrams through [Diagram design and code](../DESIGN-SYSTEM-AI-INSTRUCTIONS.md#diagram-design-and-code).
Each profile maps Diagram Design's roles at the line the resolver prints as `diagram-roles`. Do
not borrow another project's `DESIGN.md` as a generic workspace default.

## Provenance

* Upstream: [`veevia/taste-engine`](https://github.com/veevia/taste-engine)
* Source commit: `7af45e0f1155dd85ecd48c77b2b80c44d09f2756`
* Release: Master Present 1.2.0
* Upstream release SHA-256:
  `892ccb31d624c7c93cd5f455592d1db10e1733f32ad5d5113aaa614896812985`
* Workspace-adapted release SHA-256:
  `ac74f6e065bb856a646948abba3c6bd76d2459e5e627dfc473cc325d6162dcaf`
* Upstream broad master source SHA-256:
  `a593f6aa7675b24f83e4b0dc4a92c9e4a8e97de83195b78d36f505d416b641f3`
* Workspace-adapted broad master SHA-256:
  `ac7e0bd5bc04d9f563d7506cd141cafa7530b38310dc7fb357f9d743270ebbf3`
* Upstream Present source SHA-256:
  `4042cc282572d36cf29020bdffaf18d8b309fe8817f54012cbaaa6a322a88ce3`
* Workspace-adapted Present SHA-256:
  `9ad478b1c9b69d2292f1cca3f2121fd1f445c7e1bb98b93c2bf075f715b53252`
* The retained report uses `@google/design.md@0.4.0` and records zero errors and zero warnings for
  the upstream release token spine. Workspace adaptations add only execution prose, profile
  mappings and workspace-relative lab links; the token spine is unchanged. Re-lint the adapted
  file before promoting another release.
* The Present guide's supplied source, `chanel-agentic-intelligence-v4-scrolling.html`, is a private
  capture that was never part of the upstream export. Its references are provenance only.

## Maintenance

Keep this folder small. Replace the canonical file and current report together only when a new
workspace fallback release is approved. Update the release, upstream commit and upstream hashes
above in the same change. Workspace-local prose adaptations are recorded separately and must keep
the token spine unchanged. Re-run the `DESIGN.md` linter and, for diagram changes, the Diagram
Design checks in [Diagram design and code](../DESIGN-SYSTEM-AI-INSTRUCTIONS.md#diagram-design-and-code)
before updating any starter tokens.

Intermediate versions, assembly fragments, experiment scripts, and research drafts stay outside this repository; validate changes with `node 05_Library/tools/verify-design-tokens.mjs --check`.
