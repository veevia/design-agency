#!/usr/bin/env python3
"""Optional Copilot CLI hook. Observe by default; never grant a tool permission."""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import sqlite3
import sys
from contextlib import closing
from pathlib import Path

STATE = Path(__file__).resolve().parents[2] / ".agency/session-guard"
READ_ONLY = {"view", "rg", "grep", "glob"}


def overlaps(left: Path, right: Path) -> bool:
    return left.is_relative_to(right) or right.is_relative_to(left)


def decision(db: sqlite3.Connection, session: str, cwd: Path, event: dict, state: Path) -> tuple[str, str] | None:
    tool = event.get("toolName")
    if not isinstance(tool, str) or not tool:
        raise ValueError("toolName is required")
    if tool in READ_ONLY:
        return None
    active = dict(db.execute("SELECT id, cwd FROM sessions"))
    if session not in active:
        return "deny", "No sessionStart registration. Start a new guarded session."
    others = [Path(path) for key, path in active.items() if key != session]
    if tool in {"edit", "create"}:
        args = event.get("toolArgs")
        if isinstance(args, str):
            args = json.loads(args)
        if isinstance(args, dict) and isinstance(args.get("path"), str) and args["path"]:
            target = (cwd / args["path"]).resolve()
            if overlaps(target, state) or any(overlaps(target, folder) for folder in others):
                return "deny", "The target overlaps guard state or another active session's folder."
            return "ask", "Confirm this file change in the current session."
    if others:
        return "deny", "Another session is active and this tool's write targets cannot be verified."
    return "ask", "Confirm this tool call in the current session."


def handle(kind: str, event: dict, state: Path) -> tuple[str, str] | None:
    if not isinstance(event, dict) or not isinstance(event.get("sessionId"), str) or not event["sessionId"]:
        raise ValueError("sessionId is required")
    if not isinstance(event.get("cwd"), str) or not Path(event["cwd"]).is_absolute():
        raise ValueError("an absolute cwd is required")
    cwd = Path(event["cwd"]).resolve()
    session = hashlib.sha256(event["sessionId"].encode()).hexdigest()
    state = state.absolute()
    if state.resolve() != state or (state / "sessions.sqlite").is_symlink():
        raise ValueError("guard state must not be a symlink")
    state.mkdir(parents=True, mode=0o700, exist_ok=True)
    with closing(sqlite3.connect(state / "sessions.sqlite", timeout=2)) as db, db:
        db.execute("CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, cwd TEXT NOT NULL)")
        if kind == "sessionStart":
            db.execute("INSERT OR REPLACE INTO sessions VALUES (?, ?)", (session, str(cwd)))
        elif kind == "sessionEnd":
            db.execute("DELETE FROM sessions WHERE id = ?", (session,))
        else:
            return decision(db, session, cwd, event, state)
    return None


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("event", choices=("sessionStart", "sessionEnd", "preToolUse"))
    parser.add_argument("--state-dir", type=Path, default=STATE)
    parser.add_argument("--mode", choices=("observe", "enforce"), default=os.getenv("AGENCY_GUARD_MODE", "observe"))
    args = parser.parse_args()
    if args.mode not in {"observe", "enforce"}:
        parser.error("AGENCY_GUARD_MODE must be observe or enforce")
    try:
        result = handle(args.event, json.load(sys.stdin), args.state_dir)
    except (OSError, sqlite3.Error, ValueError, RuntimeError) as exc:
        print(f"session guard: invalid event or unavailable state: {exc}", file=sys.stderr)
        if args.event != "preToolUse" and args.mode == "enforce":
            return 1
        result = ("deny", "The session guard could not verify this call.")
    if result and args.event == "preToolUse":
        action, reason = result
        if args.mode == "enforce":
            print(json.dumps({"permissionDecision": action, "permissionDecisionReason": reason}))
            return 0
        print(f"session guard (observe): would {action}: {reason}", file=sys.stderr)
    print("{}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
