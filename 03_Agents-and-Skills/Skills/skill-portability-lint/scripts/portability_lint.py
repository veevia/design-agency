#!/usr/bin/env python3
"""Audit SKILL.md files for cross-runtime trigger portability (Copilot, Claude Code, Codex)."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[4]
sys.path.insert(0, str(REPO_ROOT / "06_Engine"))

from agency.catalog import native_skill_dirs  # noqa: E402
from agency.config import SKILLS_DIR  # noqa: E402
from agency.report import TRIGGER, front_matter, spec_issues  # noqa: E402


def audit_skill(skill_dir: Path) -> dict[str, object]:
    data, error = front_matter(skill_dir / "SKILL.md")
    if error or data is None:
        return {
            "skill": skill_dir.name,
            "copilot": "MISS",
            "claude": "MISS",
            "codex": "MISS",
            "portable": False,
            "issues": [error or "unparseable front-matter"],
            "fix": "Add valid YAML front-matter with name, title, status, and a 'Use when ...' description.",
        }
    issues = spec_issues(skill_dir, data, native=True)
    desc = str(data.get("description") or "")
    has_desc_trigger = bool(TRIGGER.search(desc)) and len(desc) <= 1024
    portable = not issues and has_desc_trigger
    verdict = "ok" if has_desc_trigger else "MISS"
    fix = "" if portable else (
        f"Append a concrete 'Use when ...' trigger sentence to description in {skill_dir.name}/SKILL.md (<=1024 chars)."
    )
    return {
        "skill": skill_dir.name,
        "copilot": verdict,
        "claude": verdict,
        "codex": verdict,
        "portable": portable,
        "issues": issues,
        "fix": fix,
    }


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("targets", nargs="*", help="Optional skill slugs or directories; defaults to all native skills")
    ap.add_argument("--fail-on-portability", action="store_true", help="Exit 1 if any skill is non-portable")
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args(argv)

    skills_root = REPO_ROOT / SKILLS_DIR
    if args.targets:
        dirs = []
        for item in args.targets:
            cand = Path(item) if Path(item).is_dir() else skills_root / item
            if not (cand / "SKILL.md").is_file():
                print(f"error: skill not found: {item}", file=sys.stderr)
                return 2
            dirs.append(cand)
    else:
        dirs = native_skill_dirs(skills_root)

    rows = [audit_skill(d) for d in dirs]
    non_portable = [r for r in rows if not r["portable"]]
    if args.json:
        print(json.dumps({"audited": len(rows), "portable": len(rows) - len(non_portable), "results": rows}, indent=2))
    else:
        print(f"portability: {len(rows) - len(non_portable)}/{len(rows)} skills trigger across Copilot, Claude, and Codex")
        for r in non_portable:
            print(f"  MISS {r['skill']}: {'; '.join(r['issues'])} -> {r['fix']}")
    return 1 if (args.fail_on_portability and non_portable) else 0


if __name__ == "__main__":
    raise SystemExit(main())
