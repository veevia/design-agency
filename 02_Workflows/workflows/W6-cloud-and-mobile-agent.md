---
title: "W6 — Cloud & Mobile Agent Control"
type: workflow
workflow-id: W6
status: stable
owner: OS steward
last-updated: 2026-11-30
loop-phase: all
inputs:
  - A scoped repository task expressed as an issue, pull request comment, or `/fde-handoff` packet
outputs:
  - A bounded cloud/remote agent branch and pull request with verification evidence, awaiting human merge
tags: [type/workflow, purpose/remote-control, status/stable]
---

# W6 — Cloud & Mobile Agent Control

**TL;DR:** Dispatch bounded, file-scoped tasks from GitHub Mobile or cloud agent sessions using `/fde-handoff`, verify via `.github/workflows/agency-ci.yml`, and keep human merge and approval gates explicit.

## What cloud and mobile sessions can and cannot reach

A cloud or mobile-triggered agent operates on a clean GitHub checkout of `<org>/<repo>`, not your laptop:

- **Available:** committed repository files, `AGENTS.md`, generated discovery links, `.github/workflows/copilot-setup-steps.yml`, and CI checks.
- **Unavailable (by design):** uncommitted local drafts, `.agency/denylist.txt`, local `.env` secrets, `* _TENANT.md` git-ignored files, and open localhost browser tabs.

Remote invocation **never** expands permissions: pushing to protected branches, approving PDG/VPG human gates, or publishing externally still requires a named human owner.

## Steps

1. **Frame the packet** using [`/fde-handoff`](../prompts/fde-handoff.prompt.md): state one concrete outcome, exact hub/file scope, `Do not touch` paths (`00_context_intake/`, unrelated hubs), and the verification command (`python3 00_Agentic-OS/agentic-os-review.py`).
2. **Launch from GitHub Mobile or web**: create a scoped issue or start an agent session against the target branch and paste the packet.
3. **Verify in CI**: require `python3 00_Agentic-OS/agentic-os-review.py` to report `VERDICT: PASS` on the pull request before review.
4. **Steer via PR comments**: reply with concrete file/rubric adjustments (`finding-proof`); merge only after human review.

## Good cloud/mobile tasks vs. local-only tasks

| Good fit for W6 | Keep on a local workstation |
|---|---|
| Synthesis, POV/brief/PRD refinements on committed `_wiki/` pages | Ingesting confidential `*_TENANT.md` or raw customer recordings |
| Skill/agent/SOP authoring and harness test improvements | Interactive multi-window Blender or live authenticated tenant sessions |
| Scoped UI/component-library slices backed by synthetic fixtures | Final `publish-check` against your local `.agency/denylist.txt` |

## Related

- Prompt: [`/fde-handoff`](../prompts/fde-handoff.prompt.md) · Operating rules: [`AGENTS.md`](../../AGENTS.md)
