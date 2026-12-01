---
title: White-label FDE workbench
description: What a forward-deployed design and engineering team can install, verify and rebrand without importing another organization's work.
---

# White-label FDE workbench

**TL;DR:** Run this repository directly as a pre-wired white-label FDE design and development agency — with 228 skills, 19 agents, 13 pinned public plug-ins, shared UI/map libraries, and synthetic AI-output references — and zero real customer data.

## Operating modes

| Active FDE workspace (`mode: workspace`) | Blank template export (`mode: template`) | Private client engagement |
|---|---|---|
| Live right here: 178 native skills + 50 plug-in skills, 19 agents, 34 prompts, `@design-agency/component-library`, `fde-map-vite`, `next-tailwind`, local `.venv` + Chromium, and [`synthetic-field-ops`](../01_Project-Hubs/synthetic-field-ops/README.md) | Empty hub skeleton (`_template-project` only) with no mounted plug-ins, used only when publishing a bare OS skeleton | A separate private clone with customer `*_TENANT.md` files, client `DESIGN.md` tokens, and human release sign-offs |
| Verify with `python3 00_Agentic-OS/agentic-os-review.py` and `agency.py publish-check --allow-workspace` | Verify with `agency.py publish-check` | Never export real customer hubs, recordings, or "anonymized" cases back into the shared white-label agency |

## Reusable patterns and their boundaries

| Capability evaluated | What the agency provides | What stays out |
|---|---|---|
| Agent roles and multi-runtime discovery | One [catalog](../03_Agents-and-Skills/INDEX.md); Copilot and Claude agent adapters; portable skills for Codex | Personal personas, machine-specific rosters, scheduled workers and account configuration |
| Intake, synthesis and remote work requests | Local intake and wiki skills; a [handoff packet](../02_Workflows/prompts/fde-handoff.prompt.md) that names the author, checker, expected result and decision owner | Mail harvesting, live connectors, private notes and automatic remote dispatch |
| Pinned capabilities and qualification | [Public commit pins and path allowlists](../06_Engine/workbench/public-pins.json); staged checks for installation, discovery, execution and human acceptance | Whole-workspace copies, proprietary document skills and claims that installation proves an outcome |
| Interface, map, graph and 3D development | [Locked libraries](../05_Library/fde-resources/package.json) for tokens, components, icons, G6, MapLibre, PMTiles and Three.js; a [local map starter](../05_Library/_starters/local-map/README.md) and optional critique, cartography and diagram skills | A mandatory vendor brand, production layers, actual locations, customer imagery and inherited API keys |
| Prototype, media and review workflows | Public prototype and video engines, offline checks and human gates; local browser and document tools | Private production runs, hosted generation, private FDE reviewer agents and approvals on someone's behalf |
| Learning and proof | A [synthetic design brief](../05_Library/_examples/sample-tray/brief.md), [engineering handoff](../05_Library/_examples/sample-tray/handoff.md) and [outcome receipt](../05_Library/_examples/sample-tray/outcome.md) for one runnable fixture | Fabricated research, invented stakeholder quotes, personal work journals and real project documents |

The public profile installs maintained packages, not every repository used to develop those packages.
For example, the workbench uses the published component and icon distributions rather than their galleries,
and installs only the named, licensed directories from multi-skill repositories. Product-specific studios,
music workflows and authenticated workplace, vault or media integrations are not baseline dependencies.
Optional Remotion production rendering has a separate [license decision](../03_Agents-and-Skills/Skills/remotion/references/licensing.md);
the offline film-engine check does not grant that entitlement.

## Rebrand without importing a project

1. In your own checkout set `name` in [agency.yaml](../agency.yaml). Keep the operating contracts and discovery paths stable.
2. Register your approved tokens, components and icon licenses in the [library](../05_Library/README.md).
   Change the starter metadata, icon and theme together. Installed design libraries are choices, not defaults.
3. Keep synthetic examples labeled. Use the [sample fixture](../05_Library/_starters/next-tailwind/src/app/sample-items.json)
   to check the interface without external services. Start a new private hub for actual research.
4. Verify the capability you intend to use: a linked skill is **discoverable**; a passing check is **tested**
   only for that check's scope; a release is **authorized** only by its decision owner.

## Qualification and limits

The public FDE toolkit and the full private edition are alternatives, not additive. A public install does
not include private reviewer agents or certify engine nodes that call skills found only in the full edition.
`agency.py plugin status prototype-design` and `agency.py plugin status video-production` enumerate the missing
bindings. Do not copy missing skills from another workspace, silently substitute a service or change the
checks to pass. Use the public workflow where it qualifies or have the owner authorize the missing integration.

For a reproducible UI check, use the [starter and component-library verification commands](../SETUP.md#verify-the-synthetic-starters-and-component-library).
For a release, pass `--allow-workspace` when publishing the pre-wired white-label agency or return to `mode: template` when publishing a bare skeleton.
Recreate it with the installer, not a recursive clone of a populated workbench: Git pins revisions,
but a new submodule checkout does not inherit the local sparse path selections.
