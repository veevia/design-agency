#!/usr/bin/env python3
"""Block oversized blobs (>95 MiB) and Git LFS pointer files on commit."""

from __future__ import annotations

import argparse
import subprocess
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
MAX_BYTES = 95 * 1024 * 1024
LFS_HEADER = b"version https://git-lfs.github.com/spec/v1\n"
ZERO_SHA = "0" * 40


def inspect_blobs(root: Path, entries: list[tuple[str, str]], max_bytes: int = MAX_BYTES) -> list[str]:
    by_sha: dict[str, list[str]] = {}
    for sha, path in entries:
        if sha and sha != ZERO_SHA:
            by_sha.setdefault(sha, []).append(path)
    if not by_sha:
        return []
    proc = subprocess.run(
        ["git", "-C", str(root), "cat-file", "--batch-check=%(objectname) %(objecttype) %(objectsize)"],
        input="".join(f"{sha}\n" for sha in by_sha).encode(),
        capture_output=True,
        check=True,
    )
    problems: list[str] = []
    for line in proc.stdout.decode().splitlines():
        parts = line.split()
        if len(parts) != 3 or parts[1] != "blob":
            continue
        sha, _, size_str = parts
        size = int(size_str)
        paths = ", ".join(by_sha.get(sha, [sha]))
        if size > max_bytes:
            problems.append(f"oversized blob ({size / (1024 * 1024):.1f} MiB > 95 MiB): {paths}")
        elif size < 512:
            head = subprocess.run(
                ["git", "-C", str(root), "cat-file", "-p", sha],
                capture_output=True,
                check=True,
            ).stdout
            if head.startswith(LFS_HEADER):
                problems.append(f"Git LFS pointer file blocked by zero-LFS policy: {paths}")
    return problems


def staged_entries(root: Path) -> list[tuple[str, str]]:
    out = subprocess.run(
        ["git", "-C", str(root), "diff", "--cached", "--raw", "-z", "--diff-filter=AM"],
        capture_output=True,
        check=True,
    ).stdout.decode("utf-8", "replace")
    tokens = [t for t in out.split("\0") if t]
    entries: list[tuple[str, str]] = []
    idx = 0
    while idx < len(tokens):
        meta = tokens[idx]
        path = tokens[idx + 1] if idx + 1 < len(tokens) else ""
        idx += 2
        fields = meta.split()
        if len(fields) >= 4 and fields[1] != "160000":
            entries.append((fields[3], path))
    return entries


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--root", type=Path, default=REPO)
    ap.add_argument("--staged", action="store_true", help="Check staged Git index blobs")
    args = ap.parse_args(argv)
    entries = staged_entries(args.root) if args.staged else []
    problems = inspect_blobs(args.root, entries)
    for p in problems:
        print(f"FAIL {p}", file=sys.stderr)
    if not problems:
        print(f"git-size-and-lfs ({len(entries)} staged blob(s)): clean")
    return 1 if problems else 0


if __name__ == "__main__":
    raise SystemExit(main())
