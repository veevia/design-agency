#!/usr/bin/env python3
"""Execute the bounded receiver cold start and emit deterministic evidence."""
from __future__ import annotations

import argparse
import importlib.util
import json
from pathlib import Path
import sys
from typing import Any


SCRIPT_ROOT = Path(__file__).resolve().parent
CHECKER = SCRIPT_ROOT / "check_framework_handoff.py"


def load_checker():
    module_spec = importlib.util.spec_from_file_location(
        "fde_handoff_cold_start_checker", CHECKER
    )
    if module_spec is None or module_spec.loader is None:
        raise RuntimeError(f"Cannot load handoff checker: {CHECKER}")
    module = importlib.util.module_from_spec(module_spec)
    sys.modules[module_spec.name] = module
    module_spec.loader.exec_module(module)
    return module


CHECKER_MODULE = load_checker()


def load_contract(path: Path) -> dict[str, Any]:
    payload, findings = CHECKER_MODULE.load_handoff(path)
    if findings or not CHECKER_MODULE.exact_mapping(payload, {"handoff_contract"}):
        raise ValueError("handoff contract cannot be loaded")
    contract = payload["handoff_contract"]
    if not isinstance(contract, dict):
        raise ValueError("handoff contract must be a mapping")
    return contract


def execute(contract: dict[str, Any]) -> dict[str, Any]:
    metadata = contract.get("metadata") if isinstance(contract.get("metadata"), dict) else {}
    target = contract.get("target") if isinstance(contract.get("target"), dict) else {}
    required_inputs = CHECKER_MODULE.expected_required_inputs(contract)
    blockers: list[str] = []
    frozen = contract.get("frozen") if isinstance(contract.get("frozen"), dict) else {}
    design_rows = frozen.get("design_artifacts") if isinstance(frozen.get("design_artifacts"), list) else []
    work_maps = contract.get("requirement_work_items") if isinstance(contract.get("requirement_work_items"), list) else []
    work_rows = [
        row
        for work_map in work_maps
        if isinstance(work_map, dict) and isinstance(work_map.get("work_items"), list)
        for row in work_map["work_items"]
    ]
    expected_reference_count = 5 + len(design_rows) + len(work_rows)
    if set(frozen) != CHECKER_MODULE.FROZEN_KEYS:
        blockers.append("Frozen input schema is incomplete")
    if len(required_inputs) != expected_reference_count:
        blockers.append("One or more frozen or work-item references are malformed")
    input_paths = [row["path"] for row in required_inputs]
    if len(input_paths) != len(set(input_paths)):
        blockers.append("Required input paths are not unique")

    required_kinds = {
        "spec",
        "prd",
        "design-system",
        "trust-architecture",
        "prototype",
        "conformance",
        "verification",
        "work-item",
    }
    observed_kinds = {row["kind"] for row in required_inputs}
    missing_kinds = sorted(required_kinds - observed_kinds)
    if missing_kinds:
        blockers.append(f"Missing required input kinds: {', '.join(missing_kinds)}")
    if not any(Path(row["path"]).name == "implementation-plan.md" for row in required_inputs):
        blockers.append("Missing required implementation-plan.md input")

    for row in required_inputs:
        resolved = CHECKER_MODULE.checked_repo_file(row["path"])
        if resolved is None:
            blockers.append(f"Invalid required input: {row['path']}")
        elif CHECKER_MODULE.sha256_file(resolved) != row["sha256"]:
            blockers.append(f"Hash mismatch: {row['path']}")

    spec_ref = frozen.get("spec") if isinstance(frozen.get("spec"), dict) else {}
    spec_path = CHECKER_MODULE.checked_repo_file(spec_ref.get("path"))
    if spec_path is not None:
        spec_payload, load_findings = CHECKER_MODULE.SPEC_MODULE.load_contract(spec_path)
        source_metadata = (
            spec_payload.get("spec", {}).get("metadata", {})
            if not load_findings and isinstance(spec_payload, dict)
            else {}
        )
        if any(
            spec_ref.get(field) != source_metadata.get(field)
            for field in ("id", "version", "content_hash")
        ):
            blockers.append("Frozen spec identity does not match the referenced spec")

    allowed_entries = CHECKER_MODULE.TARGET_ENTRIES.get(target.get("framework"), set())
    if target.get("entry_point") not in allowed_entries:
        blockers.append("Target framework and entry point do not match")
    if target.get("router_owner") != target.get("framework"):
        blockers.append("Target framework is not the sole router owner")
    decision = contract.get("decision") if isinstance(contract.get("decision"), dict) else {}
    if decision.get("light") == "red":
        blockers.append("Red handoff decision blocks router transfer")

    result = "fail" if blockers else "pass"
    return {
        "schema": "fde.handoff-cold-start/v1",
        "target": target.get("framework"),
        "entry_point": target.get("entry_point"),
        "contract_id": metadata.get("id"),
        "contract_hash": CHECKER_MODULE.contract_content_hash(contract),
        "required_inputs": required_inputs,
        "reasked_questions": [],
        "unresolved_blockers": blockers,
        "result": result,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--handoff", type=Path, required=True)
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    try:
        contract = load_contract(args.handoff)
        evidence = execute(contract)
    except Exception as error:
        evidence = {
            "schema": "fde.handoff-cold-start/v1",
            "target": None,
            "entry_point": None,
            "contract_id": None,
            "contract_hash": None,
            "required_inputs": [],
            "reasked_questions": [],
            "unresolved_blockers": [f"Cold start failed closed: {type(error).__name__}"],
            "result": "fail",
        }
    rendered = json.dumps(evidence, indent=2) + "\n"
    if args.output is not None:
        args.output.write_text(rendered, encoding="utf-8")
    print(rendered, end="")
    return 0 if evidence["result"] == "pass" else 1


if __name__ == "__main__":
    raise SystemExit(main())