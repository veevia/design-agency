#!/usr/bin/env python3
"""Deterministic verifier for white-label FDE MapLibre + PMTiles applications and mounts."""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

sys.dont_write_bytecode = True

SCRIPT_DIR = Path(__file__).resolve().parent
REPO_ROOT = SCRIPT_DIR.parents[3]
MAPLIBRE_SKILLS_DIR = REPO_ROOT / "03_Agents-and-Skills" / "Skills" / "maplibre-skills"
MAPCN_DIR = REPO_ROOT / "03_Agents-and-Skills" / "Skills" / "mapcn-kit"
STARTER_DIR = REPO_ROOT / "05_Library" / "_starters" / "fde-map-vite"
RESOLVER = (
    REPO_ROOT
    / "03_Agents-and-Skills"
    / "Skills"
    / "design-system-as-infrastructure"
    / "scripts"
    / "resolve_design_authority.py"
)

FORBIDDEN_MAP_DEPS = {
    "mapbox-gl": "Use maplibre-gl instead of proprietary Mapbox GL JS.",
    "react-map-gl": "Use portable MapEngine + owned UI primitives instead of heavy wrappers.",
    "leaflet": "Use maplibre-gl for vector/PMTiles rendering.",
    "lucide-react": "Use @fluentui/react-icons per agency UI library policy.",
}

ANY_TYPE_RE = re.compile(r"(?::\s*any\b|<any>|\bas\s+any\b)")
REACT_IMPORT_RE = re.compile(r"""(?:from\s+['"]react(?:-dom)?['"]|import\s*\(\s*['"]react)""")
UNPKG_WORKER_RE = re.compile(r"https?://unpkg\.com/[^\s'\"]*maplibre-gl")


def strip_comments(source: str) -> str:
    no_block = re.sub(r"/\*.*?\*/", "", source, flags=re.S)
    return re.sub(r"//[^\n]*", "", no_block)


def run_doctor() -> dict[str, object]:
    checks: list[dict[str, object]] = []
    errors: list[str] = []

    def record(name: str, ok: bool, detail: str) -> None:
        checks.append({"check": name, "ok": ok, "detail": detail})
        if not ok:
            errors.append(f"{name}: {detail}")

    ml_ok = (MAPLIBRE_SKILLS_DIR / "skills" / "maplibre-cartography" / "SKILL.md").is_file()
    record("maplibre_skills_plugin", ml_ok, f"checked {MAPLIBRE_SKILLS_DIR.relative_to(REPO_ROOT)}")

    mapcn_ok = (MAPCN_DIR / "skills" / "mapcn" / "SKILL.md").is_file()
    record("mapcn_plugin", mapcn_ok, f"checked {MAPCN_DIR.relative_to(REPO_ROOT)}")

    starter_ok = (STARTER_DIR / "src" / "lib" / "map-engine" / "MapEngine.ts").is_file()
    record("fde_map_vite_starter", starter_ok, f"checked {STARTER_DIR.relative_to(REPO_ROOT)}")

    res = subprocess.run(
        [sys.executable, "-B", str(RESOLVER), str(STARTER_DIR.relative_to(REPO_ROOT))],
        cwd=str(REPO_ROOT),
        capture_output=True,
        text=True,
        check=False,
    )
    record("design_authority_resolver", res.returncode == 0, res.stdout.splitlines()[0] if res.stdout else res.stderr.strip())
    return {"schema": "fde-map-doctor/v1", "ok": not errors, "checks": checks, "errors": errors}


def check_app(app_dir: Path) -> dict[str, object]:
    errors: list[str] = []
    pkg_path = app_dir / "package.json"
    if not pkg_path.is_file():
        return {"schema": "fde-map-check/v1", "ok": False, "errors": [f"missing {pkg_path}"]}
    pkg = json.loads(pkg_path.read_text(encoding="utf-8"))
    deps = {**(pkg.get("dependencies") or {}), **(pkg.get("devDependencies") or {})}
    for bad, reason in FORBIDDEN_MAP_DEPS.items():
        if bad in deps:
            errors.append(f"forbidden dependency {bad!r}: {reason}")
    if "maplibre-gl" not in deps:
        errors.append("missing maplibre-gl dependency")

    engine_dir = app_dir / "src" / "lib" / "map-engine"
    if not engine_dir.is_dir():
        errors.append("missing two-layer src/lib/map-engine/ directory")
    else:
        for ts in sorted(engine_dir.rglob("*.ts")):
            cleaned = strip_comments(ts.read_text(encoding="utf-8"))
            if REACT_IMPORT_RE.search(cleaned):
                errors.append(f"{ts.relative_to(app_dir)} imports React inside framework-agnostic map-engine/")
            if ANY_TYPE_RE.search(cleaned):
                errors.append(f"{ts.relative_to(app_dir)} contains forbidden `any` type")
            if UNPKG_WORKER_RE.search(cleaned):
                errors.append(f"{ts.relative_to(app_dir)} loads remote unpkg worker instead of bundled worker")

    return {"schema": "fde-map-check/v1", "app": str(app_dir), "ok": not errors, "errors": errors}


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("doctor")
    p_chk = sub.add_parser("check")
    p_chk.add_argument("app_dir", type=Path)
    args = ap.parse_args(argv)

    report = run_doctor() if args.cmd == "doctor" else check_app(args.app_dir)
    print(json.dumps(report, indent=2))
    return 0 if report["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
