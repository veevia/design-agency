#!/usr/bin/env python3
"""Validate a frozen FDE framework handoff against canonical upstream contracts."""
from __future__ import annotations

import argparse
from datetime import date
import hashlib
import importlib.util
import json
import re
import sys
from pathlib import Path
from typing import Any, Callable


SKILL_ROOT = Path(__file__).resolve().parents[1]
SKILLS_ROOT = SKILL_ROOT.parent


def find_repo_root(start: Path) -> Path:
    for candidate in (start, *start.parents):
        if (candidate / ".git").exists():
            return candidate
    raise RuntimeError(f"Cannot find repository root from {start}")


REPO_ROOT = find_repo_root(SKILL_ROOT)
SPEC_CHECKER = SKILLS_ROOT / "spec-driven-development" / "scripts" / "check_spec_contract.py"
PRD_CHECKER = SKILLS_ROOT / "prd-author" / "scripts" / "check_prd_projection.py"
CONFORMANCE_CHECKER = (
    SKILLS_ROOT / "information-architecture-designer" / "scripts" / "check_execute_conformance.py"
)
VERIFICATION_CHECKER = (
    SKILLS_ROOT / "prototype-qa" / "scripts" / "check_verification_coverage.py"
)


def load_module(name: str, path: Path):
    module_spec = importlib.util.spec_from_file_location(name, path)
    if module_spec is None or module_spec.loader is None:
        raise RuntimeError(f"Cannot load canonical checker: {path}")
    module = importlib.util.module_from_spec(module_spec)
    sys.modules[module_spec.name] = module
    module_spec.loader.exec_module(module)
    return module


SPEC_MODULE = load_module("fde_handoff_spec_checker", SPEC_CHECKER)
PRD_MODULE = load_module("fde_handoff_prd_checker", PRD_CHECKER)
CONFORMANCE_MODULE = load_module("fde_handoff_execute_checker", CONFORMANCE_CHECKER)
VERIFICATION_MODULE = load_module("fde_handoff_verify_checker", VERIFICATION_CHECKER)

CONTRACT_KEYS = {
    "metadata",
    "frozen",
    "open_items",
    "no_open_items_reason",
    "requirement_work_items",
    "acceptance_verifiers",
    "acceptance_gates",
    "target",
    "cold_start",
    "outcome",
    "decision",
}
FROZEN_KEYS = {
    "spec",
    "prd",
    "design_artifacts",
    "prototype",
    "conformance",
    "verification",
}
SPEC_REF_KEYS = {"id", "version", "content_hash", "path", "sha256"}
PATH_REF_KEYS = {"path", "sha256"}
DESIGN_ARTIFACT_KEYS = {"kind", "path", "sha256"}
DESIGN_ARTIFACT_KINDS = {
    "design-system",
    "trust-architecture",
    "design",
    "other",
}
OPEN_ITEM_KEYS = {"id", "item", "why_open", "how_to_resolve", "owner", "status"}
WORK_MAP_KEYS = {"requirement", "work_items"}
WORK_ITEM_KEYS = {"id", "path", "sha256", "owner", "status"}
ACCEPTANCE_VERIFIER_KEYS = {
    "acceptance",
    "requirement",
    "gate",
    "owner",
    "acceptance_verifier",
    "gate_verifier",
}
GATE_KEYS = {"id", "threshold", "verifier", "owner"}
VERIFIER_KEYS = {"kind", "ref"}
TARGET_KEYS = {"framework", "entry_point", "router_owner"}
COLD_START_KEYS = {
    "evidence",
    "required_inputs_present",
    "reasked_questions",
    "unresolved_blockers",
    "result",
}
OUTCOME_KEYS = {"requirement", "metric", "statement"}
DECISION_KEYS = {"light", "owner", "trigger", "expiry"}
TARGET_ENTRIES = {
    "agent-skills": {"PLAN", "BUILD"},
    "superpowers": {"writing-plans", "subagent-driven-dev"},
    "in-house": {"plan"},
}
WORK_STATUSES = {"planned", "in-progress", "done"}
OPEN_STATUSES = {"open", "resolved"}
SHA256_PATTERN = re.compile(r"[0-9a-f]{64}")
HANDOFF_ID_PATTERN = re.compile(r"HANDOFF-[A-Za-z0-9][A-Za-z0-9._-]*")
OPEN_ID_PATTERN = re.compile(r"OPEN-[A-Za-z0-9][A-Za-z0-9._-]*")
WORK_ID_PATTERN = re.compile(r"WI-[A-Za-z0-9][A-Za-z0-9._-]*")


def finding(rule: str, entity: str, message: str) -> dict[str, str]:
    return {"severity": "error", "rule": rule, "entity": entity, "message": message}


def sorted_findings(findings: list[dict[str, str]]) -> list[dict[str, str]]:
    return sorted(findings, key=lambda row: (row["rule"], row["entity"], row["message"]))


def text(value: Any) -> bool:
    return isinstance(value, str) and bool(value.strip())


def integer(value: Any) -> bool:
    return isinstance(value, int) and not isinstance(value, bool)


def rows(value: Any) -> list[Any]:
    return value if isinstance(value, list) else []


def exact_mapping(value: Any, keys: set[str]) -> bool:
    return isinstance(value, dict) and set(value) == keys


def exact_text_list(value: Any, *, nonempty: bool = False) -> bool:
    return (
        isinstance(value, list)
        and (bool(value) or not nonempty)
        and all(text(item) for item in value)
        and len(value) == len(set(value))
    )


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def valid_sha256(value: Any) -> bool:
    return isinstance(value, str) and SHA256_PATTERN.fullmatch(value) is not None


def row_map(value: Any) -> dict[str, dict[str, Any]]:
    return {
        row["id"]: row
        for row in rows(value)
        if isinstance(row, dict) and text(row.get("id"))
    }


def declared_handoff_ids(contract: dict[str, Any]) -> list[str]:
    identifiers: list[str] = []
    metadata = contract.get("metadata")
    if isinstance(metadata, dict) and text(metadata.get("id")):
        identifiers.append(metadata["id"])
    for item in rows(contract.get("open_items")):
        if isinstance(item, dict) and text(item.get("id")):
            identifiers.append(item["id"])
    for work_map in rows(contract.get("requirement_work_items")):
        for item in rows(
            work_map.get("work_items") if isinstance(work_map, dict) else None
        ):
            if isinstance(item, dict) and text(item.get("id")):
                identifiers.append(item["id"])
    return identifiers


def load_handoff(path: Path) -> tuple[Any | None, list[dict[str, str]]]:
    if path.suffix.lower() not in {".yaml", ".yml"}:
        return None, [
            finding(
                "HANDOFF_INPUT_FORMAT",
                "handoff_contract",
                "Handoff input must use .yaml or .yml.",
            )
        ]
    payload, load_findings = SPEC_MODULE.load_contract(path)
    return payload, [
        finding(
            f"HANDOFF_{row['rule']}",
            row["entity"],
            row["message"],
        )
        for row in load_findings
    ]


def lexical_repo_path(value: str) -> Path | None:
    if not text(value) or "\\" in value:
        return None
    relative = Path(value)
    if relative.is_absolute() or any(part in {"", ".", ".."} for part in relative.parts):
        return None
    if relative.as_posix() != value:
        return None
    return REPO_ROOT / relative


def contains_symlink(candidate: Path) -> bool:
    try:
        relative = candidate.relative_to(REPO_ROOT)
    except ValueError:
        return True
    current = REPO_ROOT
    for part in relative.parts:
        current = current / part
        try:
            if current.is_symlink():
                return True
        except OSError:
            return True
    return False


def checked_repo_file(value: Any) -> Path | None:
    if not isinstance(value, str):
        return None
    candidate = lexical_repo_path(value)
    if candidate is None or contains_symlink(candidate):
        return None
    try:
        resolved = candidate.resolve(strict=True)
        resolved.relative_to(REPO_ROOT.resolve(strict=True))
    except (OSError, RuntimeError, ValueError):
        return None
    try:
        return resolved if resolved.is_file() and resolved.stat().st_size > 0 else None
    except OSError:
        return None


def canonical_input(path: Path) -> tuple[Path | None, str | None]:
    candidate = path if path.is_absolute() else REPO_ROOT / path
    if contains_symlink(candidate):
        return None, None
    try:
        resolved = candidate.resolve(strict=True)
        relative = resolved.relative_to(REPO_ROOT.resolve(strict=True))
    except (OSError, RuntimeError, ValueError):
        return None, None
    if not resolved.is_file() or resolved.stat().st_size == 0:
        return None, None
    return resolved, relative.as_posix()


def validate_upstream(
    spec_path: Path,
    prd_path: Path,
    conformance_path: Path,
    verification_path: Path,
) -> list[dict[str, str]]:
    findings: list[dict[str, str]] = []
    validators: tuple[tuple[str, str, Callable[[], list[dict[str, str]]]], ...] = (
        ("HANDOFF_SPEC_INVALID", "spec", lambda: SPEC_MODULE.validate(spec_path)),
        (
            "HANDOFF_PRD_INVALID",
            "prd",
            lambda: PRD_MODULE.validate(spec_path, prd_path),
        ),
        (
            "HANDOFF_CONFORMANCE_INVALID",
            "conformance",
            lambda: CONFORMANCE_MODULE.validate(spec_path, prd_path, conformance_path),
        ),
        (
            "HANDOFF_VERIFICATION_INVALID",
            "verification",
            lambda: VERIFICATION_MODULE.validate(
                spec_path, prd_path, conformance_path, verification_path
            ),
        ),
    )
    for rule, entity, validator in validators:
        try:
            upstream_findings = validator()
        except Exception as error:
            findings.append(
                finding(rule, entity, f"Canonical validator failed closed: {type(error).__name__}.")
            )
            continue
        if upstream_findings:
            findings.append(
                finding(
                    rule,
                    entity,
                    f"Canonical validator returned {len(upstream_findings)} finding(s).",
                )
            )
    return findings


def validate_path_ref(
    value: Any,
    entity: str,
    findings: list[dict[str, str]],
) -> None:
    if checked_repo_file(value) is None:
        findings.append(
            finding(
                "HANDOFF_PATH",
                entity,
                "Path must be canonical repo-relative, contained in the repository, and resolve to a regular non-symlink file.",
            )
        )


def validate_hashed_path_ref(
    value: Any,
    entity: str,
    findings: list[dict[str, str]],
) -> Path | None:
    path = value.get("path") if isinstance(value, dict) else None
    if not (
        exact_mapping(value, PATH_REF_KEYS)
        and text(path)
        and valid_sha256(value.get("sha256"))
    ):
        findings.append(
            finding(
                "HANDOFF_FROZEN_SCHEMA",
                entity,
                "Artifact reference must contain exactly non-empty path and raw-byte sha256 fields.",
            )
        )
        return None
    resolved = checked_repo_file(path)
    validate_path_ref(path, f"{entity}.path", findings)
    if resolved is not None and sha256_file(resolved) != value["sha256"]:
        findings.append(
            finding(
                "HANDOFF_HASH",
                entity,
                "Artifact sha256 must exactly match the referenced file bytes.",
            )
        )
    return resolved


def validate_metadata(contract: dict[str, Any], findings: list[dict[str, str]]) -> None:
    metadata = contract.get("metadata")
    if not (
        exact_mapping(metadata, {"id", "version", "owner", "status"})
        and isinstance(metadata["id"], str)
        and HANDOFF_ID_PATTERN.fullmatch(metadata["id"]) is not None
        and integer(metadata["version"])
        and metadata["version"] > 0
        and text(metadata["owner"])
        and metadata["status"] == "frozen"
    ):
        findings.append(
            finding("HANDOFF_METADATA", "metadata", "Metadata must match the exact frozen handoff schema.")
        )
        if (
            isinstance(metadata, dict)
            and text(metadata.get("id"))
            and HANDOFF_ID_PATTERN.fullmatch(metadata["id"]) is None
        ):
            findings.append(
                finding(
                    "HANDOFF_ID",
                    "metadata.id",
                    "Handoff metadata ID must use the HANDOFF-* prefix.",
                )
            )


def validate_frozen(
    contract: dict[str, Any],
    metadata: dict[str, Any],
    input_refs: dict[str, str],
    findings: list[dict[str, str]],
) -> None:
    frozen = contract.get("frozen")
    if not exact_mapping(frozen, FROZEN_KEYS):
        findings.append(
            finding("HANDOFF_FROZEN_SCHEMA", "frozen", "Frozen inputs must use the exact handoff schema.")
        )
        return
    spec_ref = frozen["spec"]
    path_refs = {
        "prd": frozen["prd"],
        "prototype": frozen["prototype"],
        "conformance": frozen["conformance"],
        "verification": frozen["verification"],
    }
    if not (
        exact_mapping(spec_ref, SPEC_REF_KEYS)
        and text(spec_ref["path"])
        and text(spec_ref["id"])
        and integer(spec_ref["version"])
        and text(spec_ref["content_hash"])
        and valid_sha256(spec_ref["sha256"])
    ):
        findings.append(
            finding("HANDOFF_FROZEN_SCHEMA", "frozen.spec", "Frozen spec reference must use exact typed fields.")
        )
    else:
        resolved_spec = checked_repo_file(spec_ref["path"])
        validate_path_ref(spec_ref["path"], "frozen.spec.path", findings)
        if resolved_spec is not None and sha256_file(resolved_spec) != spec_ref["sha256"]:
            findings.append(
                finding(
                    "HANDOFF_HASH",
                    "frozen.spec",
                    "Frozen spec sha256 must exactly match the supplied spec bytes.",
                )
            )
        if spec_ref["path"] != input_refs["spec"]:
            findings.append(
                finding("HANDOFF_FROZEN_PATH", "frozen.spec.path", "Frozen spec path must exactly match the supplied spec input.")
            )
        if any(
            spec_ref[field] != metadata.get(field)
            for field in ("id", "version", "content_hash")
        ):
            findings.append(
                finding("HANDOFF_SPEC_REF", "frozen.spec", "Frozen spec id, version, and content_hash must exactly match the approved source spec.")
            )
    for name, path_ref in path_refs.items():
        validate_hashed_path_ref(path_ref, f"frozen.{name}", findings)
        if not isinstance(path_ref, dict) or not text(path_ref.get("path")):
            continue
        if name in input_refs and path_ref["path"] != input_refs[name]:
            findings.append(
                finding("HANDOFF_FROZEN_PATH", f"frozen.{name}.path", f"Frozen {name} path must exactly match the supplied input.")
            )
    design_artifacts = frozen["design_artifacts"]
    valid_design_rows = (
        isinstance(design_artifacts, list)
        and bool(design_artifacts)
        and all(
            exact_mapping(row, DESIGN_ARTIFACT_KEYS)
            and row.get("kind") in DESIGN_ARTIFACT_KINDS
            and text(row.get("path"))
            and valid_sha256(row.get("sha256"))
            for row in design_artifacts
        )
    )
    if not valid_design_rows:
        findings.append(
            finding(
                "HANDOFF_FROZEN_SCHEMA",
                "frozen.design_artifacts",
                "Design artifacts must use exact typed kind, path, and sha256 rows.",
            )
        )
    else:
        kinds = [row["kind"] for row in design_artifacts]
        paths = [row["path"] for row in design_artifacts]
        has_plan = any(Path(row["path"]).name == "implementation-plan.md" for row in design_artifacts)
        if (
            kinds.count("design-system") != 1
            or kinds.count("trust-architecture") != 1
            or len(paths) != len(set(paths))
            or not has_plan
        ):
            findings.append(
                finding(
                    "HANDOFF_FROZEN_SCHEMA",
                    "frozen.design_artifacts",
                    "Design artifacts require one design-system, one trust-architecture, unique paths, and implementation-plan.md.",
                )
            )
        for index, row in enumerate(design_artifacts):
            validate_hashed_path_ref(
                {"path": row["path"], "sha256": row["sha256"]},
                f"frozen.design_artifacts[{index}]",
                findings,
            )


def validate_open_items(
    contract: dict[str, Any],
    conformance: dict[str, Any],
    verification: dict[str, Any],
    findings: list[dict[str, str]],
) -> set[str]:
    open_items = contract.get("open_items")
    reason = contract.get("no_open_items_reason")
    if not isinstance(open_items, list) or not (reason is None or text(reason)):
        findings.append(
            finding("HANDOFF_OPEN_ITEMS", "open_items", "Open items must be a list and no_open_items_reason must be null or non-empty text.")
        )
        return set()
    if not open_items and not text(reason):
        findings.append(
            finding("HANDOFF_OPEN_ITEMS", "no_open_items_reason", "An empty open_items list requires an explicit non-empty reason.")
        )
    if open_items and reason is not None:
        findings.append(
            finding("HANDOFF_OPEN_ITEMS", "no_open_items_reason", "no_open_items_reason must be null when open_items are present.")
        )
    identifiers: list[str] = []
    valid_items: dict[str, dict[str, Any]] = {}
    for index, item in enumerate(open_items):
        entity = item.get("id", f"open_items[{index}]") if isinstance(item, dict) else f"open_items[{index}]"
        valid = (
            exact_mapping(item, OPEN_ITEM_KEYS)
            and all(text(item[field]) for field in ("id", "item", "why_open", "how_to_resolve", "owner"))
            and OPEN_ID_PATTERN.fullmatch(item["id"]) is not None
            and item["status"] in OPEN_STATUSES
        )
        if not valid:
            findings.append(
                finding("HANDOFF_OPEN_ITEMS", str(entity), "Each open item needs exact fields, owner, resolution path, and open or resolved status.")
            )
            if (
                isinstance(item, dict)
                and text(item.get("id"))
                and OPEN_ID_PATTERN.fullmatch(item["id"]) is None
            ):
                findings.append(
                    finding("HANDOFF_ID", item["id"], "Open-item ID must use the OPEN-* prefix.")
                )
            continue
        identifiers.append(item["id"])
        valid_items[item["id"]] = item
    if len(identifiers) != len(set(identifiers)):
        findings.append(
            finding("HANDOFF_DUPLICATE_ID", "open_items", "Open item IDs must be unique.")
        )

    expected_open: dict[str, dict[str, str | None]] = {}
    for row in rows(verification.get("residual_risks")):
        if (
            isinstance(row, dict)
            and text(row.get("id"))
            and row.get("status") == "open"
        ):
            expected_open[f"OPEN-{row['id']}"] = {
                "item": row.get("risk") if text(row.get("risk")) else None,
                "owner": row.get("owner") if text(row.get("owner")) else None,
            }
    for row in rows(verification.get("blocking_defects")):
        if (
            isinstance(row, dict)
            and text(row.get("id"))
            and row.get("status") == "open"
        ):
            expected_open[f"OPEN-{row['id']}"] = {"item": None, "owner": None}
    prototype = conformance.get("prototype") if isinstance(conformance.get("prototype"), dict) else {}
    for row in rows(prototype.get("deferred")):
        if isinstance(row, dict) and text(row.get("id")):
            expected_open[f"OPEN-{row['id']}"] = {
                "item": row.get("rationale") if text(row.get("rationale")) else None,
                "owner": None,
            }
    missing = set(expected_open) - set(identifiers)
    if missing:
        findings.append(
            finding("HANDOFF_HIDDEN_OPEN_ITEM", "open_items", f"Unresolved upstream items are missing from the handoff: {sorted(missing)}.")
        )
    for identifier, expected in expected_open.items():
        item = valid_items.get(identifier)
        if item is None:
            continue
        if (
            item["status"] != "open"
            or (expected["item"] is not None and item["item"] != expected["item"])
            or (expected["owner"] is not None and item["owner"] != expected["owner"])
        ):
            findings.append(
                finding(
                    "HANDOFF_OPEN_ITEMS",
                    identifier,
                    "Upstream unresolved item text, owner, and open status must be preserved exactly.",
                )
            )
    return set(identifiers)


def validate_work_items(
    contract: dict[str, Any],
    spec: dict[str, Any],
    findings: list[dict[str, str]],
) -> set[str]:
    requirements = row_map(spec.get("requirements"))
    p0_requirements = {
        identifier: requirement
        for identifier, requirement in requirements.items()
        if requirement.get("priority") == "P0" and requirement.get("status") == "active"
    }
    maps = contract.get("requirement_work_items")
    if not isinstance(maps, list):
        findings.append(
            finding("HANDOFF_P0_MAP", "requirement_work_items", "Requirement work-item mappings must be a list.")
        )
        return set()
    seen_requirements: list[str] = []
    work_ids: list[str] = []
    work_paths: list[str] = []
    for index, work_map in enumerate(maps):
        entity = work_map.get("requirement", f"requirement_work_items[{index}]") if isinstance(work_map, dict) else f"requirement_work_items[{index}]"
        if not exact_mapping(work_map, WORK_MAP_KEYS) or not text(work_map.get("requirement")) or not isinstance(work_map.get("work_items"), list) or not work_map["work_items"]:
            findings.append(
                finding("HANDOFF_P0_MAP", str(entity), "Each P0 requirement needs one exact mapping with non-empty work_items.")
            )
            continue
        requirement_id = work_map["requirement"]
        seen_requirements.append(requirement_id)
        canonical_requirement = p0_requirements.get(requirement_id)
        if canonical_requirement is None:
            findings.append(
                finding("HANDOFF_P0_MAP", requirement_id, "Requirement mapping must reference an active P0 requirement.")
            )
        for item_index, item in enumerate(work_map["work_items"]):
            item_entity = item.get("id", f"{requirement_id}.work_items[{item_index}]") if isinstance(item, dict) else f"{requirement_id}.work_items[{item_index}]"
            valid = (
                exact_mapping(item, WORK_ITEM_KEYS)
                and isinstance(item["id"], str)
                and WORK_ID_PATTERN.fullmatch(item["id"]) is not None
                and text(item["path"])
                and valid_sha256(item["sha256"])
                and text(item["owner"])
                and item["status"] in WORK_STATUSES
            )
            if not valid:
                findings.append(
                    finding("HANDOFF_WORK_ITEM", str(item_entity), "Work items require exact typed id, path, owner, and status fields.")
                )
                if (
                    isinstance(item, dict)
                    and text(item.get("id"))
                    and WORK_ID_PATTERN.fullmatch(item["id"]) is None
                ):
                    findings.append(
                        finding("HANDOFF_ID", item["id"], "Work-item ID must use the WI-* prefix.")
                    )
                continue
            work_ids.append(item["id"])
            work_paths.append(item["path"])
            resolved_item = checked_repo_file(item["path"])
            validate_path_ref(item["path"], f"{item['id']}.path", findings)
            if resolved_item is not None and sha256_file(resolved_item) != item["sha256"]:
                findings.append(
                    finding(
                        "HANDOFF_HASH",
                        item["id"],
                        "Work-item sha256 must exactly match the referenced file bytes.",
                    )
                )
    if len(seen_requirements) != len(set(seen_requirements)):
        findings.append(
            finding("HANDOFF_P0_MAP", "requirement_work_items", "Each active P0 requirement may appear only once.")
        )
    if set(seen_requirements) != set(p0_requirements):
        findings.append(
            finding("HANDOFF_P0_MAP", "requirement_work_items", "Every active P0 requirement must be mapped exactly once.")
        )
    if len(work_ids) != len(set(work_ids)):
        findings.append(
            finding("HANDOFF_DUPLICATE_ID", "requirement_work_items", "Work-item IDs must be globally unique.")
        )
    if len(work_paths) != len(set(work_paths)):
        findings.append(
            finding("HANDOFF_DUPLICATE_REF", "requirement_work_items", "Work-item paths must be unique.")
        )
    return set(work_ids)


def canonical_gates(spec: dict[str, Any]) -> dict[str, dict[str, Any]]:
    gates: dict[str, dict[str, Any]] = {}
    for stage in rows(spec.get("stages")):
        gate = stage.get("gate") if isinstance(stage, dict) else None
        if isinstance(gate, dict) and text(gate.get("id")):
            gates[gate["id"]] = gate
    return gates


def validate_acceptance_verifiers(
    contract: dict[str, Any],
    spec: dict[str, Any],
    gates: dict[str, dict[str, Any]],
    findings: list[dict[str, str]],
) -> None:
    requirements = row_map(spec.get("requirements"))
    acceptances = row_map(spec.get("acceptance_scenarios"))
    p0_requirement_ids = {
        identifier
        for identifier, requirement in requirements.items()
        if requirement.get("priority") == "P0" and requirement.get("status") == "active"
    }
    expected_acceptance = {
        acceptance_id
        for requirement_id in p0_requirement_ids
        for acceptance_id in rows(requirements[requirement_id].get("acceptance"))
    }
    verifier_rows = contract.get("acceptance_verifiers")
    if not isinstance(verifier_rows, list):
        findings.append(
            finding("HANDOFF_ACCEPTANCE_MAP", "acceptance_verifiers", "Acceptance verifiers must be a list.")
        )
        return
    seen: list[str] = []
    for index, verifier_row in enumerate(verifier_rows):
        entity = verifier_row.get("acceptance", f"acceptance_verifiers[{index}]") if isinstance(verifier_row, dict) else f"acceptance_verifiers[{index}]"
        valid_shape = isinstance(verifier_row, dict) and exact_mapping(
            verifier_row, ACCEPTANCE_VERIFIER_KEYS
        )
        if not valid_shape:
            findings.append(
                finding("HANDOFF_ACCEPTANCE_MAP", str(entity), "Acceptance verifier must carry exact canonical acceptance and gate verifier mappings.")
            )
            continue
        acceptance_id = verifier_row["acceptance"]
        seen.append(acceptance_id)
        acceptance = acceptances.get(acceptance_id, {})
        requirement_id = verifier_row["requirement"]
        canonical_disposition = acceptance.get("verifier") if isinstance(acceptance.get("verifier"), dict) else {}
        relation_valid = (
            acceptance_id in expected_acceptance
            and acceptance.get("requirement") == requirement_id
            and requirement_id in p0_requirement_ids
        )
        gate = gates.get(verifier_row["gate"], {})
        if not relation_valid or not acceptance_verifier_matches(
            verifier_row, canonical_disposition, gate
        ):
            findings.append(
                finding("HANDOFF_ACCEPTANCE_MAP", acceptance_id, "Verifier must preserve the exact canonical AC disposition, selected gate verifier, and gate owner.")
            )
    if len(seen) != len(set(seen)) or set(seen) != expected_acceptance:
        findings.append(
            finding("HANDOFF_ACCEPTANCE_MAP", "acceptance_verifiers", "Every P0 acceptance must appear exactly once with no orphan verifier.")
        )


def acceptance_verifier_matches(
    row: Any,
    canonical_acceptance_verifier: Any,
    canonical_gate: Any,
) -> bool:
    return (
        exact_mapping(row, ACCEPTANCE_VERIFIER_KEYS)
        and all(text(row.get(field)) for field in ("acceptance", "requirement", "gate", "owner"))
        and isinstance(canonical_acceptance_verifier, dict)
        and bool(canonical_acceptance_verifier)
        and isinstance(canonical_gate, dict)
        and bool(canonical_gate)
        and row["acceptance_verifier"] == canonical_acceptance_verifier
        and row["gate_verifier"] == canonical_gate.get("verifier")
        and row["owner"] == canonical_gate.get("owner")
    )


def validate_acceptance_gates(
    contract: dict[str, Any],
    gates: dict[str, dict[str, Any]],
    findings: list[dict[str, str]],
) -> None:
    gate_rows = contract.get("acceptance_gates")
    if not isinstance(gate_rows, list):
        findings.append(
            finding("HANDOFF_GATE_MAP", "acceptance_gates", "Acceptance gates must be a list.")
        )
        return
    seen: list[str] = []
    for index, gate_row in enumerate(gate_rows):
        entity = gate_row.get("id", f"acceptance_gates[{index}]") if isinstance(gate_row, dict) else f"acceptance_gates[{index}]"
        valid_shape = (
            exact_mapping(gate_row, GATE_KEYS)
            and text(gate_row["id"])
            and isinstance(gate_row["threshold"], dict)
            and bool(gate_row["threshold"])
            and exact_mapping(gate_row["verifier"], VERIFIER_KEYS)
            and gate_row["verifier"].get("kind") in {"command", "checklist"}
            and text(gate_row["verifier"].get("ref"))
            and text(gate_row["owner"])
        )
        if not valid_shape:
            findings.append(
                finding("HANDOFF_GATE_SCHEMA", str(entity), "Every gate requires exact id, threshold, verifier, and owner fields.")
            )
            continue
        gate_id = gate_row["id"]
        seen.append(gate_id)
        canonical = gates.get(gate_id)
        if canonical is None or any(
            gate_row[field] != canonical.get(field)
            for field in ("threshold", "verifier", "owner")
        ):
            findings.append(
                finding("HANDOFF_GATE_MAP", gate_id, "Gate threshold, verifier, and owner must exactly match the canonical spec gate.")
            )
    if len(seen) != len(set(seen)) or set(seen) != set(gates) or len(gates) != 5:
        findings.append(
            finding("HANDOFF_GATE_MAP", "acceptance_gates", "Acceptance gates must cover all five canonical gates exactly once.")
        )


def validate_target(contract: dict[str, Any], findings: list[dict[str, str]]) -> None:
    target = contract.get("target")
    valid = (
        exact_mapping(target, TARGET_KEYS)
        and target["framework"] in TARGET_ENTRIES
        and target["entry_point"] in TARGET_ENTRIES.get(target["framework"], set())
        and text(target["router_owner"])
        and target["router_owner"] == target["framework"]
    )
    if not valid:
        findings.append(
            finding("HANDOFF_TARGET", "target", "Target must use one allowed framework/entry mapping and router_owner must equal that framework.")
        )


def contract_content_hash(contract: dict[str, Any]) -> str:
    canonical = json.loads(json.dumps(contract, default=str))
    evidence = canonical.get("cold_start", {}).get("evidence")
    if isinstance(evidence, dict):
        evidence["sha256"] = None
    encoded = json.dumps(canonical, sort_keys=True, separators=(",", ":")).encode("utf-8")
    return f"sha256:{hashlib.sha256(encoded).hexdigest()}"


def expected_required_inputs(contract: dict[str, Any]) -> list[dict[str, str]]:
    frozen = contract.get("frozen", {})
    required: list[dict[str, str]] = []
    for name in ("spec", "prd", "prototype", "conformance", "verification"):
        row = frozen.get(name)
        if isinstance(row, dict) and text(row.get("path")) and valid_sha256(row.get("sha256")):
            required.append({"kind": name, "path": row["path"], "sha256": row["sha256"]})
    for row in rows(frozen.get("design_artifacts")):
        if (
            isinstance(row, dict)
            and row.get("kind") in DESIGN_ARTIFACT_KINDS
            and text(row.get("path"))
            and valid_sha256(row.get("sha256"))
        ):
            required.append({"kind": row["kind"], "path": row["path"], "sha256": row["sha256"]})
    for work_map in rows(contract.get("requirement_work_items")):
        for row in rows(work_map.get("work_items") if isinstance(work_map, dict) else None):
            if isinstance(row, dict) and text(row.get("path")) and valid_sha256(row.get("sha256")):
                required.append({"kind": "work-item", "path": row["path"], "sha256": row["sha256"]})
    return required


def validate_cold_start(contract: dict[str, Any], findings: list[dict[str, str]]) -> None:
    cold_start = contract.get("cold_start")
    valid_shape = (
        exact_mapping(cold_start, COLD_START_KEYS)
        and exact_mapping(cold_start["evidence"], PATH_REF_KEYS)
        and cold_start["required_inputs_present"] is True
        and isinstance(cold_start["reasked_questions"], list)
        and all(text(item) for item in cold_start["reasked_questions"])
        and isinstance(cold_start["unresolved_blockers"], list)
        and all(text(item) for item in cold_start["unresolved_blockers"])
        and cold_start["result"] in {"pass", "fail"}
    )
    if not valid_shape:
        findings.append(
            finding("HANDOFF_COLD_START", "cold_start", "Cold start requires hashed evidence, all inputs, typed re-ask/blocker lists, and pass or fail result.")
        )
        return
    valid_posture = (
        cold_start["result"] == "pass"
        and cold_start["reasked_questions"] == []
        and cold_start["unresolved_blockers"] == []
    ) or (
        cold_start["result"] == "fail"
        and bool(cold_start["reasked_questions"] or cold_start["unresolved_blockers"])
    )
    if not valid_posture:
        findings.append(
            finding(
                "HANDOFF_COLD_START",
                "cold_start",
                "Pass requires zero re-asks and blockers; fail requires at least one explicit re-ask or blocker.",
            )
        )
    evidence_path = validate_hashed_path_ref(cold_start["evidence"], "cold_start.evidence", findings)
    if evidence_path is None:
        return
    try:
        evidence = json.loads(evidence_path.read_text(encoding="utf-8"))
    except (OSError, UnicodeError, json.JSONDecodeError):
        findings.append(
            finding("HANDOFF_COLD_START_EVIDENCE", "cold_start.evidence", "Cold-start evidence must be valid JSON.")
        )
        return
    metadata = contract.get("metadata", {})
    target = contract.get("target", {})
    expected = {
        "schema": "fde.handoff-cold-start/v1",
        "target": target.get("framework"),
        "entry_point": target.get("entry_point"),
        "contract_id": metadata.get("id"),
        "contract_hash": contract_content_hash(contract),
        "required_inputs": expected_required_inputs(contract),
        "reasked_questions": cold_start["reasked_questions"],
        "unresolved_blockers": cold_start["unresolved_blockers"],
        "result": cold_start["result"],
    }
    if evidence != expected:
        findings.append(
            finding("HANDOFF_COLD_START_EVIDENCE", "cold_start.evidence", "Receiver evidence must exactly bind the target, contract, and every required input.")
        )


def validate_outcome(contract: dict[str, Any], spec: dict[str, Any], findings: list[dict[str, str]]) -> None:
    outcome = contract.get("outcome")
    requirements = row_map(spec.get("requirements"))
    metrics = row_map(spec.get("metrics"))
    valid = exact_mapping(outcome, OUTCOME_KEYS) and all(text(outcome.get(key)) for key in OUTCOME_KEYS)
    if valid:
        requirement = requirements.get(outcome["requirement"], {})
        metric = metrics.get(outcome["metric"], {})
        valid = (
            requirement.get("status") == "active"
            and outcome["metric"] in rows(requirement.get("metrics"))
            and outcome["requirement"] in rows(metric.get("requirements"))
            and outcome["statement"] == requirement.get("behavior")
        )
    if not valid:
        findings.append(
            finding("HANDOFF_OUTCOME", "outcome", "Outcome must exactly project canonical requirement, metric, and requirement behavior.")
        )


def validate_decision(contract: dict[str, Any], findings: list[dict[str, str]]) -> None:
    decision = contract.get("decision")
    if not exact_mapping(decision, DECISION_KEYS):
        findings.append(
            finding("HANDOFF_DECISION", "decision", "Decision must use exact light, owner, trigger, and expiry fields.")
        )
        return
    light = decision["light"]
    trigger = decision["trigger"]
    expiry = decision["expiry"]
    expiry_value = SPEC_MODULE.iso_date(expiry) if isinstance(expiry, str) else None
    valid_expiry = expiry_value is not None
    future_expiry = valid_expiry and date.fromisoformat(expiry_value) > date.today()
    open_items = rows(contract.get("open_items"))
    cold_start = contract.get("cold_start") if isinstance(contract.get("cold_start"), dict) else {}
    green_posture = (
        not open_items
        and cold_start.get("reasked_questions") == []
        and cold_start.get("unresolved_blockers") == []
        and cold_start.get("result") == "pass"
    )
    valid = (
        text(decision["owner"])
        and (
            (light == "green" and trigger is None and expiry is None and green_posture)
            or (light == "yellow" and text(trigger) and future_expiry)
            or (
                light == "red"
                and text(trigger)
                and (expiry is None or valid_expiry)
                and cold_start.get("result") == "fail"
            )
        )
    )
    if not valid:
        findings.append(
            finding("HANDOFF_DECISION", "decision", "Decision owner is required; Green needs closed/pass posture, Yellow needs trigger plus future ISO date, and Red needs trigger plus failed transfer.")
        )


def validate(
    spec_path: Path,
    prd_path: Path,
    conformance_path: Path,
    verification_path: Path,
    handoff_path: Path,
) -> list[dict[str, str]]:
    findings: list[dict[str, str]] = []
    supplied = {
        "spec": spec_path,
        "prd": prd_path,
        "conformance": conformance_path,
        "verification": verification_path,
        "handoff": handoff_path,
    }
    resolved: dict[str, Path] = {}
    input_refs: dict[str, str] = {}
    for name, path in supplied.items():
        resolved_path, relative = canonical_input(path)
        if resolved_path is None or relative is None:
            findings.append(
                finding("HANDOFF_INPUT_PATH", name, "Input must resolve to a regular non-symlink file inside the repository.")
            )
        else:
            resolved[name] = resolved_path
            input_refs[name] = relative
    if len(resolved) != len(supplied):
        return sorted_findings(findings)

    findings.extend(
        validate_upstream(
            resolved["spec"],
            resolved["prd"],
            resolved["conformance"],
            resolved["verification"],
        )
    )
    spec_payload, spec_load_findings = SPEC_MODULE.load_contract(resolved["spec"])
    conformance_payload, conformance_load_findings = SPEC_MODULE.load_contract(
        resolved["conformance"]
    )
    verification_payload, verification_load_findings = SPEC_MODULE.load_contract(
        resolved["verification"]
    )
    if spec_load_findings or not isinstance(spec_payload, dict) or not isinstance(spec_payload.get("spec"), dict):
        findings.append(finding("HANDOFF_SPEC_INVALID", "spec", "Approved source spec cannot be loaded."))
        return sorted_findings(findings)
    spec = spec_payload["spec"]
    metadata = spec.get("metadata") if isinstance(spec.get("metadata"), dict) else {}
    if metadata.get("status") != "approved":
        findings.append(
            finding("HANDOFF_SPEC_STATUS", str(metadata.get("id", "spec")), "Framework handoff requires an approved source spec.")
        )
    conformance = (
        conformance_payload.get("execute_conformance", {})
        if not conformance_load_findings and isinstance(conformance_payload, dict)
        else {}
    )
    verification = (
        verification_payload.get("verification", {})
        if not verification_load_findings and isinstance(verification_payload, dict)
        else {}
    )

    handoff_payload, handoff_load_findings = load_handoff(resolved["handoff"])
    findings.extend(handoff_load_findings)
    if handoff_load_findings:
        return sorted_findings(findings)
    if not exact_mapping(handoff_payload, {"handoff_contract"}):
        findings.append(
            finding("HANDOFF_ROOT", "handoff_contract", "Top-level handoff_contract mapping is required with no sibling keys.")
        )
        return sorted_findings(findings)
    contract = handoff_payload["handoff_contract"]
    if not isinstance(contract, dict):
        return sorted_findings(
            findings
            + [finding("HANDOFF_SCHEMA", "handoff_contract", "Handoff contract must be a mapping.")]
        )
    if set(contract) != CONTRACT_KEYS:
        findings.append(
            finding("HANDOFF_SCHEMA", "handoff_contract", "Handoff contract must contain exactly the canonical top-level fields.")
        )

    validate_metadata(contract, findings)
    validate_frozen(contract, metadata, input_refs, findings)
    open_ids = validate_open_items(contract, conformance, verification, findings)
    work_ids = validate_work_items(contract, spec, findings)
    if open_ids & work_ids:
        findings.append(
            finding("HANDOFF_DUPLICATE_ID", "handoff_contract", "Open-item and work-item IDs must be globally unique.")
        )
    all_handoff_ids = declared_handoff_ids(contract)
    canonical_ids = set(SPEC_MODULE.build_registry(spec, []))
    if len(all_handoff_ids) != len(set(all_handoff_ids)) or canonical_ids & set(all_handoff_ids):
        findings.append(
            finding("HANDOFF_DUPLICATE_ID", "handoff_contract", "Canonical and handoff IDs share one collision-free registry.")
        )
    gates = canonical_gates(spec)
    validate_acceptance_verifiers(contract, spec, gates, findings)
    validate_acceptance_gates(contract, gates, findings)
    validate_target(contract, findings)
    validate_cold_start(contract, findings)
    validate_outcome(contract, spec, findings)
    validate_decision(contract, findings)
    return sorted_findings(findings)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--spec", type=Path, required=True)
    parser.add_argument("--prd", type=Path, required=True)
    parser.add_argument("--conformance", type=Path, required=True)
    parser.add_argument("--verification", type=Path, required=True)
    parser.add_argument("--handoff", type=Path, required=True)
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()
    try:
        findings = validate(
            args.spec,
            args.prd,
            args.conformance,
            args.verification,
            args.handoff,
        )
    except Exception as error:
        findings = [
            finding(
                "HANDOFF_SCHEMA",
                "handoff_contract",
                f"Handoff validation failed closed: {type(error).__name__}.",
            )
        ]
    if args.json:
        print(json.dumps(findings, indent=2))
    elif not findings:
        print("PASS: frozen framework handoff is complete")
    else:
        print("SEVERITY | RULE | ENTITY | MESSAGE")
        for row in findings:
            print(
                f"{row['severity']} | {row['rule']} | {row['entity']} | {row['message']}"
            )
    return 1 if findings else 0


if __name__ == "__main__":
    raise SystemExit(main())