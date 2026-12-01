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
PRD_CHECKER = ROOT.parent / "prd-author" / "scripts" / "check_prd_projection.py"
MODULE_SPEC = importlib.util.spec_from_file_location("fde_spec_contract_checker", SPEC_CHECKER)
if MODULE_SPEC is None or MODULE_SPEC.loader is None:
    raise RuntimeError(f"Cannot load canonical spec checker: {SPEC_CHECKER}")
SPEC_MODULE = importlib.util.module_from_spec(MODULE_SPEC)
sys.modules[MODULE_SPEC.name] = SPEC_MODULE
MODULE_SPEC.loader.exec_module(SPEC_MODULE)
MODULE_PRD = importlib.util.spec_from_file_location("fde_prd_projection_checker", PRD_CHECKER)
if MODULE_PRD is None or MODULE_PRD.loader is None:
    raise RuntimeError(f"Cannot load canonical PRD checker: {PRD_CHECKER}")
PRD_MODULE = importlib.util.module_from_spec(MODULE_PRD)
sys.modules[MODULE_PRD.name] = PRD_MODULE
MODULE_PRD.loader.exec_module(PRD_MODULE)


INTERACTION_MODELS = {
    "task-focused-card", "queue", "form", "monitor", "direct-manipulation", "conversational"
}


def finding(rule: str, entity: str, message: str) -> dict[str, str]:
    return {"severity": "error", "rule": rule, "entity": entity, "message": message}


def rows(value: Any) -> list[Any]:
    return value if isinstance(value, list) else []


def text(value: Any) -> bool:
    return isinstance(value, str) and bool(value.strip())


def strings(value: Any) -> list[str]:
    return value if isinstance(value, list) and all(text(item) for item in value) else []


def exact_mapping(value: Any, keys: set[str]) -> bool:
    return isinstance(value, dict) and set(value) == keys


def string_list(value: Any, *, nonempty: bool = False) -> bool:
    return (
        isinstance(value, list)
        and (bool(value) or not nonempty)
        and all(isinstance(item, str) for item in value)
    )


def exact_rows(value: Any, keys: set[str], fields: dict[str, str]) -> bool:
    if not isinstance(value, list):
        return False
    for row in value:
        if not exact_mapping(row, keys):
            return False
        for field_name, field_type in fields.items():
            field_value = row.get(field_name)
            if field_type == "text" and not isinstance(field_value, str):
                return False
            if field_type == "refs" and not string_list(field_value):
                return False
    return True


def manifest_schema_is_valid(payload: Any) -> bool:
    if not exact_mapping(payload, {"execute_conformance"}):
        return False
    manifest = payload["execute_conformance"]
    if not exact_mapping(
        manifest,
        {"spec_ref", "interaction_model", "ia", "prototype", "orphan_report"},
    ):
        return False
    spec_ref = manifest["spec_ref"]
    interaction_model = manifest["interaction_model"]
    ia = manifest["ia"]
    prototype = manifest["prototype"]
    orphan_report = manifest["orphan_report"]
    return (
        exact_mapping(spec_ref, {"id", "version", "content_hash"})
        and isinstance(spec_ref["id"], str)
        and isinstance(spec_ref["version"], int)
        and not isinstance(spec_ref["version"], bool)
        and isinstance(spec_ref["content_hash"], str)
        and exact_mapping(interaction_model, {"kind", "rationale", "journeys"})
        and isinstance(interaction_model["kind"], str)
        and isinstance(interaction_model["rationale"], str)
        and string_list(interaction_model["journeys"])
        and exact_mapping(ia, {"nodes", "actions", "recovery_paths"})
        and exact_rows(
            ia["nodes"],
            {"id", "label", "journeys", "journey_step", "requirements", "state_destinations"},
            {
                "id": "text",
                "label": "text",
                "journeys": "refs",
                "journey_step": "text",
                "requirements": "refs",
                "state_destinations": "refs",
            },
        )
        and exact_rows(
            ia["actions"],
            {"id", "node", "requirement", "acceptance", "destination"},
            {
                "id": "text",
                "node": "text",
                "requirement": "text",
                "acceptance": "refs",
                "destination": "text",
            },
        )
        and exact_rows(
            ia["recovery_paths"],
            {"from", "to"},
            {"from": "text", "to": "text"},
        )
        and exact_mapping(prototype, {"routes", "deferred", "activity_summary"})
        and exact_rows(
            prototype["routes"],
            {"id", "node", "requirements", "interactions", "states"},
            {
                "id": "text",
                "node": "text",
                "requirements": "refs",
                "interactions": "refs",
                "states": "refs",
            },
        )
        and exact_rows(
            prototype["deferred"],
            {"id", "rationale"},
            {"id": "text", "rationale": "text"},
        )
        and exact_mapping(
            prototype["activity_summary"],
            {"rationale", "evidence", "confidence", "uncertainty"},
        )
        and isinstance(prototype["activity_summary"]["rationale"], str)
        and string_list(prototype["activity_summary"]["evidence"])
        and isinstance(prototype["activity_summary"]["confidence"], str)
        and isinstance(prototype["activity_summary"]["uncertainty"], str)
        and exact_mapping(orphan_report, {"nodes", "p0_requirements", "required_states"})
        and string_list(orphan_report["nodes"])
        and string_list(orphan_report["p0_requirements"])
        and string_list(orphan_report["required_states"])
    )


def duplicate_values(value: list[str]) -> bool:
    return len(value) != len(set(value))


def row_map(value: Any) -> dict[str, dict[str, Any]]:
    return {
        row["id"]: row
        for row in rows(value)
        if isinstance(row, dict) and text(row.get("id"))
    }


def owned_journeys(
    requirement: dict[str, Any],
    decisions: dict[str, dict[str, Any]],
) -> set[str]:
    owned: set[str] = set()
    for decision_id in strings(requirement.get("traces")):
        owned.update(
            reference
            for reference in strings(decisions.get(decision_id, {}).get("traces"))
            if reference.startswith("JNY-")
        )
    return owned


def exact_deferred_rows(value: Any) -> bool:
    return (
        isinstance(value, list)
        and all(
            exact_mapping(row, {"id", "rationale"})
            and text(row.get("id"))
            and text(row.get("rationale"))
            for row in value
        )
        and len([row["id"] for row in value])
        == len({row["id"] for row in value})
    )


def validate(spec_path: Path, prd_path: Path, manifest_path: Path) -> list[dict[str, str]]:
    spec_payload, spec_load_findings = SPEC_MODULE.load_contract(spec_path)
    if (
        spec_load_findings
        or not isinstance(spec_payload, dict)
        or not isinstance(spec_payload.get("spec"), dict)
        or not isinstance(spec_payload["spec"].get("metadata"), dict)
    ):
        return [finding("EXEC_SPEC_INVALID", "spec", "Referenced spec must pass canonical validation.")]
    if spec_payload["spec"]["metadata"].get("status") != "approved":
        return [finding("EXEC_SPEC_STATUS", "spec", "Execute source spec must be approved.")]
    if SPEC_MODULE.validate_payload(spec_payload):
        return [finding("EXEC_SPEC_INVALID", "spec", "Referenced spec must pass canonical validation.")]
    if PRD_MODULE.validate(spec_path, prd_path):
        return [finding("EXEC_PRD_INVALID", "prd", "Referenced PRD must pass canonical projection validation.")]
    prd_payload, prd_load_findings = SPEC_MODULE.load_contract(prd_path)
    if (
        prd_load_findings
        or not isinstance(prd_payload, dict)
        or not isinstance(prd_payload.get("prd"), dict)
    ):
        return [finding("EXEC_PRD_INVALID", "prd", "Referenced PRD must pass canonical projection validation.")]
    payload, load_findings = SPEC_MODULE.load_contract(manifest_path)
    if load_findings:
        return [
            finding(row["rule"].replace("SPEC_", "EXEC_"), row["entity"], row["message"])
            for row in load_findings
        ]
    if not manifest_schema_is_valid(payload):
        return [finding("EXEC_SCHEMA", "execute_conformance", "Manifest must match the exact Execute conformance schema.")]

    spec = spec_payload["spec"]
    prd = prd_payload["prd"]
    manifest = payload["execute_conformance"]
    findings: list[dict[str, str]] = []
    metadata = spec["metadata"]
    spec_ref = manifest["spec_ref"]
    if any(
        spec_ref[field] != metadata.get(field)
        for field in ("id", "version", "content_hash")
    ):
        findings.append(finding("EXEC_SPEC_REF", "execute_conformance", "Manifest spec_ref must match the approved spec id, version, and content_hash."))

    journeys = row_map(spec.get("journeys"))
    decisions = row_map(spec.get("design_decisions"))
    requirements = row_map(spec.get("requirements"))
    acceptances = row_map(spec.get("acceptance_scenarios"))
    experience = spec.get("experience", {})
    interactions = row_map(experience.get("interactions"))
    states = row_map(experience.get("states"))
    evidence_ids = set(row_map(spec.get("evidence")))
    p0_requirements = {
        identifier
        for identifier, requirement in requirements.items()
        if requirement.get("priority") == "P0" and requirement.get("status") == "active"
    }
    required_states = {
        identifier
        for identifier, state in states.items()
        if state.get("requirement") in p0_requirements
    }
    requirement_journeys = {
        identifier: owned_journeys(requirement, decisions)
        for identifier, requirement in requirements.items()
    }

    model = manifest["interaction_model"]
    model_journeys = model["journeys"]
    if (
        model["kind"] not in INTERACTION_MODELS
        or not text(model["rationale"])
        or not model_journeys
        or any(identifier not in journeys for identifier in model_journeys)
    ):
        findings.append(finding("EXEC_INTERACTION_MODEL", "interaction_model", "Select an allowed interaction model with rationale and declared journey IDs."))

    ia = manifest["ia"]
    prototype = manifest["prototype"]
    node_rows = ia["nodes"]
    action_rows = ia["actions"]
    route_rows = prototype["routes"]
    all_entity_ids = [
        row["id"] for row in [*node_rows, *action_rows, *route_rows]
    ]
    if duplicate_values(all_entity_ids):
        findings.append(finding("EXEC_DUPLICATE_ID", "execute_conformance", "IA node, action, and prototype route IDs must be globally unique."))

    reference_lists = [
        ("interaction_model.journeys", model_journeys),
        ("activity_summary.evidence", prototype["activity_summary"]["evidence"]),
        ("orphan_report.nodes", manifest["orphan_report"]["nodes"]),
        ("orphan_report.p0_requirements", manifest["orphan_report"]["p0_requirements"]),
        ("orphan_report.required_states", manifest["orphan_report"]["required_states"]),
    ]
    for node in node_rows:
        reference_lists.extend(
            (
                (f"{node['id']}.journeys", node["journeys"]),
                (f"{node['id']}.requirements", node["requirements"]),
                (f"{node['id']}.state_destinations", node["state_destinations"]),
            )
        )
    for action in action_rows:
        reference_lists.append((f"{action['id']}.acceptance", action["acceptance"]))
    for route in route_rows:
        reference_lists.extend(
            (
                (f"{route['id']}.requirements", route["requirements"]),
                (f"{route['id']}.interactions", route["interactions"]),
                (f"{route['id']}.states", route["states"]),
            )
        )
    for entity, references in reference_lists:
        if duplicate_values(references):
            findings.append(finding("EXEC_DUPLICATE_REF", entity, "Reference lists must contain unique IDs."))

    node_by_id = {row["id"]: row for row in node_rows if text(row["id"])}
    valid_nodes: dict[str, dict[str, Any]] = {}
    invalid_node_ids: set[str] = set()
    claimed_requirements: set[str] = set()
    claimed_states: set[str] = set()
    for node in node_rows:
        node_id = node["id"] if text(node["id"]) else "node"
        node_journeys = set(node["journeys"])
        node_requirements = set(node["requirements"])
        node_states = set(node["state_destinations"])
        claimed_requirements.update(node_requirements)
        claimed_states.update(node_states)
        state_owners = {
            states[state_id].get("requirement")
            for state_id in node_states
            if state_id in states
        }
        valid = (
            text(node["id"])
            and text(node["label"])
            and bool(node_journeys)
            and all(journey_id in journeys for journey_id in node_journeys)
            and text(node["journey_step"])
            and all(
                node["journey_step"] in rows(journeys[journey_id].get("steps"))
                for journey_id in node_journeys
                if journey_id in journeys
            )
            and bool(node_requirements)
            and all(requirement_id in requirements for requirement_id in node_requirements)
            and all(
                bool(node_journeys & requirement_journeys.get(requirement_id, set()))
                for requirement_id in node_requirements
            )
            and all(
                any(
                    requirement_id in requirement_journeys.get(candidate_id, set())
                    for candidate_id in node_requirements
                )
                for requirement_id in node_journeys
            )
            and bool(node_states)
            and all(state_id in states for state_id in node_states)
            and state_owners == node_requirements
        )
        if valid:
            valid_nodes[node_id] = node
        else:
            findings.append(finding("EXEC_IA_REF", node_id, "Every IA node must trace to declared journey, requirement, and state destination IDs."))
            invalid_node_ids.add(node_id)

    valid_action_requirements: set[str] = set()
    for action in action_rows:
        action_id = action["id"] if text(action["id"]) else "action"
        requirement_id = action["requirement"]
        node = valid_nodes.get(action["node"])
        acceptance_ids = action["acceptance"]
        destination = states.get(action["destination"])
        claimed_requirements.add(requirement_id)
        claimed_states.add(action["destination"])
        valid = (
            text(action["id"])
            and node is not None
            and requirement_id in requirements
            and requirement_id in node["requirements"]
            and bool(acceptance_ids)
            and all(
                acceptance_id in acceptances
                and acceptances[acceptance_id].get("requirement") == requirement_id
                and acceptance_id in strings(requirements[requirement_id].get("acceptance"))
                for acceptance_id in acceptance_ids
            )
            and destination is not None
            and destination.get("requirement") == requirement_id
            and action["destination"] in node["state_destinations"]
        )
        if valid:
            valid_action_requirements.add(requirement_id)
        else:
            findings.append(finding("EXEC_ACTION_REF", action_id, "Every IA action must follow its node's canonical REQ to AC and destination STATE ownership."))

    valid_route_nodes: set[str] = set()
    route_requirements: set[str] = set()
    route_states: set[str] = set()
    for route in route_rows:
        route_id = route["id"] if text(route["id"]) else "route"
        node = valid_nodes.get(route["node"])
        requirement_ids = set(route["requirements"])
        interaction_ids = route["interactions"]
        state_ids = route["states"]
        claimed_requirements.update(requirement_ids)
        claimed_states.update(state_ids)
        interaction_owners = {
            interactions[interaction_id].get("requirement")
            for interaction_id in interaction_ids
            if interaction_id in interactions
        }
        state_owners = {
            states[state_id].get("requirement")
            for state_id in state_ids
            if state_id in states
        }
        valid = (
            text(route["id"])
            and node is not None
            and bool(requirement_ids)
            and requirement_ids.issubset(set(node["requirements"]))
            and all(requirement_id in requirements for requirement_id in requirement_ids)
            and bool(interaction_ids)
            and all(interaction_id in interactions for interaction_id in interaction_ids)
            and interaction_owners == requirement_ids
            and all(
                interactions[interaction_id].get("journey") in node["journeys"]
                for interaction_id in interaction_ids
                if interaction_id in interactions
            )
            and bool(state_ids)
            and all(state_id in states for state_id in state_ids)
            and set(state_ids).issubset(set(node["state_destinations"]))
            and state_owners == requirement_ids
        )
        if valid:
            valid_route_nodes.add(route["node"])
            route_requirements.update(requirement_ids)
            route_states.update(state_ids)
        else:
            findings.append(finding("EXEC_PROTOTYPE_REF", route_id, "Prototype routes must follow their IA node's canonical REQ to UX and STATE ownership."))

    canonical_recovery_edges = {
        (state_id, destination)
        for state_id, state in states.items()
        for destination in strings(state.get("recovery"))
    }
    recovery_rows = ia["recovery_paths"]
    recovery_edges = [(row["from"], row["to"]) for row in recovery_rows]
    if (
        len(recovery_edges) != len(set(recovery_edges))
        or any(source not in states or destination not in states for source, destination in recovery_edges)
        or set(recovery_edges) != canonical_recovery_edges
    ):
        findings.append(finding("EXEC_RECOVERY_PATH", "ia.recovery_paths", "Recovery paths must be unique declared STATE edges and exactly match the canonical spec recovery graph."))

    activity_summary = prototype["activity_summary"]
    if (
        not text(activity_summary["rationale"])
        or not activity_summary["evidence"]
        or duplicate_values(activity_summary["evidence"])
        or any(identifier not in evidence_ids for identifier in activity_summary["evidence"])
        or not text(activity_summary["confidence"])
        or not text(activity_summary["uncertainty"])
    ):
        findings.append(finding("EXEC_ACTIVITY_SUMMARY", "prototype.activity_summary", "Activity summary requires non-empty rationale, unique declared evidence, confidence, and uncertainty."))

    node_requirements = {
        requirement_id
        for node in valid_nodes.values()
        for requirement_id in node["requirements"]
    }
    node_states = {
        state_id
        for node in valid_nodes.values()
        for state_id in node["state_destinations"]
    }
    ia_requirements = node_requirements & valid_action_requirements
    implemented_requirements = ia_requirements & route_requirements
    implemented_states = node_states & route_states

    manifest_deferred = prototype["deferred"]
    prd_deferred = prd.get("deferred")
    prd_declares_deferred = "deferred" in prd
    allowed_deferred = p0_requirements | required_states
    valid_deferrals = exact_deferred_rows(manifest_deferred)
    if prd_declares_deferred:
        valid_deferrals = valid_deferrals and exact_deferred_rows(prd_deferred)
    else:
        valid_deferrals = valid_deferrals and not manifest_deferred
        prd_deferred = []
    manifest_deferred_map = {
        row["id"]: row["rationale"]
        for row in manifest_deferred
        if isinstance(row, dict) and text(row.get("id")) and text(row.get("rationale"))
    }
    prd_deferred_map = {
        row["id"]: row["rationale"]
        for row in rows(prd_deferred)
        if isinstance(row, dict) and text(row.get("id")) and text(row.get("rationale"))
    }
    deferred_ids = set(manifest_deferred_map)
    valid_deferrals = (
        valid_deferrals
        and manifest_deferred_map == prd_deferred_map
        and deferred_ids.issubset(allowed_deferred)
        and not deferred_ids.intersection(claimed_requirements | claimed_states)
    )
    if not valid_deferrals:
        findings.append(finding("EXEC_DEFERRAL", "prototype.deferred", "Deferrals must be unique exact PRD-authorized {id, rationale} rows for unimplemented active P0 REQ or required STATE IDs."))
        deferred_ids = set()

    missing_requirements = p0_requirements - implemented_requirements - deferred_ids
    missing_states = required_states - implemented_states - deferred_ids
    computed_orphans = invalid_node_ids | (set(node_by_id) - valid_route_nodes)
    report = manifest["orphan_report"]
    report_nodes = set(report["nodes"])
    report_requirements = set(report["p0_requirements"])
    report_states = set(report["required_states"])
    if (
        report_nodes != computed_orphans
        or report_requirements != missing_requirements
        or report_states != missing_states
    ):
        findings.append(finding("EXEC_ORPHAN_REPORT", "orphan_report", "Orphan report must exactly equal the computed node, active P0 requirement, and required state sets."))
    if computed_orphans or report_nodes:
        findings.append(finding("EXEC_ORPHAN_NODE", "orphan_report.nodes", "IA orphan report must be empty before handoff."))
    if missing_requirements or report_requirements:
        findings.append(finding("EXEC_P0_COVERAGE", "orphan_report.p0_requirements", "Every active P0 requirement must be implemented or explicitly deferred."))
    if missing_states or report_states:
        findings.append(finding("EXEC_STATE_COVERAGE", "orphan_report.required_states", "Every required P0 state must be represented or explicitly deferred."))

    return sorted(findings, key=lambda row: (row["rule"], row["entity"], row["message"]))


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate Execute IA/UI conformance to an approved spec.")
    parser.add_argument("--spec", type=Path, required=True)
    parser.add_argument("--prd", type=Path, required=True)
    parser.add_argument("--manifest", type=Path, required=True)
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()
    try:
        findings = validate(args.spec, args.prd, args.manifest)
    except (AttributeError, KeyError, TypeError, ValueError, RecursionError, MemoryError, OverflowError) as error:
        findings = [finding("EXEC_SCHEMA", "execute_conformance", f"Validation failed closed: {type(error).__name__}.")]
    print(json.dumps(findings, indent=2) if args.json else ("PASS: no findings" if not findings else "\n".join(row["rule"] for row in findings)))
    return 1 if findings else 0


if __name__ == "__main__":
    raise SystemExit(main())