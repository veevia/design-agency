#!/usr/bin/env python3
"""Print a read-only citation coverage report for one project hub."""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
from pathlib import Path
from urllib.parse import unquote, urlsplit

from wiki_frontmatter import parse_front_matter
from wiki_support import SKIP_FILES, keep, note_references

HUBS = Path(__file__).resolve().parents[2] / "01_Project-Hubs"
INTAKE_DIR = "00_context_intake"
SOURCE_DIRS = {INTAKE_DIR, "01_understand", "02_design", "03_build", "04_learn", "stakeholders", "weekly-status"}
EXTENSIONS = {".md", ".txt", ".pdf", ".docx", ".pptx", ".csv", ".xlsx"}


def report(hub: Path, *, intake_only: bool = False) -> dict:
    hub = hub.resolve(strict=True)
    repo = Path(subprocess.check_output(["git", "-C", str(hub), "rev-parse", "--show-toplevel"], text=True).strip())
    if hub.parent != repo.resolve() / "01_Project-Hubs" or not (hub / "_wiki").is_dir():
        raise ValueError("expected one project hub with a _wiki directory")
    active_dirs = {INTAKE_DIR} if intake_only else SOURCE_DIRS
    paths = subprocess.check_output(["git", "-C", str(hub), "ls-files", "-z", "--cached", "--others",
                                     "--exclude-standard", "--", "_wiki", *sorted(active_dirs)])
    candidates: set[Path] = set()
    pages: list[Path] = []
    for raw in paths.split(b"\0"):
        if not raw:
            continue
        rel = Path(os.fsdecode(raw))
        path = hub / rel
        if (not keep(rel) or path.name.endswith("_TENANT.md") or path.name.lower() in SKIP_FILES
                or path.resolve() != path or not path.is_file()):
            continue
        if rel.parts[0] == "_wiki" and path.suffix.lower() == ".md":
            pages.append(path)
        elif rel.parts[0] in active_dirs and path.suffix.lower() in EXTENSIONS:
            candidates.add(path)

    cited: set[Path] = set()
    for page in pages:
        fields, body = parse_front_matter(page.read_text(encoding="utf-8"), page.relative_to(hub))
        sources = fields.get("sources", [])
        if not isinstance(sources, list):
            raise ValueError(f"{page.relative_to(hub)}: sources must be a list")
        refs = [*sources, *([fields["raw-path"]] if "raw-path" in fields else [])]
        refs.extend(ref for kind, ref in note_references(body) if kind == "markdown")
        for ref in refs:
            if not isinstance(ref, str):
                raise ValueError(f"{page.relative_to(hub)}: expected a citation string")
            url = urlsplit(ref)
            rel = Path(unquote(url.path))
            if url.scheme or url.netloc or rel.is_absolute() or not rel.parts:
                continue
            base = hub if rel.parts[0] in SOURCE_DIRS else page.parent
            target = Path(os.path.normpath(base / rel))
            if target in candidates:
                cited.add(target)
    uncited_paths = sorted(p.relative_to(hub) for p in candidates - cited)
    return {
        "hub": hub.name,
        "eligible": len(candidates),
        "cited": sorted(p.relative_to(hub).as_posix() for p in cited),
        "uncited": [p.as_posix() for p in uncited_paths],
        "intake_uncited": [p.as_posix() for p in uncited_paths if p.parts[0] == INTAKE_DIR],
        "downstream_uncited": [p.as_posix() for p in uncited_paths if p.parts[0] != INTAKE_DIR],
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("hub", type=Path, help="exact hub slug or path")
    parser.add_argument("--intake-only", action="store_true",
                        help="restrict candidates to 00_context_intake/ (raw inbound sources)")
    args = parser.parse_args()
    arg = args.hub
    try:
        result = report(HUBS / arg if len(arg.parts) == 1 else arg, intake_only=args.intake_only)
    except (OSError, ValueError, subprocess.CalledProcessError) as exc:
        print(f"wiki coverage: {exc}", file=sys.stderr)
        return 1
    print(json.dumps(result, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
