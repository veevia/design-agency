#!/usr/bin/env python3
"""Static compliance auditor for @antv/g6 v5 interactive graph components."""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

sys.dont_write_bytecode = True

CODE_EXTS = {".js", ".jsx", ".ts", ".tsx", ".mjs"}
SKIP_DIRS = {"node_modules", ".next", "dist", "build", ".git", "coverage"}

G6_IMPORT_RE = re.compile(r"""(?:from\s+['"]@antv/g6(?:['"/])|require\(\s*['"]@antv/g6['"]\s*\))""")
CHART_TOKEN_RE = re.compile(r"""--color-chart-\d+""")
CSS_VAR_IN_STYLE_RE = re.compile(r"""(?:stroke|fill)\s*:\s*['"]var\(--""")


def iter_code_files(target: Path) -> list[Path]:
    if target.is_file():
        return [target] if target.suffix.lower() in CODE_EXTS else []
    return [
        p for p in sorted(target.rglob("*"))
        if not any(part in SKIP_DIRS for part in p.parts) and p.is_file() and p.suffix.lower() in CODE_EXTS
    ]


def audit_file(path: Path) -> dict[str, object] | None:
    text = path.read_text(encoding="utf-8", errors="ignore")
    if not G6_IMPORT_RE.search(text):
        return None
    errors: list[str] = []
    warnings: list[str] = []
    if CHART_TOKEN_RE.search(text):
        errors.append("uses --color-chart-* tokens in a G6 graph; use DESIGN.md diagram/entity tokens instead")
    if CSS_VAR_IN_STYLE_RE.search(text):
        errors.append("passes raw 'var(--...)' to G6 canvas stroke/fill; resolve via getComputedStyle(container) first")
    if "new Graph(" in text:
        if ".destroy(" not in text:
            errors.append("instantiates new Graph(...) without calling graph.destroy() in cleanup")
        is_react = "useEffect" in text or path.suffix.lower() in {".jsx", ".tsx"}
        if is_react and ("requestAnimationFrame" not in text or "disposed" not in text):
            warnings.append("defer new Graph(...) one requestAnimationFrame with a disposed flag for React StrictMode")
        neutralizes_tabindex = bool(
            re.search(r"""removeAttribute\(\s*['"]tabindex['"]\s*\)""", text)
            or re.search(r"""setAttribute\(\s*['"]tabindex['"]\s*,\s*['"]-1['"]\s*\)""", text)
            or re.search(r"""\.tabIndex\s*=\s*-1\b""", text)
        )
        if not neutralizes_tabindex:
            warnings.append("neutralize canvas tabindex after graph.render() to prevent keyboard focus traps")
    return {"file": path.as_posix(), "errors": errors, "warnings": warnings, "ok": not errors}


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("target", type=Path)
    ap.add_argument("--strict", action="store_true")
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args(argv)
    if not args.target.exists():
        print(f"error: target not found: {args.target}", file=sys.stderr)
        return 2
    records = [r for c in iter_code_files(args.target) if (r := audit_file(c)) is not None]
    err_count = sum(len(r["errors"]) for r in records)
    warn_count = sum(len(r["warnings"]) for r in records)
    failed = err_count > 0 or (args.strict and warn_count > 0)
    report = {
        "schema": "g6-usage-audit/v1",
        "g6_files_scanned": len(records),
        "error_count": err_count,
        "warning_count": warn_count,
        "status": "fail" if failed else ("warn" if warn_count else "pass"),
        "files": records,
    }
    if args.json:
        print(json.dumps(report, indent=2))
    else:
        print(f"G6 audit: {report['status'].upper()} ({len(records)} file(s), {err_count} error(s), {warn_count} warning(s))")
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
