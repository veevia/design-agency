#!/usr/bin/env python3
"""Bind a verification verdict to an artifact's SHA-256 digest as a machine-readable outcome receipt.

Usage:
  python3 06_Engine/scripts/outcome_receipt.py --artifact <path> --family <kind> \
    --check-cmd "name::command::exit=0;contains=PASS" --require name --out <receipt.json>
"""

from __future__ import annotations

import argparse
import hashlib
import json
import shlex
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

SCHEMA_VERSION = "agency-outcome-receipt/v1"


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def run_check_spec(spec: str) -> dict[str, object]:
    parts = spec.split("::")
    if len(parts) < 2:
        raise ValueError(f"invalid --check-cmd {spec!r}; expected 'name::command[::rules]'")
    name, command = parts[0].strip(), parts[1].strip()
    rules = parts[2].strip() if len(parts) > 2 else "exit=0"
    expected_exit = 0
    contains: list[str] = []
    for clause in filter(None, rules.split(";")):
        if clause.startswith("exit="):
            expected_exit = int(clause.split("=", 1)[1])
        elif clause.startswith("contains="):
            contains.append(clause.split("=", 1)[1])
    proc = subprocess.run(shlex.split(command), capture_output=True, text=True)
    combined = (proc.stdout + proc.stderr).strip()
    passed = proc.returncode == expected_exit and all(token in combined for token in contains)
    return {
        "name": name,
        "kind": "command",
        "command": command,
        "passed": passed,
        "exit_code": proc.returncode,
        "excerpt": "\n".join(combined.splitlines()[-5:]),
    }


def build_receipt(
    artifact: Path,
    family: str,
    location: str | None,
    check_specs: list[str],
    required: list[str],
) -> dict[str, object]:
    if not artifact.is_file():
        raise FileNotFoundError(f"artifact not found: {artifact}")
    checks = [run_check_spec(spec) for spec in check_specs]
    by_name = {str(c["name"]): bool(c["passed"]) for c in checks}
    missing_req = [req for req in required if req not in by_name]
    any_failed = any(not c["passed"] for c in checks)
    if any_failed:
        verdict, reason = "failed", "one or more executed checks failed"
    elif missing_req or not checks:
        verdict, reason = "not_verifiable", f"missing required or executable checks: {missing_req or ['none']}"
    else:
        verdict, reason = "verified", "all required command checks passed against the artifact"

    coverage = "outcome" if (verdict == "verified" and checks) else "integrity"
    return {
        "schema_version": SCHEMA_VERSION,
        "verdict": verdict,
        "coverage": coverage,
        "reason": reason,
        "artifact": {
            "path": str(artifact),
            "bytes": artifact.stat().st_size,
            "sha256": sha256_file(artifact),
        },
        "family": family,
        "location": location or str(artifact),
        "checks": checks,
        "checker": "06_Engine/scripts/outcome_receipt.py",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "human_approval": "pending",
    }


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--artifact", type=Path, required=True)
    ap.add_argument("--family", required=True)
    ap.add_argument("--location", default=None)
    ap.add_argument("--check-cmd", action="append", default=[])
    ap.add_argument("--require", action="append", default=[])
    ap.add_argument("--out", type=Path, default=None)
    args = ap.parse_args(argv)

    try:
        receipt = build_receipt(args.artifact, args.family, args.location, args.check_cmd, args.require)
    except (OSError, ValueError) as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 2
    rendered = json.dumps(receipt, indent=2) + "\n"
    if args.out:
        args.out.parent.mkdir(parents=True, exist_ok=True)
        args.out.write_text(rendered, encoding="utf-8")
    else:
        print(rendered, end="")
    return 0 if receipt["verdict"] == "verified" else 1


if __name__ == "__main__":
    raise SystemExit(main())
