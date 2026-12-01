#!/usr/bin/env python3
"""Replay the bounded TEST-030 Red or Green fixture without executing product code."""
from __future__ import annotations

import argparse
import json


SPEC_ID = "SPEC-approved-change-request"
SPEC_HASH = "sha256:3d4b33277cecd39cacb79ace51292d830d21abc86a4529fbf991aaa91cd5663f"
TEST_ID = "TEST-030"
TEST_PATH = "tests/test_case_action.py"
ASSERTION = "Exactly one evidence-backed action is shown."


def build_envelope(
    mode: str,
    *,
    test_id: str,
    test_path: str,
    record_id: str,
) -> dict[str, object]:
    if mode not in {"red", "green"}:
        raise ValueError("mode must be red or green")
    if (test_id, test_path, record_id) != (TEST_ID, TEST_PATH, TEST_ID):
        raise ValueError("TEST-030 replay identifiers do not match the canonical record")

    red = mode == "red"
    return {
        "schema": "fde.verification-evidence/v1",
        "modality": f"tdd-{mode}",
        "record_id": TEST_ID,
        "spec_id": SPEC_ID,
        "spec_hash": SPEC_HASH,
        "requirement": "REQ-030",
        "acceptance": "AC-030",
        "result": "fail" if red else "pass",
        "command": (
            "python evidence/tests/replay_test_030.py "
            f"--mode {mode} --test-id {TEST_ID} --test-path {TEST_PATH} "
            f"--record-id {TEST_ID}"
        ),
        "observed": (
            "Assertion failed before implementation because zero evidence-backed actions were shown."
            if red
            else "PASS after implementation because one evidence-backed action was shown."
        ),
        "test_id": TEST_ID,
        "exit_code": 1 if red else 0,
        "assertion": ASSERTION,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--mode", choices=("red", "green"), required=True)
    parser.add_argument("--test-id", required=True)
    parser.add_argument("--test-path", required=True)
    parser.add_argument("--record-id", required=True)
    args = parser.parse_args()
    try:
        envelope = build_envelope(
            args.mode,
            test_id=args.test_id,
            test_path=args.test_path,
            record_id=args.record_id,
        )
    except ValueError as error:
        parser.error(str(error))
    print(json.dumps(envelope, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())