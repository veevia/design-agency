---
name: security-scan
title: Scan agent skills offline for prompt-injection and exfiltration patterns
description: "Scan native or third-party agent skills offline before installation or graduation to catch remote pipe-to-shell execution, shell expansion obfuscation, credential exfiltration, and hidden bidirectional Unicode instructions. Use when vetting a third-party skill pack, adding a new plug-in profile, or auditing 03_Agents-and-Skills/Skills/."
status: stable
contract-exempt: "security-scanner tool-recipe skill — executes scripts/scan.py offline over candidate skill directories"
when_to_load:
  - Vetting a third-party or downloaded skill repository before adding it as a plug-in
  - Auditing new or modified skills in 03_Agents-and-Skills/Skills/
  - Checking whether a skill contains prompt-injection or exfiltration patterns
applies-to: skill security vetting, plug-in onboarding, offline static security scan
done_when:
  - scripts/scan.py exits 0 with 0 HIGH or CRITICAL findings (or any false positive in security documentation is explicitly reviewed and annotated)
  - No confidential skill content was sent to an external LLM during scanning
---

# Security Scan

**TL;DR:** Nothing graduates into `03_Agents-and-Skills/Skills/` unscanned — run `scripts/scan.py` offline to block remote download-to-shell pipes, shell-expansion obfuscation, credential exfiltration, and hidden Unicode bidi tricks before wiring a skill.

## When to use

- Before adding a third-party skill repository to `06_Engine/plugins/`.
- Before graduating a proposed skill into `03_Agents-and-Skills/Skills/`.

## Steps

1. **Run the offline scanner**:
   ```sh
   python3 03_Agents-and-Skills/Skills/security-scan/scripts/scan.py 03_Agents-and-Skills/Skills/<slug>
   ```
2. **Triage findings**:
   - **Real vulnerability / unsafe recipe** (piping remote downloads directly into a shell, unpinned remote binary execution, env exfiltration) → reject or rewrite before mounting.
   - **Defensive documentation example** (e.g., an OWASP reference showing what NOT to run) → verify manually; only annotate `# security-scan: allow — <reason>` with human review.
3. **Pin approved upstream commits** in `06_Engine/workbench/public-pins.json` or `.gitmodules` so audited code cannot drift silently.

## Watch-outs

- **Scanning only `SKILL.md`** while ignoring `scripts/` or `.claude-plugin/` hooks — always pass the whole skill folder.

## See also

- Scanner: [`scripts/scan.py`](scripts/scan.py)
- `skill-portability-lint` · Plug-ins: [`00_README/PLUGINS.md`](../../../00_README/PLUGINS.md)
