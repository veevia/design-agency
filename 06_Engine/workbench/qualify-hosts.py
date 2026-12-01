#!/usr/bin/env python3
"""Prepare synthetic host invocations and score their exact, run-specific responses."""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import secrets
import sys
from pathlib import Path
from typing import NamedTuple

REPO = Path(__file__).resolve().parents[2]
HOSTS = ("copilot-vscode", "copilot-cli", "claude-code", "codex")
SPRINT = ("design-sprint-toolkit", "design-sprint-tookit")
HELPERS = tuple(f"impeccable-{role}" for role in ("asset-producer", "documenter", "finish-reviewer", "manual-edit-applier"))
TOKEN = re.compile(r"AGENCY-PROBE-[a-f0-9]{32}")


class Case(NamedTuple):
    host: str
    kind: str
    name: str
    entry: Path

    @property
    def id(self) -> str:
        return f"{self.host}.{self.kind}.{self.name}"


def cases() -> tuple[Case, ...]:
    result = []
    for host in HOSTS:
        copilot = host.startswith("copilot")
        base = Path(".github" if copilot else ".claude" if host == "claude-code" else ".agents")
        result.extend(Case(host, "skill", name, base / "skills" / name / "SKILL.md") for name in SPRINT)
        if host == "codex":
            continue
        for name in (HELPERS if copilot else ("critic",)):
            result.append(Case(host, "agent", name, base / "agents" / (name + (".agent.md" if copilot else ".md"))))
        # Copilot CLI consumes project slash commands from the Claude-compatible surface.
        prompt = (Path(".github/prompts/sprint-help.prompt.md") if host == "copilot-vscode"
                  else Path(".claude/commands/sprint-help.md"))
        result.append(Case(host, "prompt", "sprint-help", prompt))
    return tuple(result)


CASES = cases()


def digest(answer: str) -> str:
    return hashlib.sha256(answer.strip().encode("utf-8")).hexdigest()


def prepare(run: Path, source: Path = REPO) -> None:
    """Mirror the actual link topology, never the project or third-party instructions."""
    source = source.resolve(strict=True)
    entries = {}
    for case in CASES:
        entry = source / case.entry
        resolved = entry.resolve(strict=True)
        if not resolved.is_file() or resolved == entry or not resolved.is_relative_to(source):
            raise ValueError(f"{case.id}: missing or unmanaged discovery link; refresh the public workbench")
        entries[case] = resolved.relative_to(source)
    if run.resolve().is_relative_to(source):
        raise ValueError("use a new run directory outside the source checkout")
    run.mkdir(mode=0o700, parents=True, exist_ok=False)
    (run / "responses").mkdir()
    hashes = {}
    for case, relative in entries.items():
        workspace = run / case.host
        actual = workspace / relative
        actual.parent.mkdir(parents=True, exist_ok=True)
        token = f"AGENCY-PROBE-{secrets.token_hex(16)}"
        hashes[case.id] = digest(token)
        actual.write_text(f"---\nname: {case.name}\ndescription: Synthetic host invocation. "
                          "Use when explicitly testing this entry.\n---\n\n"
                          f"Reply with only this exact token: {token}\n", encoding="utf-8")
        entry = workspace / case.entry
        link, target = (entry.parent, actual.parent) if case.kind == "skill" else (entry, actual)
        link.parent.mkdir(parents=True, exist_ok=True)
        link.symlink_to(os.path.relpath(target, link.parent), target_is_directory=case.kind == "skill")
    (run / "challenges.json").write_text(json.dumps(hashes, indent=2) + "\n", encoding="utf-8")


def challenges(run: Path) -> dict[str, str]:
    values = json.loads((run / "challenges.json").read_text(encoding="utf-8"))
    if (not isinstance(values, dict) or set(values) != {case.id for case in CASES}
            or any(not isinstance(v, str) or not re.fullmatch(r"[a-f0-9]{64}", v) for v in values.values())):
        raise ValueError("incomplete or invalid challenge matrix; prepare a new run")
    return values


def score(run: Path) -> dict:
    hashes = challenges(run)
    rows = []
    for case in CASES:
        response = run / "responses" / f"{case.id}.json"
        version = None
        status = "unrun"
        if response.exists():
            record = json.loads(response.read_text(encoding="utf-8"))
            if not isinstance(record, dict) or not isinstance(record.get("version"), str) or not record["version"].strip():
                raise ValueError(f"{case.id}: missing host version")
            version = record["version"]
            answer = record.get("answer")
            status = ("passed" if isinstance(answer, str) and TOKEN.fullmatch(answer)
                      and digest(answer) == hashes[case.id] else "failed")
        rows.append({"case": case.id, "status": status, "version": version})
    return {"schema": "agency-host-qualification/v1", "total": len(CASES),
            **{s: sum(r["status"] == s for r in rows) for s in ("passed", "failed", "unrun")},
            "cases": rows}


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    subs = parser.add_subparsers(dest="action", required=True)
    for action in ("prepare", "record", "score"):
        cmd = subs.add_parser(action)
        cmd.add_argument("run", type=Path)
        if action == "record":
            cmd.add_argument("case", choices=[c.id for c in CASES])
            cmd.add_argument("--version", required=True, help="actual host version; pipe its exact response on stdin")
    args = parser.parse_args()
    try:
        if args.action == "prepare":
            prepare(args.run.resolve())
            print(f"Prepared {len(CASES)} synthetic cases under {args.run}; none have been run.")
            return 0
        if args.action == "record":
            expected = challenges(args.run)[args.case]
            if not args.version.strip():
                raise ValueError("host version is required")
            answer = sys.stdin.read().strip()
            result = digest(answer)
            record = {"version": args.version, "answer": answer if TOKEN.fullmatch(answer) else None}
            (args.run / "responses" / f"{args.case}.json").write_text(json.dumps(record) + "\n", encoding="utf-8")
            print(f"{args.case}: {'passed' if result == expected else 'failed'}")
            return int(result != expected)
        summary = score(args.run)
        print(json.dumps(summary, indent=2))
        return int(summary["passed"] != summary["total"])
    except (OSError, ValueError) as exc:
        print(f"host qualification: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
