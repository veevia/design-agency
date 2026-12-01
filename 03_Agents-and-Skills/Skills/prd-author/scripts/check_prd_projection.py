#!/usr/bin/env python3
from __future__ import annotations

import argparse
import importlib.util
import json
import sys
from pathlib import Path
from typing import Any


ROOT = Path(__file__).resolve().parents[1]
SPEC_CHECKER = ROOT.parent / "spec-driven-development" / "scripts" / "check_spec_contract.py"
MODULE_SPEC = importlib.util.spec_from_file_location("fde_spec_contract_checker", SPEC_CHECKER)
if MODULE_SPEC is None or MODULE_SPEC.loader is None:
    raise RuntimeError(f"Cannot load canonical spec checker: {SPEC_CHECKER}")
SPEC_MODULE = importlib.util.module_from_spec(MODULE_SPEC)
sys.modules[MODULE_SPEC.name] = SPEC_MODULE
MODULE_SPEC.loader.exec_module(SPEC_MODULE)


def finding(rule: str, entity: str, message: str) -> dict[str, str]:
    return {"severity": "error", "rule": rule, "entity": entity, "message": message}


def rows(value: Any) -> list[Any]:
    return value if isinstance(value, list) else []


def text(value: Any) -> bool:
    return isinstance(value, str) and bool(value.strip())


def string_list(value: Any) -> bool:
    return isinstance(value, list) and bool(value) and all(text(item) for item in value)


def unique_string_list(value: Any) -> bool:
    return string_list(value) and len(value) == len(set(value))


def exact_mapping(value: Any, keys: set[str]) -> bool:
    return isinstance(value, dict) and set(value) == keys


def unique_row_ids(value: Any) -> bool:
    return (
        isinstance(value, list)
        and all(isinstance(row, dict) and text(row.get("id")) for row in value)
        and len([row["id"] for row in value]) == len({row["id"] for row in value})
    )


def validate_required_schema(prd: dict[str, Any], findings: list[dict[str, str]]) -> None:
    required_keys = {
        "metadata", "spec_ref", "background", "problem", "users", "goals",
        "non_goals", "requirement_refs", "stories", "metrics", "nfr", "rollout",
        "change_proposals", "risks",
    }
    metadata = prd.get("metadata")
    background = prd.get("background")
    metrics = prd.get("metrics")
    rollout = prd.get("rollout")
    valid = (
        required_keys.issubset(prd)
        and exact_mapping(metadata, {"id", "version", "owner"})
        and text(metadata.get("id"))
        and isinstance(metadata.get("version"), int)
        and not isinstance(metadata.get("version"), bool)
        and text(metadata.get("owner"))
        and exact_mapping(background, {"situation", "why_now", "strategic_fit"})
        and all(text(background.get(field)) for field in ("situation", "why_now", "strategic_fit"))
        and text(prd.get("problem"))
        and isinstance(prd.get("users"), list) and bool(prd.get("users"))
        and isinstance(prd.get("goals"), list) and bool(prd.get("goals"))
        and unique_string_list(prd.get("non_goals"))
        and isinstance(prd.get("requirement_refs"), list) and bool(prd.get("requirement_refs"))
        and isinstance(prd.get("stories"), list) and bool(prd.get("stories"))
        and exact_mapping(metrics, {"north_star", "supporting", "guardrails"})
        and isinstance(metrics.get("north_star"), dict)
        and isinstance(metrics.get("supporting"), list)
        and isinstance(metrics.get("guardrails"), list)
        and isinstance(prd.get("nfr"), dict) and bool(prd.get("nfr"))
        and isinstance(rollout, dict)
        and isinstance(rollout.get("items"), list) and bool(rollout.get("items"))
        and isinstance(rollout.get("rollback"), dict)
        and text(rollout["rollback"].get("trigger"))
        and text(rollout["rollback"].get("mechanism"))
        and isinstance(prd.get("change_proposals"), list)
        and isinstance(prd.get("risks"), list) and bool(prd.get("risks"))
    )
    if not valid:
        findings.append(
            finding(
                "PRD_SCHEMA",
                metadata.get("id", "prd") if isinstance(metadata, dict) else "prd",
                "PRD requires the full typed release-projection schema with non-empty users, goals, non_goals, references, stories, rollout items, and risks.",
            )
        )


def validate(
    spec_path: Path, prd_path: Path, previous_spec_path: Path | None = None
) -> list[dict[str, str]]:
    spec_payload, spec_load_findings = SPEC_MODULE.load_contract(spec_path)
    if spec_load_findings:
        return [finding("PRD_SPEC_INVALID", "spec", "Referenced spec cannot be loaded.")]
    findings: list[dict[str, str]] = []
    spec_findings = SPEC_MODULE.validate(spec_path, previous_spec_path)
    if spec_findings:
        findings.append(
            finding(
                "PRD_SPEC_HISTORY",
                "spec",
                f"Referenced spec fails canonical validation with {len(spec_findings)} finding(s).",
            )
        )

    prd_payload, prd_load_findings = SPEC_MODULE.load_contract(prd_path)
    if prd_load_findings:
        return [
            finding(row["rule"].replace("SPEC_", "PRD_"), row["entity"], row["message"])
            for row in prd_load_findings
        ]
    if not isinstance(prd_payload, dict) or not isinstance(prd_payload.get("prd"), dict):
        return [finding("PRD_ROOT", "prd", "Top-level `prd` mapping is required.")]

    spec = spec_payload["spec"]
    prd = prd_payload["prd"]
    spec_metadata = spec.get("metadata", {})
    prd_metadata = prd.get("metadata") if isinstance(prd.get("metadata"), dict) else {}
    validate_required_schema(prd, findings)
    if spec_metadata.get("status") not in {"draft", "approved"}:
        findings.append(
            finding(
                "PRD_SPEC_STATUS",
                spec_metadata.get("id", "spec"),
                "PRD source spec must be draft or approved, never superseded.",
            )
        )
    spec_ref = prd.get("spec_ref")
    if not isinstance(spec_ref, dict) or set(spec_ref) != {"id", "version", "content_hash"} or any(
        spec_ref.get(field) != spec_metadata.get(field)
        for field in ("id", "version", "content_hash")
    ):
        findings.append(
            finding(
                "PRD_SPEC_REF",
                prd_metadata.get("id", "prd"),
                "PRD spec_ref must exactly match the source spec id, version, and content_hash.",
            )
        )

    requirement_acceptance = {
        row.get("id"): set(row.get("acceptance", []))
        for row in rows(spec.get("requirements"))
        if isinstance(row, dict) and text(row.get("id"))
    }
    requirement_ids = set(requirement_acceptance)
    acceptance_ids = {
        row.get("id") for row in rows(spec.get("acceptance_scenarios")) if isinstance(row, dict)
    }

    requirement_rows = rows(prd.get("requirement_refs"))
    requirement_keys = {"requirement", "acceptance", "release_priority"}
    seen_requirements: set[str] = set()
    for row in requirement_rows:
        entity = row.get("requirement", "requirement_ref") if isinstance(row, dict) else "requirement_ref"
        extra_keys = set(row) - requirement_keys if isinstance(row, dict) else set()
        if extra_keys:
            findings.append(
                finding("PRD_BEHAVIOR_REDEFINITION", entity, "PRD requirement_refs are reference-only records; extra behavior fields require a change proposal.")
            )
        if not isinstance(row, dict) or not requirement_keys.issubset(row) or row.get("requirement") not in requirement_ids or not unique_string_list(row.get("acceptance")) or any(
            acceptance_id not in requirement_acceptance.get(row.get("requirement"), set())
            for acceptance_id in row.get("acceptance", [])
        ):
            findings.append(finding("PRD_REQUIREMENT_REF", entity, "Requirement projection must reference declared REQ and AC IDs."))
        if isinstance(row, dict) and string_list(row.get("acceptance")) and len(row["acceptance"]) != len(set(row["acceptance"])):
            findings.append(finding("PRD_DUPLICATE_REF", entity, "Acceptance references must be unique within a requirement projection."))
        if entity in seen_requirements:
            findings.append(finding("PRD_DUPLICATE_REF", entity, "Requirement references must be unique."))
        seen_requirements.add(entity)

    story_rows = rows(prd.get("stories"))
    if not unique_row_ids(story_rows):
        findings.append(finding("PRD_DUPLICATE_ID", "stories", "Story IDs must be non-empty and unique."))
    story_keys = {"id", "requirement", "acceptance"}
    for story in story_rows:
        entity = story.get("id", "story") if isinstance(story, dict) else "story"
        if isinstance(story, dict) and set(story) - story_keys:
            findings.append(finding("PRD_BEHAVIOR_REDEFINITION", entity, "Stories are canonical-reference records; behavior prose requires a spec change proposal."))
        if not exact_mapping(story, story_keys) or story.get("requirement") not in requirement_ids or not unique_string_list(story.get("acceptance")) or any(
            acceptance_id not in requirement_acceptance.get(story.get("requirement"), set())
            for acceptance_id in story.get("acceptance", [])
        ):
            findings.append(finding("PRD_STORY_REF", entity, "Every story must reference declared REQ and AC IDs."))

    rollout = prd.get("rollout") if isinstance(prd.get("rollout"), dict) else {}
    rollout_rows = rows(rollout.get("items"))
    if not unique_row_ids(rollout_rows):
        findings.append(finding("PRD_DUPLICATE_ID", "rollout.items", "Rollout item IDs must be non-empty and unique."))
    rollout_keys = {"id", "requirements", "acceptance", "owner"}
    for item in rollout_rows:
        entity = item.get("id", "rollout_item") if isinstance(item, dict) else "rollout_item"
        if isinstance(item, dict) and set(item) - rollout_keys:
            findings.append(finding("PRD_BEHAVIOR_REDEFINITION", entity, "Rollout items are canonical-reference records; behavior prose requires a spec change proposal."))
        valid_edges = isinstance(item, dict) and unique_string_list(item.get("requirements")) and unique_string_list(item.get("acceptance"))
        if valid_edges:
            allowed_acceptance = set().union(*(requirement_acceptance.get(requirement_id, set()) for requirement_id in item["requirements"]))
        else:
            allowed_acceptance = set()
        if not exact_mapping(item, rollout_keys) or not valid_edges or any(
            requirement_id not in requirement_ids for requirement_id in item.get("requirements", [])
        ) or any(
            acceptance_id not in allowed_acceptance for acceptance_id in item.get("acceptance", [])
        ):
            findings.append(finding("PRD_ROLLOUT_REF", entity, "Every rollout item must reference declared REQ and AC IDs."))

    proposal_rows = rows(prd.get("change_proposals"))
    if not unique_row_ids(proposal_rows):
        findings.append(finding("PRD_DUPLICATE_ID", "change_proposals", "Change proposal IDs must be non-empty and unique."))
    proposal_keys = {"id", "proposed_behavior", "affected_ids", "owner", "status"}
    for proposal in proposal_rows:
        entity = proposal.get("id", "change_proposal") if isinstance(proposal, dict) else "change_proposal"
        valid = (
            exact_mapping(proposal, proposal_keys)
            and text(proposal.get("id"))
            and text(proposal.get("proposed_behavior"))
            and unique_string_list(proposal.get("affected_ids"))
            and all(item in requirement_ids | acceptance_ids for item in proposal["affected_ids"])
            and text(proposal.get("owner"))
            and proposal.get("status") == "proposed"
        )
        if not valid:
            findings.append(finding("PRD_CHANGE_PROPOSAL", entity, "Behavior changes require a proposed change with affected canonical IDs and owner."))

    return sorted(findings, key=lambda row: (row["rule"], row["entity"], row["message"]))


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate a PRD as a projection of an approved _spec.md.")
    parser.add_argument("--spec", type=Path, required=True)
    parser.add_argument("--previous-spec", type=Path)
    parser.add_argument("--prd", type=Path, required=True)
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()
    try:
        findings = validate(args.spec, args.prd, args.previous_spec)
    except (AttributeError, KeyError, TypeError, RecursionError, MemoryError, OverflowError) as error:
        findings = [finding("PRD_SCHEMA", "prd", f"Projection validation failed closed: {type(error).__name__}.")]
    if args.json:
        print(json.dumps(findings, indent=2))
    else:
        print("PASS: no findings" if not findings else "\n".join(f"{row['rule']}: {row['message']}" for row in findings))
    return 1 if findings else 0


if __name__ == "__main__":
    raise SystemExit(main())