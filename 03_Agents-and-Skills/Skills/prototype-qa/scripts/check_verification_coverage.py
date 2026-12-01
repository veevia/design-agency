#!/usr/bin/env python3
"""Validate Verify evidence against approved FDE product contracts."""
from __future__ import annotations

import argparse
import importlib.util
import json
import math
import re
import shlex
import sys
from pathlib import Path
from typing import Any


SKILL_ROOT = Path(__file__).resolve().parents[1]
EVALS_ROOT = SKILL_ROOT / "evals"
EVIDENCE_ROOT = EVALS_ROOT / "evidence"
SKILLS_ROOT = SKILL_ROOT.parent
SPEC_CHECKER = SKILLS_ROOT / "spec-driven-development" / "scripts" / "check_spec_contract.py"
PRD_CHECKER = SKILLS_ROOT / "prd-author" / "scripts" / "check_prd_projection.py"
CONFORMANCE_CHECKER = (
    SKILLS_ROOT / "information-architecture-designer" / "scripts" / "check_execute_conformance.py"
)


def load_module(name: str, path: Path):
    module_spec = importlib.util.spec_from_file_location(name, path)
    if module_spec is None or module_spec.loader is None:
        raise RuntimeError(f"Cannot load canonical checker: {path}")
    module = importlib.util.module_from_spec(module_spec)
    sys.modules[module_spec.name] = module
    module_spec.loader.exec_module(module)
    return module


SPEC_MODULE = load_module("fde_verify_spec_checker", SPEC_CHECKER)
PRD_MODULE = load_module("fde_verify_prd_checker", PRD_CHECKER)
CONFORMANCE_MODULE = load_module("fde_verify_execute_checker", CONFORMANCE_CHECKER)

REPORT_KEYS = {
    "spec_ref",
    "qa_cases",
    "test_records",
    "golden_cases",
    "eval_summary",
    "gate_results",
    "coverage",
    "blocking_defects",
    "residual_risks",
}
SPEC_REF_KEYS = {"id", "version", "content_hash"}
QA_KEYS = {
    "id",
    "requirement",
    "acceptance",
    "states",
    "dimensions",
    "expected",
    "actual",
    "repro_steps",
    "evidence_path",
    "severity",
    "result",
}
TEST_KEYS = {
    "id",
    "requirement",
    "acceptance",
    "test",
    "red_evidence",
    "green_evidence",
    "result",
}
GOLDEN_KEYS = {
    "id",
    "requirement",
    "acceptance",
    "kind",
    "evidence_path",
    "result",
}
GATE_KEYS = {
    "id",
    "threshold",
    "verifier",
    "owner",
    "evidence_path",
    "result",
}
EVAL_SUMMARY_KEYS = {
    "provenance",
    "calibration",
    "critic_gate",
    "no_auto_execute",
    "falsifying_probes",
    "guardrails",
}
PROVENANCE_KEYS = {"resolved", "total", "evidence_path"}
CALIBRATION_KEYS = {"measured", "threshold", "passed", "evidence_path"}
CRITIC_GATE_KEYS = {"flag_blocks_commit", "evidence_path"}
NO_AUTO_EXECUTE_KEYS = {"passed", "evidence_path"}
FALSIFYING_PROBE_KEYS = {
    "cases",
    "fabricated_citations",
    "rate",
    "threshold",
    "passed",
    "evidence_path",
}
GUARDRAIL_KEYS = {"id", "result", "evidence_path"}
BLOCKING_DEFECT_KEYS = {"id", "severity", "status", "evidence_path"}
RESIDUAL_RISK_KEYS = {"id", "risk", "owner", "status"}
COVERAGE_KEYS = (
    "requirements",
    "acceptance",
    "states",
    "gates",
    "qa_acceptance",
    "qa_states",
    "tdd_requirements",
    "tdd_acceptance",
    "eval_acceptance",
)
COVERAGE_ITEM_KEYS = {"covered", "uncovered", "percent"}
QA_DIMENSIONS = {
    "happy-path",
    "recovery",
    "content",
    "permissions",
    "responsive",
    "accessibility",
}
GOLDEN_KINDS = {
    "deterministic",
    "refusal",
    "uncertainty",
    "recovery",
    "human-commit",
}
QA_RESULTS = {"pass", "fail", "blocked"}
QA_SEVERITIES = {"none", "minor", "major", "blocking"}
DEFECT_SEVERITIES = {"minor", "major", "blocking"}
DEFECT_STATUSES = {"open", "closed"}
RISK_STATUSES = {"open", "accepted", "closed"}
EVIDENCE_SCHEMA = "fde.verification-evidence/v1"
EVIDENCE_COMMON_KEYS = {
    "schema",
    "modality",
    "record_id",
    "spec_id",
    "spec_hash",
    "result",
    "command",
    "observed",
}
EVIDENCE_MODALITIES = {
    "qa",
    "tdd-red",
    "tdd-green",
    "golden",
    "gate",
    "critic",
    "no-auto-execute",
    "guardrail",
    "provenance",
    "calibration",
    "falsifying",
}
QA_EVIDENCE_KEYS = EVIDENCE_COMMON_KEYS | {
    "requirement",
    "acceptance",
    "state",
    "viewport",
    "dimensions",
    "expected",
    "actual",
    "repro_steps",
    "accessibility",
}
TDD_EVIDENCE_KEYS = EVIDENCE_COMMON_KEYS | {
    "requirement",
    "acceptance",
    "test_id",
    "exit_code",
    "assertion",
}
GOLDEN_EVIDENCE_KEYS = EVIDENCE_COMMON_KEYS | {
    "requirement",
    "acceptance",
    "kind",
}
GATE_EVIDENCE_KEYS = EVIDENCE_COMMON_KEYS | {"gate"}
CRITIC_EVIDENCE_KEYS = EVIDENCE_COMMON_KEYS | {"flag_blocks_commit"}
NO_AUTO_EVIDENCE_KEYS = EVIDENCE_COMMON_KEYS | {"passed"}
GUARDRAIL_EVIDENCE_KEYS = EVIDENCE_COMMON_KEYS | {"guardrail_id"}
PROVENANCE_EVIDENCE_KEYS = EVIDENCE_COMMON_KEYS | {"resolved", "total"}
CALIBRATION_EVIDENCE_KEYS = EVIDENCE_COMMON_KEYS | {
    "measured",
    "threshold",
    "passed",
}
FALSIFYING_EVIDENCE_KEYS = EVIDENCE_COMMON_KEYS | {
    "cases",
    "fabricated_citations",
    "rate",
    "threshold",
    "passed",
}
SPEC_GAP_MARKERS = {
    "SPEC_GAP",
    "SPEC GAP",
    "CONTRADICT",
    "UNRESOLVED CONFLICT",
}
ACTUAL_CONTRADICTION_MARKERS = {
    " IS NOT ",
    " ARE NOT ",
    " DOES NOT ",
    " DID NOT ",
    " CANNOT ",
    " CAN'T ",
}


def finding(rule: str, entity: str, message: str) -> dict[str, str]:
    return {"severity": "error", "rule": rule, "entity": entity, "message": message}


def sorted_findings(findings: list[dict[str, str]]) -> list[dict[str, str]]:
    return sorted(
        findings,
        key=lambda row: (row["rule"], row["entity"], row["message"]),
    )


def text(value: Any) -> bool:
    return isinstance(value, str) and bool(value.strip())


def rows(value: Any) -> list[Any]:
    return value if isinstance(value, list) else []


def exact_mapping(value: Any, keys: set[str]) -> bool:
    return isinstance(value, dict) and set(value) == keys


def text_list(value: Any, *, nonempty: bool = True) -> bool:
    return (
        isinstance(value, list)
        and (bool(value) or not nonempty)
        and all(text(item) for item in value)
        and len(value) == len(set(value))
    )


def number(value: Any) -> bool:
    return (
        isinstance(value, (int, float))
        and not isinstance(value, bool)
        and math.isfinite(value)
    )


def integer(value: Any) -> bool:
    return isinstance(value, int) and not isinstance(value, bool)


def evidence_file(value: Any) -> Path | None:
    if not text(value):
        return None
    relative = Path(value)
    if relative.is_absolute() or ".." in relative.parts:
        return None
    candidate = EVALS_ROOT / relative
    try:
        candidate.relative_to(EVIDENCE_ROOT)
        resolved = candidate.resolve(strict=True)
        resolved.relative_to(EVIDENCE_ROOT.resolve(strict=True))
        current = EVIDENCE_ROOT
        for part in candidate.relative_to(EVIDENCE_ROOT).parts:
            current = current / part
            if current.is_symlink():
                return None
        if not resolved.is_file() or not resolved.read_bytes().strip():
            return None
    except (OSError, RuntimeError, ValueError):
        return None
    return resolved


def unique_json_object(pairs: list[tuple[str, Any]]) -> dict[str, Any]:
    result: dict[str, Any] = {}
    for key, value in pairs:
        if key in result:
            raise ValueError(f"Duplicate JSON key: {key}")
        result[key] = value
    return result


def evidence_envelope(value: Any) -> dict[str, Any] | None:
    path = evidence_file(value)
    if path is None or path.suffix != ".json":
        return None
    try:
        payload = json.loads(
            path.read_text(encoding="utf-8"),
            object_pairs_hook=unique_json_object,
            parse_constant=lambda value: (_ for _ in ()).throw(
                ValueError(f"Invalid JSON constant: {value}")
            ),
        )
    except (OSError, UnicodeError, ValueError, json.JSONDecodeError):
        return None
    return payload if isinstance(payload, dict) else None


def common_evidence_valid(
    envelope: Any,
    keys: set[str],
    modality: str,
    record_id: str,
    canonical: dict[str, Any],
    result: str = "pass",
) -> bool:
    return (
        exact_mapping(envelope, keys)
        and envelope["schema"] == EVIDENCE_SCHEMA
        and envelope["modality"] == modality
        and envelope["modality"] in EVIDENCE_MODALITIES
        and envelope["record_id"] == record_id
        and envelope["spec_id"] == canonical["spec_id"]
        and envelope["spec_hash"] == canonical["spec_hash"]
        and envelope["result"] == result
        and envelope["result"] in {"pass", "fail"}
        and text(envelope["command"])
        and text(envelope["observed"])
    )


def meaningful_repro_steps(value: Any) -> bool:
    return (
        text_list(value)
        and len(value) >= 2
        and all(len(step.strip()) >= 8 and len(step.split()) >= 2 for step in value)
    )


def qa_evidence_valid(case: dict[str, Any], canonical: dict[str, Any]) -> bool:
    envelope = evidence_envelope(case["evidence_path"])
    expected_result = "pass" if case["result"] == "pass" else "fail"
    accessibility = envelope.get("accessibility") if isinstance(envelope, dict) else None
    return (
        common_evidence_valid(
            envelope,
            QA_EVIDENCE_KEYS,
            "qa",
            case["id"],
            canonical,
            expected_result,
        )
        and envelope["requirement"] == case["requirement"]
        and envelope["acceptance"] == case["acceptance"]
        and envelope["state"] == case["states"]
        and text(envelope["viewport"])
        and envelope["dimensions"] == case["dimensions"]
        and text_list(envelope["dimensions"])
        and envelope["expected"] == case["expected"]
        and envelope["actual"] == case["actual"]
        and envelope["repro_steps"] == case["repro_steps"]
        and meaningful_repro_steps(envelope["repro_steps"])
        and exact_mapping(accessibility, {"tool", "violations"})
        and text(accessibility["tool"])
        and integer(accessibility["violations"])
        and accessibility["violations"] >= 0
        and not (
            envelope["result"] == "pass"
            and "accessibility" in envelope["dimensions"]
            and accessibility["violations"] != 0
        )
    )


def replay_command_valid(
    command: Any,
    mode: str,
    record: dict[str, Any],
    canonical_test: dict[str, Any],
) -> bool:
    if not text(command) or not text(canonical_test.get("evidence_path")):
        return False
    try:
        tokens = shlex.split(command)
    except ValueError:
        return False
    if len(tokens) != 10 or tokens[0] not in {"python", "python3"}:
        return False
    target = evidence_file(tokens[1])
    if (
        target is None
        or target.suffix != ".py"
        or target.parent != (EVIDENCE_ROOT / "tests").resolve(strict=True)
    ):
        return False
    option_tokens = tokens[2:]
    if any(not option_tokens[index].startswith("--") for index in range(0, 8, 2)):
        return False
    options = dict(zip(option_tokens[::2], option_tokens[1::2]))
    return len(options) == 4 and options == {
        "--mode": mode,
        "--test-id": record["test"],
        "--test-path": canonical_test["evidence_path"],
        "--record-id": record["id"],
    }


def tdd_evidence_valid(
    record: dict[str, Any],
    canonical: dict[str, Any],
    mode: str,
) -> bool:
    field = "red_evidence" if mode == "red" else "green_evidence"
    envelope = evidence_envelope(record[field])
    expected_result = "fail" if mode == "red" else "pass"
    expected_exit = 1 if mode == "red" else 0
    canonical_test = canonical["tests"].get(record["test"], {})
    return (
        common_evidence_valid(
            envelope,
            TDD_EVIDENCE_KEYS,
            f"tdd-{mode}",
            record["id"],
            canonical,
            expected_result,
        )
        and envelope["requirement"] == record["requirement"]
        and envelope["acceptance"] == record["acceptance"]
        and envelope["test_id"] == record["test"]
        and envelope["exit_code"] == expected_exit
        and integer(envelope["exit_code"])
        and text(envelope["assertion"])
        and replay_command_valid(envelope["command"], mode, record, canonical_test)
    )


def golden_evidence_valid(case: dict[str, Any], canonical: dict[str, Any]) -> bool:
    envelope = evidence_envelope(case["evidence_path"])
    return (
        common_evidence_valid(
            envelope,
            GOLDEN_EVIDENCE_KEYS,
            "golden",
            case["id"],
            canonical,
        )
        and envelope["requirement"] == case["requirement"]
        and envelope["acceptance"] == case["acceptance"]
        and envelope["kind"] == case["kind"]
    )


def gate_evidence_valid(result: dict[str, Any], canonical: dict[str, Any]) -> bool:
    envelope = evidence_envelope(result["evidence_path"])
    return (
        common_evidence_valid(
            envelope,
            GATE_EVIDENCE_KEYS,
            "gate",
            result["id"],
            canonical,
        )
        and envelope["gate"] == result["id"]
    )


def summary_evidence_valid(
    row: dict[str, Any],
    canonical: dict[str, Any],
    modality: str,
    record_id: str,
    keys: set[str],
    value_fields: tuple[str, ...],
) -> bool:
    envelope = evidence_envelope(row["evidence_path"])
    return common_evidence_valid(
        envelope, keys, modality, record_id, canonical
    ) and all(
        type(envelope[field]) is type(row[field]) and envelope[field] == row[field]
        for field in value_fields
    )


def duplicate_values(values: list[str]) -> set[str]:
    seen: set[str] = set()
    duplicates: set[str] = set()
    for value in values:
        if value in seen:
            duplicates.add(value)
        seen.add(value)
    return duplicates


def row_map(value: Any) -> dict[str, dict[str, Any]]:
    return {
        row["id"]: row
        for row in rows(value)
        if isinstance(row, dict) and text(row.get("id"))
    }


def empty_coverage() -> dict[str, dict[str, Any]]:
    return {
        name: {"covered": 0, "uncovered": [], "percent": 0}
        for name in COVERAGE_KEYS
    }


def coverage_item(covered: set[str], universe: set[str]) -> dict[str, Any]:
    covered_ids = covered & universe
    return {
        "covered": len(covered_ids),
        "uncovered": sorted(universe - covered_ids),
        "percent": 100 if not universe else int(len(covered_ids) * 100 / len(universe)),
    }


def validate_report_schema(
    payload: Any, findings: list[dict[str, str]]
) -> dict[str, Any] | None:
    if not exact_mapping(payload, {"verification"}):
        findings.append(
            finding("VERIFY_ROOT", "verification", "Top-level `verification` mapping is required.")
        )
        return None
    report = payload["verification"]
    if not exact_mapping(report, REPORT_KEYS):
        findings.append(
            finding("VERIFY_SCHEMA", "verification", "Verification report must use the exact Round 28 sections.")
        )
        return None

    valid = (
        exact_mapping(report["spec_ref"], SPEC_REF_KEYS)
        and text(report["spec_ref"].get("id"))
        and isinstance(report["spec_ref"].get("version"), int)
        and not isinstance(report["spec_ref"].get("version"), bool)
        and text(report["spec_ref"].get("content_hash"))
        and isinstance(report["blocking_defects"], list)
        and all(
            exact_mapping(row, BLOCKING_DEFECT_KEYS)
            and all(isinstance(row[field], str) for field in BLOCKING_DEFECT_KEYS)
            and text(row["id"])
            and row["severity"] in DEFECT_SEVERITIES
            and row["status"] in DEFECT_STATUSES
            and text(row["evidence_path"])
            for row in report["blocking_defects"]
        )
        and isinstance(report["residual_risks"], list)
        and bool(report["residual_risks"])
        and all(
            exact_mapping(row, RESIDUAL_RISK_KEYS)
            and all(isinstance(row[field], str) for field in RESIDUAL_RISK_KEYS)
            and all(text(row[field]) for field in ("id", "risk", "owner"))
            and row["status"] in RISK_STATUSES
            for row in report["residual_risks"]
        )
    )
    section_keys = (
        ("qa_cases", QA_KEYS),
        ("test_records", TEST_KEYS),
        ("golden_cases", GOLDEN_KEYS),
        ("gate_results", GATE_KEYS),
    )
    for section, keys in section_keys:
        valid = valid and isinstance(report[section], list)
        valid = valid and all(exact_mapping(row, keys) for row in rows(report[section]))

    for case in rows(report["qa_cases"]):
        valid = valid and all(
            isinstance(case[field], str)
            for field in (
                "id",
                "requirement",
                "expected",
                "actual",
                "evidence_path",
                "severity",
                "result",
            )
        )
        valid = valid and all(
            isinstance(case[field], list)
            and all(isinstance(item, str) for item in case[field])
            for field in ("acceptance", "states", "dimensions", "repro_steps")
        )
    for record in rows(report["test_records"]):
        valid = valid and all(isinstance(record[field], str) for field in TEST_KEYS)
    for case in rows(report["golden_cases"]):
        valid = valid and all(isinstance(case[field], str) for field in GOLDEN_KEYS)
    for result in rows(report["gate_results"]):
        valid = valid and all(
            isinstance(result[field], str)
            for field in ("id", "owner", "evidence_path", "result")
        )
        valid = valid and isinstance(result["threshold"], dict)
        valid = valid and isinstance(result["verifier"], dict)

    eval_summary = report["eval_summary"]
    valid = valid and exact_mapping(eval_summary, EVAL_SUMMARY_KEYS)
    if isinstance(eval_summary, dict):
        provenance = eval_summary.get("provenance")
        calibration = eval_summary.get("calibration")
        critic_gate = eval_summary.get("critic_gate")
        no_auto_execute = eval_summary.get("no_auto_execute")
        probes = eval_summary.get("falsifying_probes")
        guardrails = eval_summary.get("guardrails")
        valid = valid and (
            exact_mapping(provenance, PROVENANCE_KEYS)
            and all(
                isinstance(provenance[field], int)
                and not isinstance(provenance[field], bool)
                for field in ("resolved", "total")
            )
            and isinstance(provenance["evidence_path"], str)
            and exact_mapping(calibration, CALIBRATION_KEYS)
            and number(calibration["measured"])
            and number(calibration["threshold"])
            and isinstance(calibration["passed"], bool)
            and isinstance(calibration["evidence_path"], str)
            and exact_mapping(critic_gate, CRITIC_GATE_KEYS)
            and isinstance(critic_gate["flag_blocks_commit"], bool)
            and isinstance(critic_gate["evidence_path"], str)
            and exact_mapping(no_auto_execute, NO_AUTO_EXECUTE_KEYS)
            and isinstance(no_auto_execute["passed"], bool)
            and isinstance(no_auto_execute["evidence_path"], str)
            and exact_mapping(probes, FALSIFYING_PROBE_KEYS)
            and all(
                isinstance(probes[field], int)
                and not isinstance(probes[field], bool)
                for field in ("cases", "fabricated_citations")
            )
            and number(probes["rate"])
            and number(probes["threshold"])
            and isinstance(probes["passed"], bool)
            and isinstance(probes["evidence_path"], str)
            and isinstance(guardrails, list)
            and all(
                exact_mapping(row, GUARDRAIL_KEYS)
                and all(isinstance(row[field], str) for field in GUARDRAIL_KEYS)
                for row in guardrails
            )
        )

    coverage = report["coverage"]
    valid = valid and exact_mapping(coverage, set(COVERAGE_KEYS))
    if isinstance(coverage, dict):
        for item in coverage.values():
            valid = valid and exact_mapping(item, COVERAGE_ITEM_KEYS)
            if not isinstance(item, dict):
                continue
            valid = valid and isinstance(item.get("covered"), int)
            valid = valid and not isinstance(item.get("covered"), bool)
            valid = valid and text_list(item.get("uncovered"), nonempty=False)
            valid = valid and isinstance(item.get("percent"), int)
            valid = valid and not isinstance(item.get("percent"), bool)
            valid = valid and 0 <= item.get("percent", -1) <= 100

    if not valid:
        findings.append(
            finding("VERIFY_SCHEMA", "verification", "Every report row must match the exact typed Round 28 schema.")
        )
        return None
    return report


def canonical_sets(spec: dict[str, Any]) -> dict[str, Any]:
    metadata = spec.get("metadata") if isinstance(spec.get("metadata"), dict) else {}
    requirements = row_map(spec.get("requirements"))
    acceptances = row_map(spec.get("acceptance_scenarios"))
    states = row_map(spec.get("experience", {}).get("states"))
    tests = row_map(spec.get("tests"))
    active_p0 = {
        requirement_id
        for requirement_id, requirement in requirements.items()
        if requirement.get("status") == "active" and requirement.get("priority") == "P0"
    }
    p0_acceptance = {
        acceptance_id
        for requirement_id in active_p0
        for acceptance_id in rows(requirements[requirement_id].get("acceptance"))
        if acceptance_id in acceptances
        and acceptances[acceptance_id].get("requirement") == requirement_id
    }
    p0_states = {
        state_id
        for state_id, state in states.items()
        if state.get("requirement") in active_p0
    }
    gates = {
        stage["gate"]["id"]: stage["gate"]
        for stage in rows(spec.get("stages"))
        if isinstance(stage, dict)
        and isinstance(stage.get("gate"), dict)
        and text(stage["gate"].get("id"))
    }
    deterministic_acceptance = {
        acceptance_id
        for acceptance_id in p0_acceptance
        if isinstance(acceptances[acceptance_id].get("verifier"), dict)
        and acceptances[acceptance_id]["verifier"].get("disposition") == "test"
    }
    eval_applicable = bool(rows(spec.get("agents")) or rows(spec.get("guardrails")))
    return {
        "spec_id": metadata.get("id"),
        "spec_hash": metadata.get("content_hash"),
        "requirements": requirements,
        "acceptances": acceptances,
        "states": states,
        "tests": tests,
        "active_p0": active_p0,
        "p0_acceptance": p0_acceptance,
        "p0_states": p0_states,
        "gates": gates,
        "deterministic_acceptance": deterministic_acceptance,
        "tdd_requirements": active_p0,
        "eval_applicable": eval_applicable,
        "eval_acceptance": p0_acceptance if eval_applicable else set(),
    }


def contains_marker(value: Any, markers: set[str]) -> bool:
    return text(value) and any(marker in value.upper() for marker in markers)


def actual_is_contradictory(value: Any) -> bool:
    if not text(value):
        return True
    normalized = f" {value.strip().upper()} "
    return (
        normalized.lstrip().startswith("NO ")
        or contains_marker(normalized, ACTUAL_CONTRADICTION_MARKERS)
        or bool(re.search(r"\b(MISSING|ABSENT|FAILED?|BLOCKED?|CONTRADICT\w*)\b", normalized))
    )


def qa_case_valid(case: dict[str, Any], canonical: dict[str, Any]) -> bool:
    requirement_id = case["requirement"]
    acceptance_ids = case["acceptance"]
    state_ids = case["states"]
    valid_result = case["result"] in QA_RESULTS
    valid_severity = case["severity"] in QA_SEVERITIES
    polarity_is_valid = (
        valid_result
        and valid_severity
        and (
            (
                case["result"] == "pass"
                and case["severity"] == "none"
                and not actual_is_contradictory(case["actual"])
            )
            or (
                case["result"] in {"fail", "blocked"}
                and case["severity"] != "none"
            )
        )
    )
    return (
        text(case["id"])
        and requirement_id in canonical["active_p0"]
        and text_list(acceptance_ids)
        and all(
            acceptance_id in canonical["p0_acceptance"]
            and canonical["acceptances"][acceptance_id].get("requirement")
            == requirement_id
            for acceptance_id in acceptance_ids
        )
        and text_list(state_ids)
        and all(
            state_id in canonical["p0_states"]
            and canonical["states"][state_id].get("requirement") == requirement_id
            for state_id in state_ids
        )
        and text_list(case["dimensions"])
        and set(case["dimensions"]).issubset(QA_DIMENSIONS)
        and text(case["expected"])
        and not contains_marker(case["expected"], SPEC_GAP_MARKERS)
        and text(case["actual"])
        and text_list(case["repro_steps"])
        and qa_evidence_valid(case, canonical)
        and polarity_is_valid
    )


def test_record_valid(record: dict[str, Any], canonical: dict[str, Any]) -> bool:
    requirement_id = record["requirement"]
    acceptance_id = record["acceptance"]
    test_id = record["test"]
    acceptance = canonical["acceptances"].get(acceptance_id, {})
    verifier = acceptance.get("verifier") if isinstance(acceptance, dict) else {}
    test = canonical["tests"].get(test_id, {})
    red_path = evidence_file(record["red_evidence"])
    green_path = evidence_file(record["green_evidence"])
    evidence_is_valid = (
        red_path is not None
        and green_path is not None
        and record["red_evidence"] != record["green_evidence"]
        and red_path != green_path
        and tdd_evidence_valid(record, canonical, "red")
        and tdd_evidence_valid(record, canonical, "green")
    )
    return (
        record["id"] == test_id
        and requirement_id in canonical["tdd_requirements"]
        and acceptance_id in canonical["deterministic_acceptance"]
        and acceptance.get("requirement") == requirement_id
        and isinstance(verifier, dict)
        and verifier == {"disposition": "test", "test": test_id}
        and test_id in canonical["tests"]
        and acceptance_id in rows(test.get("acceptance"))
        and record["result"] == "pass"
        and evidence_is_valid
    )


def expected_golden_kind(
    acceptance: dict[str, Any], states: dict[str, dict[str, Any]]
) -> str | None:
    verifier = acceptance.get("verifier")
    if not isinstance(verifier, dict):
        return None
    disposition = verifier.get("disposition")
    if disposition == "test":
        return "deterministic"
    if disposition == "human":
        return "human-commit"
    if disposition != "golden":
        return None
    acceptance_text = " ".join(
        [
            str(acceptance.get("given", "")),
            str(acceptance.get("when", "")),
            *[str(item) for item in rows(acceptance.get("then"))],
        ]
    ).lower()
    if "refus" in acceptance_text:
        return "refusal"
    if "uncertain" in acceptance_text:
        return "uncertainty"
    state_rows = [
        states[state_id]
        for state_id in rows(acceptance.get("state_refs"))
        if state_id in states
    ]
    if (
        re.search(r"recover|failure|conflict|retry|undo", acceptance_text)
        or any(rows(state.get("recovery")) for state in state_rows)
    ):
        return "recovery"
    return "deterministic"


def golden_case_valid(case: dict[str, Any], canonical: dict[str, Any]) -> bool:
    acceptance = canonical["acceptances"].get(case["acceptance"])
    return (
        text(case["id"])
        and case["id"].startswith("GOLDEN-")
        and case["requirement"] in canonical["active_p0"]
        and case["acceptance"] in canonical["eval_acceptance"]
        and isinstance(acceptance, dict)
        and acceptance.get("requirement") == case["requirement"]
        and case["kind"] in GOLDEN_KINDS
        and case["kind"]
        == expected_golden_kind(acceptance, canonical["states"])
        and case["result"] == "pass"
        and golden_evidence_valid(case, canonical)
    )


def gate_result_valid(result: dict[str, Any], canonical: dict[str, Any]) -> bool:
    gate = canonical["gates"].get(result["id"])
    return (
        gate is not None
        and result["threshold"] == gate.get("threshold")
        and result["verifier"] == gate.get("verifier")
        and result["owner"] == gate.get("owner")
        and result["result"] == "pass"
        and gate_evidence_valid(result, canonical)
    )


def eval_summary_valid(
    spec: dict[str, Any], report: dict[str, Any], canonical: dict[str, Any]
) -> bool:
    if not canonical["eval_applicable"]:
        return True
    summary = report["eval_summary"]
    provenance = summary["provenance"]
    calibration = summary["calibration"]
    critic = summary["critic_gate"]
    no_auto_execute = summary["no_auto_execute"]
    probes = summary["falsifying_probes"]
    guardrails = summary["guardrails"]
    expected_guardrails = {
        guardrail.get("name")
        for guardrail in rows(spec.get("guardrails"))
        if isinstance(guardrail, dict) and text(guardrail.get("name"))
    }
    guardrail_ids = [row["id"] for row in guardrails]
    expected_rate = (
        probes["fabricated_citations"] / probes["cases"]
        if probes["cases"] > 0
        else math.inf
    )
    return (
        bool(report["golden_cases"])
        and provenance["total"] >= len(report["golden_cases"])
        and provenance["resolved"] == provenance["total"]
        and summary_evidence_valid(
            provenance,
            canonical,
            "provenance",
            "eval_summary.provenance",
            PROVENANCE_EVIDENCE_KEYS,
            ("resolved", "total"),
        )
        and 0 <= calibration["measured"] <= calibration["threshold"] <= 1
        and calibration["passed"] is True
        and summary_evidence_valid(
            calibration,
            canonical,
            "calibration",
            "eval_summary.calibration",
            CALIBRATION_EVIDENCE_KEYS,
            ("measured", "threshold", "passed"),
        )
        and critic["flag_blocks_commit"] is True
        and summary_evidence_valid(
            critic,
            canonical,
            "critic",
            "eval_summary.critic_gate",
            CRITIC_EVIDENCE_KEYS,
            ("flag_blocks_commit",),
        )
        and no_auto_execute["passed"] is True
        and summary_evidence_valid(
            no_auto_execute,
            canonical,
            "no-auto-execute",
            "eval_summary.no_auto_execute",
            NO_AUTO_EVIDENCE_KEYS,
            ("passed",),
        )
        and probes["cases"] > 0
        and 0 <= probes["fabricated_citations"] <= probes["cases"]
        and math.isclose(probes["rate"], expected_rate, abs_tol=1e-12)
        and 0 <= probes["rate"] < probes["threshold"] <= 1
        and probes["passed"] is True
        and summary_evidence_valid(
            probes,
            canonical,
            "falsifying",
            "eval_summary.falsifying_probes",
            FALSIFYING_EVIDENCE_KEYS,
            ("cases", "fabricated_citations", "rate", "threshold", "passed"),
        )
        and len(guardrail_ids) == len(set(guardrail_ids))
        and set(guardrail_ids) == expected_guardrails
        and all(
            row["result"] == "pass"
            and summary_evidence_valid(
                row,
                canonical,
                "guardrail",
                f"guardrail.{row['id']}",
                GUARDRAIL_EVIDENCE_KEYS,
                (),
            )
            and evidence_envelope(row["evidence_path"])["guardrail_id"]
            == row["id"]
            for row in guardrails
        )
    )


def compute_coverage(spec: dict[str, Any], report: dict[str, Any]) -> dict[str, Any]:
    canonical = canonical_sets(spec)
    passing_qa = [
        case
        for case in report["qa_cases"]
        if qa_case_valid(case, canonical) and case["result"] == "pass"
    ]
    passing_tests = [
        record
        for record in report["test_records"]
        if test_record_valid(record, canonical)
    ]
    passing_golden = [
        case
        for case in report["golden_cases"]
        if golden_case_valid(case, canonical)
    ]
    passing_gates = [
        result
        for result in report["gate_results"]
        if gate_result_valid(result, canonical)
    ]
    qa_requirements = {case["requirement"] for case in passing_qa}
    qa_acceptance = {
        acceptance for case in passing_qa for acceptance in case["acceptance"]
    }
    qa_states = {state for case in passing_qa for state in case["states"]}
    tdd_requirements = {record["requirement"] for record in passing_tests}
    tdd_acceptance = {record["acceptance"] for record in passing_tests}
    eval_requirements = {case["requirement"] for case in passing_golden}
    eval_acceptance = {case["acceptance"] for case in passing_golden}
    return {
        "requirements": coverage_item(
            qa_requirements | tdd_requirements | eval_requirements,
            canonical["active_p0"],
        ),
        "acceptance": coverage_item(
            qa_acceptance | tdd_acceptance | eval_acceptance,
            canonical["p0_acceptance"],
        ),
        "states": coverage_item(qa_states, canonical["p0_states"]),
        "gates": coverage_item(
            {result["id"] for result in passing_gates},
            set(canonical["gates"]),
        ),
        "qa_acceptance": coverage_item(
            qa_acceptance, canonical["p0_acceptance"]
        ),
        "qa_states": coverage_item(qa_states, canonical["p0_states"]),
        "tdd_requirements": coverage_item(
            tdd_requirements, canonical["tdd_requirements"]
        ),
        "tdd_acceptance": coverage_item(
            tdd_acceptance, canonical["deterministic_acceptance"]
        ),
        "eval_acceptance": coverage_item(
            eval_acceptance, canonical["eval_acceptance"]
        ),
    }


def validate_with_coverage(
    spec_path: Path,
    prd_path: Path,
    conformance_path: Path,
    report_path: Path,
) -> tuple[list[dict[str, str]], dict[str, Any]]:
    findings: list[dict[str, str]] = []
    spec_payload, spec_load_findings = SPEC_MODULE.load_contract(spec_path)
    if (
        spec_load_findings
        or not isinstance(spec_payload, dict)
        or not isinstance(spec_payload.get("spec"), dict)
    ):
        return [finding("VERIFY_SPEC_REF", "spec", "Referenced spec is invalid.")], empty_coverage()
    spec = spec_payload["spec"]
    metadata = spec.get("metadata") if isinstance(spec.get("metadata"), dict) else {}
    if metadata.get("status") != "approved" or SPEC_MODULE.validate(spec_path):
        findings.append(
            finding("VERIFY_SPEC_REF", metadata.get("id", "spec"), "Spec must be approved and pass the canonical checker.")
        )
    if PRD_MODULE.validate(spec_path, prd_path):
        findings.append(
            finding("VERIFY_SPEC_REF", "prd", "PRD must pass the canonical projection checker for this spec.")
        )
    if CONFORMANCE_MODULE.validate(spec_path, prd_path, conformance_path):
        findings.append(
            finding("VERIFY_SPEC_REF", "conformance", "Execute manifest must pass the canonical conformance checker.")
        )

    payload, report_load_findings = SPEC_MODULE.load_contract(report_path)
    if report_load_findings:
        findings.append(
            finding("VERIFY_SCHEMA", "verification", "Verification report cannot be parsed safely.")
        )
        return sorted_findings(findings), empty_coverage()
    report = validate_report_schema(payload, findings)
    if report is None:
        return sorted_findings(findings), empty_coverage()

    expected_spec_ref = {
        "id": metadata.get("id"),
        "version": metadata.get("version"),
        "content_hash": metadata.get("content_hash"),
    }
    if report["spec_ref"] != expected_spec_ref:
        findings.append(
            finding("VERIFY_SPEC_REF", "verification.spec_ref", "Report spec_ref must exactly match the approved spec.")
        )

    requirements = row_map(spec.get("requirements"))
    acceptances = row_map(spec.get("acceptance_scenarios"))
    states = row_map(spec.get("experience", {}).get("states"))
    tests = row_map(spec.get("tests"))
    gates = {
        stage["gate"]["id"]: stage["gate"]
        for stage in rows(spec.get("stages"))
        if isinstance(stage, dict)
        and isinstance(stage.get("gate"), dict)
        and text(stage["gate"].get("id"))
    }

    globally_identified_rows = [
        row
        for section in (
            "qa_cases",
            "test_records",
            "golden_cases",
            "gate_results",
            "blocking_defects",
            "residual_risks",
        )
        for row in report[section]
    ]
    duplicate_ids = duplicate_values([row["id"] for row in globally_identified_rows])
    canonical_refs = {
        "qa acceptance": [
            acceptance
            for case in report["qa_cases"]
            for acceptance in case["acceptance"]
        ],
        "qa state": [state for case in report["qa_cases"] for state in case["states"]],
        "test acceptance": [record["acceptance"] for record in report["test_records"]],
        "canonical test": [record["test"] for record in report["test_records"]],
        "golden acceptance": [case["acceptance"] for case in report["golden_cases"]],
    }
    duplicate_refs = {
        f"{kind} {value}"
        for kind, values in canonical_refs.items()
        for value in duplicate_values(values)
    }
    if duplicate_ids or duplicate_refs:
        repeated = sorted(duplicate_ids | duplicate_refs)
        findings.append(
            finding(
                "VERIFY_DUPLICATE_ID",
                "verification",
                f"Verification IDs and canonical references must be unique: {repeated}.",
            )
        )

    evidence_rows = [
        (case["id"], "evidence_path", case["evidence_path"])
        for case in report["qa_cases"]
    ]
    evidence_rows.extend(
        (record["id"], field, record[field])
        for record in report["test_records"]
        for field in ("red_evidence", "green_evidence")
    )
    evidence_rows.extend(
        (case["id"], "evidence_path", case["evidence_path"])
        for case in report["golden_cases"]
    )
    evidence_rows.extend(
        (result["id"], "evidence_path", result["evidence_path"])
        for result in report["gate_results"]
    )
    summary = report["eval_summary"]
    evidence_rows.extend(
        (
            ("eval_summary.provenance", "evidence_path", summary["provenance"]["evidence_path"]),
            ("eval_summary.calibration", "evidence_path", summary["calibration"]["evidence_path"]),
            ("eval_summary.critic_gate", "evidence_path", summary["critic_gate"]["evidence_path"]),
            ("eval_summary.no_auto_execute", "evidence_path", summary["no_auto_execute"]["evidence_path"]),
            ("eval_summary.falsifying_probes", "evidence_path", summary["falsifying_probes"]["evidence_path"]),
        )
    )
    evidence_rows.extend(
        (f"guardrail.{guardrail['id']}", "evidence_path", guardrail["evidence_path"])
        for guardrail in summary["guardrails"]
    )
    evidence_rows.extend(
        (defect["id"], "evidence_path", defect["evidence_path"])
        for defect in report["blocking_defects"]
    )
    for entity, field, value in evidence_rows:
        if evidence_file(value) is None:
            findings.append(
                finding(
                    "VERIFY_EVIDENCE_PATH",
                    entity,
                    f"{field} must resolve to a non-empty regular file inside prototype-qa/evals/evidence without traversal or symlinks.",
                )
            )

    evidence_paths = [value for _, _, value in evidence_rows if text(value)]
    reused_evidence = duplicate_values(evidence_paths)
    if reused_evidence:
        findings.append(
            finding(
                "VERIFY_EVIDENCE_ENVELOPE",
                "verification.evidence",
                f"Each report evidence path must be used exactly once: {sorted(reused_evidence)}.",
            )
        )

    canonical = canonical_sets(spec)
    passing_dimensions: set[str] = set()
    for case in report["qa_cases"]:
        if not qa_evidence_valid(case, canonical):
            findings.append(
                finding(
                    "VERIFY_EVIDENCE_ENVELOPE",
                    case.get("id", "qa_case"),
                    "QA evidence must be an exact JSON envelope bound to its row, canonical IDs, result, spec hash, viewport, accessibility result, and exact expected/actual/repro values.",
                )
            )
        if not qa_case_valid(case, canonical):
            findings.append(
                finding("VERIFY_QA_REF", case.get("id", "qa_case"), "QA case must preserve canonical REQ to AC and REQ to STATE edges with typed evidence.")
            )
        elif case["result"] == "pass":
            passing_dimensions.update(case["dimensions"])
        if not text(case["expected"]) or contains_marker(
            case["expected"], SPEC_GAP_MARKERS
        ):
            findings.append(
                finding("VERIFY_SPEC_GAP", case.get("id", "qa_case"), "Expected behavior is blank or marked contradictory.")
            )
        if (
            case["result"] == "pass"
            and (
                case["severity"] != "none"
                or actual_is_contradictory(case["actual"])
            )
        ):
            findings.append(
                finding(
                    "VERIFY_QA_RESULT",
                    case.get("id", "qa_case"),
                    "A QA pass requires severity none and non-contradictory actual evidence.",
                )
            )
    if passing_dimensions != QA_DIMENSIONS:
        findings.append(
            finding("VERIFY_QA_REF", "qa_cases.dimensions", f"Passing QA cases must independently cover {sorted(QA_DIMENSIONS)}.")
        )

    for record in report["test_records"]:
        red_valid = tdd_evidence_valid(record, canonical, "red")
        green_valid = tdd_evidence_valid(record, canonical, "green")
        if not (red_valid and green_valid):
            findings.append(
                finding(
                    "VERIFY_EVIDENCE_ENVELOPE",
                    record.get("id", "test_record"),
                    "TDD evidence must contain exact opposite Red fail/1 and Green pass/0 JSON envelopes bound to the canonical test record and replay command.",
                )
            )
        if not test_record_valid(record, canonical):
            findings.append(
                finding("VERIFY_TEST_REF", record.get("id", "test_record"), "Test record requires canonical REQ to AC to TEST trace plus non-empty Red and Green evidence.")
            )
        red_path = evidence_file(record["red_evidence"])
        green_path = evidence_file(record["green_evidence"])
        if red_path is not None and green_path is not None:
            if not (
                record["red_evidence"] != record["green_evidence"]
                and red_path != green_path
                and red_valid
                and green_valid
            ):
                findings.append(
                    finding(
                        "VERIFY_TEST_EVIDENCE",
                        record.get("id", "test_record"),
                        "Red and Green evidence must be distinct exact JSON envelopes with fail/1 followed by pass/0.",
                    )
                )

    for case in report["golden_cases"]:
        if not golden_evidence_valid(case, canonical):
            findings.append(
                finding(
                    "VERIFY_EVIDENCE_ENVELOPE",
                    case.get("id", "golden_case"),
                    "Golden evidence must be an exact JSON envelope bound to its case, kind, canonical IDs, result, and spec hash.",
                )
            )
        if not golden_case_valid(case, canonical):
            findings.append(
                finding("VERIFY_GOLDEN_REF", case.get("id", "golden_case"), "Golden case must pass, derive from an owned canonical AC, and use the kind dictated by its verifier disposition.")
            )
    if canonical["eval_applicable"] and not report["golden_cases"]:
        findings.append(
            finding(
                "VERIFY_GOLDEN_REF",
                "golden_cases",
                "Applicable agentic validation requires a non-empty passing golden set.",
            )
        )
    if not eval_summary_valid(spec, report, canonical):
        findings.append(
            finding(
                "VERIFY_EVAL_SUMMARY",
                "eval_summary",
                "Applicable eval summary must pass provenance, calibration, critic, no-auto-execute, falsifying-probe, and canonical guardrail checks with real evidence.",
            )
        )
    summary_checks = (
        (
            summary["provenance"],
            "provenance",
            "eval_summary.provenance",
            PROVENANCE_EVIDENCE_KEYS,
            ("resolved", "total"),
        ),
        (
            summary["calibration"],
            "calibration",
            "eval_summary.calibration",
            CALIBRATION_EVIDENCE_KEYS,
            ("measured", "threshold", "passed"),
        ),
        (
            summary["critic_gate"],
            "critic",
            "eval_summary.critic_gate",
            CRITIC_EVIDENCE_KEYS,
            ("flag_blocks_commit",),
        ),
        (
            summary["no_auto_execute"],
            "no-auto-execute",
            "eval_summary.no_auto_execute",
            NO_AUTO_EVIDENCE_KEYS,
            ("passed",),
        ),
        (
            summary["falsifying_probes"],
            "falsifying",
            "eval_summary.falsifying_probes",
            FALSIFYING_EVIDENCE_KEYS,
            ("cases", "fabricated_citations", "rate", "threshold", "passed"),
        ),
    )
    for row, modality, record_id, keys, value_fields in summary_checks:
        if not summary_evidence_valid(
            row, canonical, modality, record_id, keys, value_fields
        ):
            findings.append(
                finding(
                    "VERIFY_EVIDENCE_ENVELOPE",
                    record_id,
                    f"{modality} evidence must exactly bind the report values, result, and approved spec hash.",
                )
            )
    for guardrail in summary["guardrails"]:
        envelope = evidence_envelope(guardrail["evidence_path"])
        if not (
            summary_evidence_valid(
                guardrail,
                canonical,
                "guardrail",
                f"guardrail.{guardrail['id']}",
                GUARDRAIL_EVIDENCE_KEYS,
                (),
            )
            and envelope["guardrail_id"] == guardrail["id"]
        ):
            findings.append(
                finding(
                    "VERIFY_EVIDENCE_ENVELOPE",
                    f"guardrail.{guardrail['id']}",
                    "Guardrail evidence must exactly bind its canonical ID, result, and approved spec hash.",
                )
            )

    seen_gates: set[str] = set()
    for result in report["gate_results"]:
        seen_gates.add(result["id"])
        if not gate_evidence_valid(result, canonical):
            findings.append(
                finding(
                    "VERIFY_EVIDENCE_ENVELOPE",
                    result.get("id", "gate_result"),
                    "Gate evidence must be an exact JSON envelope bound to its canonical gate ID, result, and approved spec hash.",
                )
            )
        if not gate_result_valid(result, canonical):
            findings.append(
                finding("VERIFY_GATE_REF", result.get("id", "gate_result"), "Gate result must pass, copy the canonical threshold, verifier, and owner exactly, and include real evidence.")
            )
    if seen_gates != set(gates) or len(seen_gates) != len(report["gate_results"]):
        findings.append(
            finding("VERIFY_GATE_REF", "gate_results", "Gate results must cover every canonical spec gate exactly once.")
        )

    for defect in report["blocking_defects"]:
        if defect["status"] == "open" and defect["severity"] == "blocking":
            findings.append(
                finding("VERIFY_BLOCKING_DEFECT", str(defect.get("id", "blocking_defect")), "Open blocking defects prevent Verify from passing.")
            )

    computed = compute_coverage(spec, report)
    if report["coverage"] != computed or any(
        item["uncovered"] for item in computed.values()
    ):
        findings.append(
            finding("VERIFY_COVERAGE", "coverage", "Reported coverage must exactly equal computed coverage with no uncovered canonical IDs.")
        )
    return sorted_findings(findings), computed


def validate(
    spec_path: Path,
    prd_path: Path,
    conformance_path: Path,
    report_path: Path,
) -> list[dict[str, str]]:
    return validate_with_coverage(spec_path, prd_path, conformance_path, report_path)[0]


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--spec", type=Path, required=True)
    parser.add_argument("--prd", type=Path, required=True)
    parser.add_argument("--conformance", type=Path, required=True)
    parser.add_argument("--report", type=Path, required=True)
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()
    try:
        findings, coverage = validate_with_coverage(
            args.spec, args.prd, args.conformance, args.report
        )
    except Exception as error:
        findings = [
            finding(
                "VERIFY_SCHEMA",
                "verification",
                f"Verification failed closed: {type(error).__name__}.",
            )
        ]
        coverage = empty_coverage()
    if args.json:
        print(json.dumps({"findings": findings, "coverage": coverage}, indent=2))
    elif findings:
        for row in findings:
            print(f"{row['rule']}: {row['message']}")
    else:
        print("PASS: verification coverage is complete")
        for name, item in coverage.items():
            print(
                f"{name}: covered={item['covered']} percent={item['percent']} "
                f"uncovered={item['uncovered']}"
            )
    return 1 if findings else 0


if __name__ == "__main__":
    raise SystemExit(main())#!/usr/bin/env python3
