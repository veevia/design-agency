#!/usr/bin/env python3
"""Manifest-driven UI verification gate for white-label product interfaces and spatial views."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

REQUIRED_LAWS = (
    "laptop_viewport_bounds",
    "unhappy_path_states",
    "keyboard_and_escape_unwind",
    "reduced_motion",
)


def check_manifest(manifest_path: Path) -> tuple[bool, dict[str, object]]:
    if manifest_path.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp"}:
        raise ValueError("pass a JSON evidence manifest, never a bare screenshot")
    data = json.loads(manifest_path.read_text(encoding="utf-8"))
    if data.get("schema") != "agency-ui-laws-manifest/v1":
        raise ValueError("manifest schema must be 'agency-ui-laws-manifest/v1'")
    scope = data.get("scope") or {}
    if scope.get("product_ui") is False:
        return True, {"status": "out_of_scope", "failed": []}

    checks = data.get("checks") or {}
    failed: list[str] = []

    vp = checks.get("laptop_viewport_bounds") or {}
    if vp.get("horizontal_overflow_px", 1) != 0 or not vp.get("tested_1366x768") or not vp.get("tested_1440x900"):
        failed.append("laptop_viewport_bounds: requires 1366x768 + 1440x900 verification with 0 horizontal overflow")

    states = set((checks.get("unhappy_path_states") or {}).get("verified") or ())
    missing_states = {"empty", "loading", "error", "no_results"} - states
    if missing_states and not scope.get("static_fixture_only"):
        failed.append(f"unhappy_path_states: missing {sorted(missing_states)}")

    if scope.get("has_overlays") and not (checks.get("keyboard_and_escape_unwind") or {}).get("passed"):
        failed.append("keyboard_and_escape_unwind: overlays/drawers must unwind cleanly with Escape")

    if scope.get("has_motion") and not (checks.get("reduced_motion") or {}).get("passed"):
        failed.append("reduced_motion: prefers-reduced-motion: reduce must be verified")

    if scope.get("requires_neutral_normal_status"):
        ns = checks.get("normal_status_exception_hue") or {}
        if ns.get("colored_normal_elements", 1) != 0:
            failed.append("normal_status_exception_hue: reserve semantic alert hues for exceptions only")

    if scope.get("uses_webgl") and not (checks.get("webgl_fallback") or {}).get("passed"):
        failed.append("webgl_fallback: WebGL views must provide a verified accessible fallback when WebGL is disabled")

    return len(failed) == 0, {"status": "pass" if not failed else "fail", "failed": failed}


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("manifest", type=Path, help="JSON UI evidence manifest")
    args = ap.parse_args(argv)
    try:
        ok, report = check_manifest(args.manifest)
    except (OSError, ValueError, json.JSONDecodeError) as exc:
        print(json.dumps({"status": "invalid", "error": str(exc)}), file=sys.stderr)
        return 2
    print(json.dumps(report, indent=2))
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
