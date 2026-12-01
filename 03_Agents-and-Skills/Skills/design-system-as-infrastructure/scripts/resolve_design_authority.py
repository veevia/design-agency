#!/usr/bin/env python3
"""Resolve the governing DESIGN.md for any path in a Design Agency OS workspace.

Precedence:
  1. Under 05_Library/component-library/src/systems/<id>/, the designAuthority registered
     for that system in component-registry.json.
  2. Under 01_Project-Hubs/<hub>/, the nearest folder up to the hub root containing DESIGN.md,
     then the hub's _assets/DESIGN.md or 02_design/DESIGN.md.
  3. Inside a PDG or VPG run, controls/design.md specializes a project authority or replaces
     the workspace fallback.
  4. Workspace fallback: 05_Library/design-system/master-present-DESIGN.md (or --profile
     present | master).
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[4]
DESIGN_NAME = "DESIGN.md"
RUN_CONTROL = ("controls", "design.md")
HUBS = "01_Project-Hubs"
HUB_LEVEL_FOLDERS = ("_assets", "02_design")
LIBRARY_SYSTEMS = Path("05_Library/component-library/src/systems")
LIBRARY_REGISTRY = Path("05_Library/component-library/component-registry.json")
INPUT_FOLDERS = frozenset({"sources", "references", "candidates", "work"})
PROFILES = {
    "master-present": ("05_Library/design-system/master-present-DESIGN.md", "Master Present 1.2.0"),
    "present": ("05_Library/design-system/design_md/Present_design.md", "Present"),
    "master": ("05_Library/design-system/design_md/master-DESIGN.md", "broad master"),
}
DIAGRAM_DESIGN_HEADING = re.compile(r"^#{2,4}\s+.*\bdiagram[- ]design\b", re.IGNORECASE)
DIAGRAMS_HEADING = re.compile(r"^#{2,4}\s+(?:\d+\.\s+)?diagrams?\b", re.IGNORECASE)
ROLE_FALLBACK = "05_Library/DESIGN-SYSTEM-AI-INSTRUCTIONS.md"


def has_file(folder: Path, name: str) -> bool:
    try:
        with os.scandir(folder) as entries:
            return any(entry.name == name and entry.is_file() for entry in entries)
    except OSError:
        return False


def has_design_md(folder: Path) -> bool:
    return has_file(folder, DESIGN_NAME)


def is_input_copy(folder: Path, stop: Path) -> bool:
    return bool(INPUT_FOLDERS.intersection(folder.relative_to(stop).parts))


def nearest_design_md(start: Path, stop: Path) -> Path | None:
    current = start
    while True:
        if not is_input_copy(current, stop) and has_design_md(current):
            return current / DESIGN_NAME
        if current == stop or current.parent == current:
            return None
        current = current.parent


def nearest_run_control(start: Path, stop: Path) -> Path | None:
    folder_name, file_name = RUN_CONTROL
    current = start
    while True:
        if not is_input_copy(current, stop):
            if current.name == folder_name and has_file(current, file_name):
                return current / file_name
            if has_file(current / folder_name, file_name):
                return current / folder_name / file_name
        if current == stop or current.parent == current:
            return None
        current = current.parent


def existing_folder(target: Path) -> Path:
    current = target.resolve()
    while not current.is_dir():
        current = current.parent
    return current


def inside(path: Path, parent: Path) -> bool:
    try:
        path.relative_to(parent)
        return True
    except ValueError:
        return False


def display(path: Path, root: Path) -> str:
    return str(path.relative_to(root)) if inside(path, root) else str(path)


def diagram_roles(design_md: Path) -> tuple[int, str] | None:
    try:
        lines = design_md.read_text(encoding="utf-8").splitlines()
    except OSError:
        return None
    for pattern in (DIAGRAM_DESIGN_HEADING, DIAGRAMS_HEADING):
        fenced = False
        for number, line in enumerate(lines, 1):
            if line.lstrip().startswith("```"):
                fenced = not fenced
            elif not fenced and pattern.match(line):
                return number, line.lstrip("#").strip()
    return None


def library_system_authority(start: Path, root: Path) -> Path | None:
    systems = root / LIBRARY_SYSTEMS
    registry = root / LIBRARY_REGISTRY
    if not inside(start, systems) or start == systems or not registry.is_file():
        return None
    system_id = start.relative_to(systems).parts[0]
    systems_list = json.loads(registry.read_text(encoding="utf-8")).get("systems", [])
    system = next((entry for entry in systems_list if entry.get("id") == system_id), None)
    if not system or not system.get("designAuthority"):
        return None
    return Path(os.path.normpath(registry.parent / system["designAuthority"]))


def bound_library_system(authority: Path, root: Path) -> str:
    registry = root / LIBRARY_REGISTRY
    if not registry.is_file():
        return "shared-core"
    systems_list = json.loads(registry.read_text(encoding="utf-8")).get("systems", [])
    for entry in systems_list:
        bound = entry.get("designAuthority")
        if bound and Path(os.path.normpath(registry.parent / bound)) == authority:
            return str(entry["id"])
    return "shared-core"


def resolve(target: Path, root: Path = REPO_ROOT, profile: str | None = None) -> dict[str, object]:
    root = root.resolve()
    start = existing_folder(target)
    hubs = root / HUBS
    authority: Path | None = None
    run_control: Path | None = None
    rule = "nearest-project"

    library_authority = library_system_authority(target.resolve(), root)
    if library_authority is not None:
        authority, rule = library_authority, "library-system"
    elif inside(start, hubs) and start != hubs:
        hub = hubs / start.relative_to(hubs).parts[0]
        run_control = nearest_run_control(start, hub)
        authority = nearest_design_md(start, hub)
        if authority is None:
            rule = "hub-design-authority"
            authority = next(
                (hub / folder / DESIGN_NAME for folder in HUB_LEVEL_FOLDERS if has_design_md(hub / folder)),
                None,
            )
    elif inside(start, root):
        authority = nearest_design_md(start, root)
        run_control = nearest_run_control(start, root)

    result: dict[str, object] = {"target": str(target)}
    notes: list[str] = []
    if run_control is not None:
        notes.append("inside a PDG/VPG run: change its design control only through the run engine")
    if authority is None and run_control is not None:
        authority, rule, run_control = run_control, "run-control", None
        result["profile"] = "run"
    elif authority is None:
        relative, label = PROFILES[profile or "master-present"]
        authority, rule = root / relative, "workspace-fallback"
        result["profile"] = label
    else:
        result["profile"] = "project"
    if profile and rule != "workspace-fallback":
        notes.append(f"--profile {profile} ignored: a project-owned design source governs this path")

    result["rule"] = rule
    result["authority"] = display(authority, root)
    if run_control:
        result["run_control"] = display(run_control, root)
    roles = diagram_roles(authority)
    result["diagram_roles"] = (
        f"{display(authority, root)}:{roles[0]} ({roles[1]})" if roles else f"none; derive roles per {ROLE_FALLBACK}"
    )
    system_id = bound_library_system(authority, root)
    target_dir = target.parent if target.suffix else target
    target_arg = display(target_dir.resolve(), root)
    result["component_system"] = system_id
    result["component_package"] = (
        "@design-agency/component-library"
        if system_id == "shared-core"
        else f"@design-agency/component-library/{system_id}"
    )
    result["agent_context"] = (
        f"npm --prefix 05_Library/component-library run agent:context -- --system {system_id} --target {target_arg}"
    )
    if notes:
        result["note"] = "; ".join(notes)
    result["exists"] = authority.is_file()
    return result


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("target", type=Path, help="file or folder that will receive the UI, deck or diagram")
    parser.add_argument("--profile", choices=("present", "master"), help="fallback profile")
    parser.add_argument("--root", type=Path, default=REPO_ROOT, help=argparse.SUPPRESS)
    parser.add_argument("--json", action="store_true", help="print machine-readable JSON")
    args = parser.parse_args(argv)

    result = resolve(args.target, args.root, args.profile)
    if args.json:
        print(json.dumps(result, indent=2))
    else:
        for key in (
            "authority",
            "rule",
            "profile",
            "run_control",
            "diagram_roles",
            "component_system",
            "component_package",
            "agent_context",
            "note",
        ):
            if key in result:
                print(f"{key.replace('_', '-')}: {result[key]}")
    if not result["exists"]:
        print(f"error: selected authority is missing: {result['authority']}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
