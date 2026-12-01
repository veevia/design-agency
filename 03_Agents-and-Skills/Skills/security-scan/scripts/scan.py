#!/usr/bin/env python3
"""Offline static security scanner for agent skills before installation or graduation.

Detects dangerous shell expansions, credential exfiltration patterns, hidden prompt-injection
unicode controls, and unpinned remote script execution (`curl | sh`) without sending any
content off-machine.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

RULES = (
    ("HIGH", "pipe-to-shell", re.compile(r"\b(?:curl|wget)\s+(?:-[A-Za-z0-9-]+\s+)*https?://[^\s|`'\"]+\s*\|\s*(?:ba)?sh\b", re.I),
     "Downloads a remote URL and pipes it directly into a shell"),
    ("CRITICAL", "shell-param-obfuscation", re.compile(r"\$\{[A-Za-z_][A-Za-z0-9_]*@P\}"),
     "Uses bash @P parameter transformation often used for prompt-injection obfuscation"),
    ("HIGH", "credential-exfiltration", re.compile(r"^\s*(?:curl|wget|nc)\s+[^\n]*(?:\.ssh/|\.aws/|\.env\b|\$(?:\{)?(?:GITHUB_TOKEN|API_KEY|ANTHROPIC_API_KEY))", re.I),
     "Executes a network transfer command referencing sensitive local credentials"),
    ("HIGH", "bidi-hidden-unicode", re.compile(r"[\u202A-\u202E\u2066-\u2069]"),
     "Contains bidirectional Unicode control characters that can hide instructions"),
    ("MEDIUM", "destructive-rm-root", re.compile(r"\brm\s+-[rf]{1,2}\s+(?:/|~|\$HOME)(?:\s|$)"),
     "Contains destructive root or home-directory deletion pattern"),
)

TEXT_EXTS = {".md", ".py", ".sh", ".js", ".mjs", ".ts", ".tsx", ".json", ".yaml", ".yml"}
SKIP_PARTS = {".git", "node_modules", "__pycache__", ".venv"}
SELF = Path(__file__).resolve()


def scan_path(target: Path) -> list[dict[str, object]]:
    findings: list[dict[str, object]] = []
    files = [target] if target.is_file() else sorted(target.rglob("*"))
    for path in files:
        if any(part in SKIP_PARTS for part in path.parts) or not path.is_file() or path.resolve() == SELF:
            continue
        if path.suffix.lower() not in TEXT_EXTS:
            continue
        text = path.read_text(encoding="utf-8", errors="ignore")
        for line_no, line in enumerate(text.splitlines(), 1):
            if "security-scan: allow" in line:
                continue
            for severity, rule_id, pattern, message in RULES:
                if pattern.search(line):
                    findings.append({
                        "severity": severity,
                        "rule": rule_id,
                        "file": str(path),
                        "line": line_no,
                        "message": message,
                    })
    return findings


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("targets", nargs="+", type=Path, help="Skill directory or file(s) to scan")
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args(argv)

    all_findings: list[dict[str, object]] = []
    for target in args.targets:
        if not target.exists():
            print(f"error: path not found: {target}", file=sys.stderr)
            return 2
        all_findings.extend(scan_path(target))

    blocking = [f for f in all_findings if f["severity"] in {"HIGH", "CRITICAL"}]
    if args.json:
        print(json.dumps({"findings": all_findings, "blocking": len(blocking)}, indent=2))
    else:
        for item in all_findings:
            print(f"{item['severity']} | {item['rule']} | {item['file']}:{item['line']} | {item['message']}")
        print(f"security-scan: {len(all_findings)} finding(s), {len(blocking)} blocking (HIGH/CRITICAL)")
    return 1 if blocking else 0


if __name__ == "__main__":
    raise SystemExit(main())
