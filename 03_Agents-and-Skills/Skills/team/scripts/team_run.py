#!/usr/bin/env python3
"""Deterministic Squad run-board and reviewer-lockout ledger for multi-seat team runs."""

from __future__ import annotations

import argparse
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

WORK_TYPES = ("solo", "review", "insight", "change", "prototype", "film")


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def init_run(run_dir: Path, work_type: str, goal: str, seats: list[str]) -> dict[str, object]:
    run_dir.mkdir(parents=True, exist_ok=True)
    board = {
        "schema": "agency-squad-board/v1",
        "work_type": work_type,
        "goal": goal,
        "seats": seats,
        "status": "in_progress",
        "created_at": now_iso(),
    }
    (run_dir / "board.json").write_text(json.dumps(board, indent=2) + "\n", encoding="utf-8")
    for log_name in ("orchestration-log.jsonl", "verdicts.jsonl"):
        (run_dir / log_name).touch(exist_ok=True)
    return board


def record_dispatch(run_dir: Path, seat: str, author_or_role: str, summary: str) -> None:
    entry = {"ts": now_iso(), "seat": seat, "role": author_or_role, "summary": summary}
    with (run_dir / "orchestration-log.jsonl").open("a", encoding="utf-8") as fh:
        fh.write(json.dumps(entry) + "\n")


def record_verdict(run_dir: Path, reviewer: str, author: str, verdict: str, detail: str) -> int:
    if reviewer == author:
        print(f"LOCKOUT VIOLATION: seat {reviewer!r} cannot review its own authored work", file=sys.stderr)
        return 1
    entry = {"ts": now_iso(), "reviewer": reviewer, "author": author, "verdict": verdict, "detail": detail}
    with (run_dir / "verdicts.jsonl").open("a", encoding="utf-8") as fh:
        fh.write(json.dumps(entry) + "\n")
    return 0


def check_run(run_dir: Path) -> int:
    problems: list[str] = []
    board_path = run_dir / "board.json"
    if not board_path.is_file():
        print(f"FAIL missing {board_path}", file=sys.stderr)
        return 1
    board = json.loads(board_path.read_text(encoding="utf-8"))
    verdicts = [
        json.loads(ln)
        for ln in (run_dir / "verdicts.jsonl").read_text(encoding="utf-8").splitlines()
        if ln.strip()
    ] if (run_dir / "verdicts.jsonl").is_file() else []
    for v in verdicts:
        if v.get("reviewer") == v.get("author"):
            problems.append(f"lockout violation: {v.get('reviewer')} self-reviewed")
        if v.get("verdict") == "ITERATE":
            problems.append(f"open rejection from {v.get('reviewer')}: {v.get('detail')}")
    if board.get("work_type") != "solo" and not verdicts:
        problems.append("multi-seat run has no independent reviewer verdict recorded")
    if problems:
        for p in problems:
            print(f"FAIL {p}")
        return 1
    print(f"team-run ({run_dir}): GREEN ({board.get('work_type')}, {len(verdicts)} verdict(s))")
    return 0


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    sub = ap.add_subparsers(dest="cmd", required=True)

    p_init = sub.add_parser("init")
    p_init.add_argument("run_dir", type=Path)
    p_init.add_argument("--work-type", choices=WORK_TYPES, required=True)
    p_init.add_argument("--goal", required=True)
    p_init.add_argument("--seats", nargs="+", required=True)

    p_disp = sub.add_parser("dispatch")
    p_disp.add_argument("run_dir", type=Path)
    p_disp.add_argument("--seat", required=True)
    p_disp.add_argument("--role", default="author")
    p_disp.add_argument("--summary", required=True)

    p_verd = sub.add_parser("verdict")
    p_verd.add_argument("run_dir", type=Path)
    p_verd.add_argument("--reviewer", required=True)
    p_verd.add_argument("--author", required=True)
    p_verd.add_argument("--verdict", choices=("PASS", "ITERATE", "BLOCKED"), required=True)
    p_verd.add_argument("--detail", required=True)

    p_chk = sub.add_parser("check")
    p_chk.add_argument("run_dir", type=Path)

    args = ap.parse_args(argv)
    if args.cmd == "init":
        board = init_run(args.run_dir, args.work_type, args.goal, args.seats)
        print(json.dumps(board, indent=2))
        return 0
    if args.cmd == "dispatch":
        record_dispatch(args.run_dir, args.seat, args.role, args.summary)
        return 0
    if args.cmd == "verdict":
        return record_verdict(args.run_dir, args.reviewer, args.author, args.verdict, args.detail)
    return check_run(args.run_dir)


if __name__ == "__main__":
    raise SystemExit(main())
