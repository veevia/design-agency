#!/usr/bin/env python3
"""Install the public FDE toolchain into a dedicated agency checkout, never a global environment."""

from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

ENGINE = Path(__file__).resolve().parents[1]
ROOT = ENGINE.parent
sys.path.insert(0, str(ENGINE))

from agency.config import ConfigError, load_config, set_mode  # noqa: E402
from agency.plugins import load_profiles, read_gitmodules  # noqa: E402


def git(root: Path, *args: str, stdin: str | None = None) -> str:
    return subprocess.run(
        ["git", "-C", str(root), *args], input=stdin, text=True, stdout=subprocess.PIPE, check=True
    ).stdout.strip()


def install_pin(root: Path, mount: Path, url: str, commit: str, includes: list[str]) -> None:
    root = root.resolve()
    path = root / mount
    if mount.is_absolute() or path.resolve() != path or not path.is_relative_to(root):
        raise ValueError(f"mount must stay inside the worktree without symlinks: {mount}")
    if not re.fullmatch(r"[a-f0-9]{40}", commit) or not url.startswith("https://github.com/"):
        raise ValueError(f"{mount}: expected a public HTTPS source and a full commit ID")
    patterns = [f"/{item}\n" for item in ["LICENSE*", "NOTICE*", "THIRD_PARTY_NOTICES*", *includes]]
    registered = read_gitmodules(root).get(mount.as_posix())
    if registered and (registered.get("url") != url
                       or git(root, "ls-files", "-s", "--", str(mount)).split()[:2] != ["160000", commit]):
        raise ValueError(f"{mount}: registered submodule differs from the public pin; left untouched")
    if (path / ".git").exists():
        if (not registered
                or Path(git(path, "rev-parse", "--show-toplevel")).resolve() != path
                or git(path, "rev-parse", "HEAD") != commit
                or git(path, "config", "--get", "remote.origin.url") != url
                or git(path, "status", "--porcelain")):
            raise ValueError(f"{mount}: existing checkout differs from the public pin; left untouched")
        existing = set(git(path, "sparse-checkout", "list").splitlines())
        wanted = {line.rstrip() for line in patterns}
        if existing - wanted:
            raise ValueError(f"{mount}: sparse checkout includes other paths; left untouched")
        if wanted - existing:
            git(path, "sparse-checkout", "add", "--stdin", stdin="\n".join(sorted(wanted - existing)) + "\n")
        return
    if path.exists() and (not registered or not path.is_dir() or any(path.iterdir())):
        raise ValueError(f"{mount}: existing path is not an empty registered mount; left untouched")
    if registered:
        cache = root / git(root, "rev-parse", "--git-path", f"modules/{registered['name']}")
        if cache.exists():
            raise ValueError(f"{mount}: cached submodule exists; use a fresh clone; left untouched")
    with tempfile.TemporaryDirectory(dir=root / ".agency") as scratch:
        checkout = Path(scratch) / "checkout"
        checkout.mkdir()
        git(checkout, "init", "-q")
        git(checkout, "remote", "add", "origin", url)
        git(checkout, "config", "remote.origin.promisor", "true")
        git(checkout, "config", "remote.origin.partialclonefilter", "blob:none")
        git(checkout, "fetch", "--quiet", "--no-tags", "--depth=1", "--filter=blob:none", "origin", commit)
        git(checkout, "sparse-checkout", "set", "--no-cone", "--stdin", stdin="".join(patterns))
        git(checkout, "checkout", "--quiet", "--detach", commit)
        path.parent.mkdir(parents=True, exist_ok=True)
        if registered and path.is_dir():
            path.rmdir()  # Git leaves an empty mount directory in a nonrecursive clone.
        checkout.rename(path)
    if registered:
        git(root, "submodule", "init", "--", str(mount))
    else:
        git(root, "submodule", "add", "--", url, str(mount))
    git(root, "submodule", "absorbgitdirs", "--", str(mount))


def install() -> None:
    if Path(sys.prefix).resolve() != ROOT / ".venv":
        raise ValueError("use this checkout's .venv interpreter; see SETUP.md")
    if Path(git(ROOT, "rev-parse", "--show-toplevel")).resolve() != ROOT:
        raise ValueError("installation requires a separate Git checkout")
    if (ROOT / ".agency").is_symlink() or (ROOT / ".gitmodules").is_symlink():
        raise ValueError("local state and Git configuration must not be symlinks")
    config = load_config(ROOT)
    if config.plugins:
        raise ValueError("public install requires unmodified plug-in sources and mounts; use a fresh checkout")
    pins = json.loads((ENGINE / "workbench/public-pins.json").read_text(encoding="utf-8"))
    profiles = load_profiles(ROOT)
    if set(pins) != set(profiles):
        raise ValueError("public pins and plug-in profiles differ; review the manifest before installing")
    (ROOT / ".agency").mkdir(exist_ok=True)
    for name, pin in pins.items():
        profile = profiles[name]
        edition_name = pin.get("edition", profile.default_edition)
        if edition_name not in profile.editions:
            raise ConfigError(f"{name}: unknown edition in the public pins: {edition_name}")
        edition = profile.editions[edition_name]
        print(f"Installing {name} at {pin['commit'][:12]}", flush=True)
        install_pin(ROOT, Path(profile.mount), edition.source, pin["commit"], pin["include"])
        if not (ROOT / profile.mount / edition.marker).is_file():
            raise ValueError(f"{name}: edition marker missing after checkout")
        set_mode(ROOT, "workspace")

    def run(*args: str, cwd: Path = ROOT) -> None:
        subprocess.run(args, cwd=cwd, env={**os.environ, "AGENCY_ROOT": str(ROOT),
                       "PLAYWRIGHT_BROWSERS_PATH": str(ROOT / ".agency/browsers")}, check=True)

    run(sys.executable, "-B", "06_Engine/scripts/agency.py", "sync")
    run(sys.executable, "-m", "pip", "install", "-c", "02_Workflows/prototype-design/constraints.txt",
        "-r", "06_Engine/workbench/requirements.txt",
        "-r", "02_Workflows/prototype-design/requirements.txt", "-r", "02_Workflows/video-production/requirements.txt")
    run(sys.executable, "-m", "pip", "check")
    run(sys.executable, "-m", "playwright", "install", "chromium")
    for package in (
        "05_Library/fde-resources",
        "05_Library/component-library",
        "05_Library/_starters/next-tailwind",
        "05_Library/_starters/fde-map-vite",
        "05_Library/_starters/local-map",
    ):
        run("npm", "ci", "--ignore-scripts", "--no-audit", "--no-fund", cwd=ROOT / package)
    run("npx", "playwright", "install", "chromium", cwd=ROOT / "05_Library/component-library")
    run(sys.executable, "-B", "06_Engine/scripts/agency.py", "sync", "--check")
    print("Public workbench installed. Run plug-in checks separately; installation is not engine qualification.")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--install", required=True, action="store_true",
                        help="mount public pins in THIS checkout and switch it to workspace mode")
    parser.parse_args()
    try:
        install()
    except (OSError, ValueError, ConfigError, subprocess.CalledProcessError) as error:
        print(f"Workbench install stopped: {error}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
