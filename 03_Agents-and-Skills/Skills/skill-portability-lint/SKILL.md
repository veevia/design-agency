---
name: skill-portability-lint
title: Audit SKILL.md trigger portability across Copilot, Claude Code, and Codex
description: "Audit one or more SKILL.md files offline to verify they auto-trigger across GitHub Copilot, Claude Code, and Codex from front-matter description alone rather than relying on custom fields. Use when authoring or graduating a skill, when a skill fails to fire in one editor host, or before sharing skills across teams."
status: stable
contract-exempt: "tooling-runner skill — wraps scripts/portability_lint.py static analyzer rather than linting project hub markdown"
when_to_load:
  - Authoring or graduating a native or plug-in skill
  - Diagnosing why a skill triggers in one agent host but not Copilot, Claude Code, or Codex
  - Auditing the skill library before a release
applies-to: skill authoring, cross-runtime discovery, pre-release audits
done_when:
  - scripts/portability_lint.py --fail-on-portability exits 0 across all audited skills
  - Every skill carries a <=1024-char description with an explicit Use when / Load when / Trigger when clause
---

# Skill Portability Lint

**TL;DR:** Copilot, Claude Code, and Codex route skills from `description:` alone — run `portability_lint.py` offline to catch skills whose triggers are buried in `when_to_load:` or prose.

## When to use

- Before committing a new or edited `SKILL.md`.
- Auditing third-party plug-in skills with `agency.py plugin report <name>`.

## Steps

1. **Run the offline audit**:
   ```sh
   python3 03_Agents-and-Skills/Skills/skill-portability-lint/scripts/portability_lint.py --fail-on-portability
   ```
2. **Fix any `MISS` row**: copy the concrete trigger condition from `when_to_load:` into a `"Use when …"` sentence inside `description:` while keeping `description:` ≤ 1,024 characters.
3. **Sync discovery**: run `python3 06_Engine/scripts/agency.py sync` so `.github/skills/`, `.claude/skills/`, and `.agents/skills/` stay in lockstep.

## Watch-outs

- **Vague descriptions** ("Helps with maps") fail routing even if they pass length limits.

## See also

- Script: [`scripts/portability_lint.py`](scripts/portability_lint.py)
- Spec gate: [`06_Engine/harness/spec-compliance.py`](../../../06_Engine/harness/spec-compliance.py)
