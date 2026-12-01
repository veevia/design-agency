#!/usr/bin/env python3
"""Runtime-neutral on-disk work journal for 5+ step tasks (L1 resume contract).

Usage:
  python3 03_Agents-and-Skills/Skills/work-journal/scripts/journal_init.py --dir <run-dir> --goal "<outcome>"
  python3 03_Agents-and-Skills/Skills/work-journal/scripts/journal_init.py --check <run-dir>
  python3 03_Agents-and-Skills/Skills/work-journal/scripts/journal_init.py --resume-json <run-dir>
"""

from __future__ import annotations

import argparse
import hashlib
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

REQUIRED_FILES = ("01_CONTEXT.md", "02_PLAN.md", "03_NOTES.md", "04_CHANGES.md", "_state.json")


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def init_journal(run_dir: Path, goal: str) -> dict[str, object]:
    run_dir.mkdir(parents=True, exist_ok=True)
    now = datetime.now(timezone.utc).isoformat()
    state = {
        "schema": "agency-work-journal/v1",
        "goal": goal,
        "status": "in_progress",
        "current_step": "step-01",
        "next_action": "Populate 02_PLAN.md steps and begin step-01.",
        "created_at": now,
        "updated_at": now,
        "completed_steps": [],
        "changed_files": [],
        "protected_files": [],
        "blockers": [],
    }
    files = {
        "01_CONTEXT.md": f"# Context & Scope\n\n**TL;DR:** {goal}\n\n## Constraints & protected paths\n\n- Keep unrelated files untouched.\n",
        "02_PLAN.md": (
            f"# Execution Plan\n\n**TL;DR:** {goal}\n\n## Status\n\n"
            f"- Outcome: {goal}\n- Current step: step-01\n- Next action: {state['next_action']}\n- Blockers: none\n\n"
            "## Steps\n\n- [ ] `step-01` — Scope and baseline verification\n"
        ),
        "03_NOTES.md": "# Research & Working Notes\n\n**TL;DR:** Append findings with `observed`, `reported`, or `assumed` tags.\n",
        "04_CHANGES.md": "# Completed Step Evidence\n\n**TL;DR:** Append-only verification receipts for completed steps.\n",
        "_state.json": json.dumps(state, indent=2) + "\n",
    }
    for name, content in files.items():
        target = run_dir / name
        if not target.exists():
            target.write_text(content, encoding="utf-8")
    return state


def check_journal(run_dir: Path) -> tuple[bool, list[str], dict[str, object]]:
    problems: list[str] = []
    for name in REQUIRED_FILES:
        if not (run_dir / name).is_file():
            problems.append(f"missing required file: {name}")
    if problems:
        return False, problems, {}
    try:
        state = json.loads((run_dir / "_state.json").read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        return False, [f"invalid _state.json: {exc}"], {}
    for key in ("goal", "status", "current_step", "next_action", "completed_steps", "changed_files", "blockers"):
        if key not in state:
            problems.append(f"_state.json missing key: {key}")
    plan_text = (run_dir / "02_PLAN.md").read_text(encoding="utf-8")
    if "## Status" not in plan_text:
        problems.append("02_PLAN.md missing '## Status' resume section")
    changes_text = (run_dir / "04_CHANGES.md").read_text(encoding="utf-8")
    for step_id in state.get("completed_steps", []):
        if step_id not in changes_text:
            problems.append(f"completed step {step_id!r} has no evidence entry in 04_CHANGES.md")
    return len(problems) == 0, problems, state


def resume_payload(run_dir: Path) -> dict[str, object]:
    ok, problems, state = check_journal(run_dir)
    digests = {
        name: sha256_bytes((run_dir / name).read_bytes())
        for name in REQUIRED_FILES
        if (run_dir / name).is_file()
    }
    payload = {
        "schema": "agency-work-journal-resume/v1",
        "valid": ok,
        "problems": problems,
        "run_dir": str(run_dir),
        "goal": state.get("goal"),
        "status": state.get("status"),
        "current_step": state.get("current_step"),
        "next_action": state.get("next_action"),
        "completed_steps": state.get("completed_steps", []),
        "changed_files": state.get("changed_files", []),
        "blockers": state.get("blockers", []),
        "file_sha256": digests,
    }
    canonical = json.dumps(payload, sort_keys=True).encode("utf-8")
    payload["resume_sha256"] = sha256_bytes(canonical)
    return payload


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--dir", type=Path, help="Journal directory to initialize")
    ap.add_argument("--goal", help="One-sentence outcome for initialization")
    ap.add_argument("--check", type=Path, help="Verify an existing journal directory")
    ap.add_argument("--resume-json", type=Path, help="Emit compact runtime-neutral resume JSON")
    args = ap.parse_args(argv)

    if args.dir:
        if not args.goal or not args.goal.strip():
            print("error: --goal is required with --dir", file=sys.stderr)
            return 2
        state = init_journal(args.dir, args.goal.strip())
        print(json.dumps({"initialized": str(args.dir), "goal": state["goal"]}, indent=2))
        return 0
    if args.check:
        ok, problems, _ = check_journal(args.check)
        if not ok:
            for item in problems:
                print(f"FAIL {item}")
            return 1
        print(f"work-journal ({args.check}): GREEN")
        return 0
    if args.resume_json:
        payload = resume_payload(args.resume_json)
        print(json.dumps(payload, indent=2))
        return 0 if payload["valid"] else 1
    ap.print_help()
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
