#!/usr/bin/env python3
"""Validate semantic traceability in an FDE product-design spec contract."""
from __future__ import annotations

import argparse
import base64
import copy
import datetime as datetime_module
import hashlib
import json
import math
import re
import sys
from pathlib import Path
from typing import Any

import yaml


MAX_INPUT_BYTES = 1_048_576
MAX_YAML_DEPTH = 100
MARKDOWN_YAML_FENCE = re.compile(
    r"^[ \t]*```yaml[ \t]*\r?\n(?P<body>.*?)(?:\r?\n)?^[ \t]*```[ \t]*$",
    re.MULTILINE | re.DOTALL,
)
MARKDOWN_YAML_OPENER = re.compile(r"^[ \t]*```yaml[ \t]*$", re.MULTILINE)
REQUIRED_SECTIONS = {
    "metadata": dict,
    "authority": dict,
    "objective": dict,
    "evidence": list,
    "jobs": list,
    "journeys": list,
    "serves": dict,
    "boundaries": dict,
    "inputs": list,
    "design_decisions": list,
    "requirements": list,
    "experience": dict,
    "acceptance_scenarios": list,
    "tests": list,
    "metrics": list,
    "agents": list,
    "guardrails": list,
    "traceability": list,
    "stages": list,
    "change_log": list,
}
ENTITY_ID_PATTERN = re.compile(r"^(EVID|JTBD|JNY|DD|REQ|UX|STATE|AC|TEST|METRIC|GATE)-[A-Za-z0-9][A-Za-z0-9._-]*$")
SPEC_ID_PATTERN = re.compile(r"^SPEC-[a-z0-9][a-z0-9-]*$")
STATE_KINDS = (
    "initial",
    "loading",
    "empty",
    "partial",
    "success",
    "validation-error",
    "system-error",
    "offline",
    "unauthorized",
    "destructive-confirmation",
    "destructive-undo",
    "stale-conflict",
)
STAGE_IDS = (
    "01-understand",
    "02-identify",
    "03-execute",
    "04-validate",
    "05-ship",
)
EVIDENCE_CLASSES = {"observed", "reported", "assumed"}
REQUIREMENT_PRIORITIES = {"P0", "P1", "P2"}
REQUIREMENT_STATUSES = {"active", "retired"}
TEST_KINDS = {"unit", "integration", "e2e", "golden"}
TEST_RESULTS = {"planned", "passed", "failed"}
GATE_OPERATORS = {"==", "!=", ">", ">=", "<", "<="}
CHANGE_METADATA_FIELDS = {
    "version",
    "status",
    "approved_by",
    "approved_at",
    "supersedes",
    "content_hash",
}
GATE_VERIFIER_KINDS = {"command", "checklist"}

Registry = dict[str, tuple[str, dict[str, Any], str]]


class DuplicateKeyError(yaml.YAMLError):
    """Raised when a YAML mapping repeats a key."""


class AliasNotAllowedError(yaml.YAMLError):
    """Raised when YAML uses an alias."""


class NonStringKeyError(yaml.YAMLError):
    """Raised when YAML uses a non-string mapping key."""


class YamlDepthError(yaml.YAMLError):
    """Raised when YAML nesting exceeds the parser resource limit."""


class StrictSafeLoader(yaml.SafeLoader):
    """SafeLoader variant that rejects duplicate keys and aliases."""

    def compose_node(self, parent: Any, index: Any) -> yaml.Node:
        if self.check_event(yaml.AliasEvent):
            event = self.peek_event()
            raise AliasNotAllowedError(
                f"YAML aliases are not allowed at line {event.start_mark.line + 1}, "
                f"column {event.start_mark.column + 1}."
            )
        depth = getattr(self, "_contract_depth", 0) + 1
        if depth > MAX_YAML_DEPTH:
            raise YamlDepthError(
                f"YAML nesting exceeds the maximum depth of {MAX_YAML_DEPTH}."
            )
        self._contract_depth = depth
        try:
            return super().compose_node(parent, index)
        finally:
            self._contract_depth -= 1

    def construct_mapping(self, node: yaml.MappingNode, deep: bool = False) -> dict[Any, Any]:
        if not isinstance(node, yaml.MappingNode):
            return super().construct_mapping(node, deep=deep)
        self.flatten_mapping(node)
        seen: set[Any] = set()
        for key_node, _ in node.value:
            key = self.construct_object(key_node, deep=False)
            if not isinstance(key, str):
                raise NonStringKeyError(
                    f"Mapping key {key!r} at line {key_node.start_mark.line + 1}, "
                    f"column {key_node.start_mark.column + 1} must be a string."
                )
            try:
                duplicate = key in seen
            except TypeError as error:
                raise yaml.constructor.ConstructorError(
                    "while constructing a mapping",
                    node.start_mark,
                    "found an unhashable key",
                    key_node.start_mark,
                ) from error
            if duplicate:
                raise DuplicateKeyError(
                    f"Duplicate mapping key {key!r} at line {key_node.start_mark.line + 1}, "
                    f"column {key_node.start_mark.column + 1}."
                )
            seen.add(key)
        return super().construct_mapping(node, deep=deep)


def finding(rule: str, entity: str, message: str, severity: str = "error") -> dict[str, str]:
    return {
        "severity": str(severity),
        "rule": str(rule),
        "entity": str(entity),
        "message": str(message),
    }


def sorted_findings(rows: list[dict[str, str]]) -> list[dict[str, str]]:
    return sorted(
        rows,
        key=lambda row: (
            row["severity"],
            row["rule"],
            row["entity"],
            row["message"],
        ),
    )


def nonempty_text(value: Any) -> bool:
    return isinstance(value, str) and bool(value.strip())


def mapping(value: Any) -> dict[str, Any]:
    return value if isinstance(value, dict) else {}


def sequence(value: Any) -> list[Any]:
    return value if isinstance(value, list) else []


def references(value: Any) -> tuple[list[str], bool]:
    if value is None:
        return [], True
    if isinstance(value, str):
        return [value], True
    if isinstance(value, list) and all(isinstance(item, str) for item in value):
        return value, True
    return [], False


def nonempty_string_list(value: Any) -> bool:
    return (
        isinstance(value, list)
        and bool(value)
        and all(nonempty_text(item) for item in value)
    )


def string_list(value: Any, *, nonempty: bool = True) -> bool:
    return (
        isinstance(value, list)
        and (bool(value) or not nonempty)
        and all(nonempty_text(item) for item in value)
    )


def unique_string_list(value: Any, *, nonempty: bool = True) -> bool:
    return (
        string_list(value, nonempty=nonempty)
        and len(value) == len(set(value))
    )


def scalar_enum(value: Any, allowed: set[str]) -> bool:
    return isinstance(value, str) and value in allowed


def finite_number(value: Any) -> bool:
    return (
        isinstance(value, (int, float))
        and not isinstance(value, bool)
        and math.isfinite(value)
    )


def metric_value_pair_is_valid(baseline: Any, target: Any) -> bool:
    if finite_number(baseline) and finite_number(target):
        return True
    return nonempty_text(baseline) and nonempty_text(target)


def metric_schema_is_valid(metric: Any) -> bool:
    return (
        isinstance(metric, dict)
        and nonempty_text(metric.get("measure"))
        and metric_value_pair_is_valid(metric.get("baseline"), metric.get("target"))
        and nonempty_text(metric.get("window"))
        and nonempty_text(metric.get("source"))
        and unique_string_list(metric.get("requirements"))
    )


def iso_date(value: Any) -> str | None:
    if isinstance(value, datetime_module.datetime):
        return None
    if isinstance(value, datetime_module.date):
        return value.isoformat()
    if not isinstance(value, str):
        return None
    try:
        parsed = datetime_module.date.fromisoformat(value)
    except ValueError:
        return None
    return parsed.isoformat() if parsed.isoformat() == value else None


def canonical_value(value: Any) -> Any:
    if isinstance(value, dict):
        if not all(isinstance(key, str) for key in value):
            raise NonStringKeyError("Canonical mappings require string keys.")
        return {key: canonical_value(item) for key, item in value.items()}
    if isinstance(value, list):
        return [canonical_value(item) for item in value]
    if isinstance(value, tuple):
        return [canonical_value(item) for item in value]
    if isinstance(value, set):
        items = [canonical_value(item) for item in value]
        return sorted(
            items,
            key=lambda item: json.dumps(item, ensure_ascii=True, sort_keys=True),
        )
    if isinstance(value, bytes):
        return {"$bytes": base64.b64encode(value).decode("ascii")}
    if isinstance(value, (datetime_module.date, datetime_module.datetime)):
        return value.isoformat()
    return value


def canonical_content_hash(payload: dict[str, Any]) -> str:
    canonical = copy.deepcopy(payload)
    metadata = mapping(mapping(canonical.get("spec")).get("metadata"))
    metadata.pop("content_hash", None)
    serialized = json.dumps(
        canonical_value(canonical),
        ensure_ascii=True,
        separators=(",", ":"),
        sort_keys=True,
    ).encode("utf-8")
    return f"sha256:{hashlib.sha256(serialized).hexdigest()}"


def load_contract(path: Path) -> tuple[Any | None, list[dict[str, str]]]:
    try:
        with path.open("rb") as handle:
            raw = handle.read(MAX_INPUT_BYTES + 1)
    except OSError as error:
        return None, [finding("INPUT_READ", "spec", f"Cannot read input: {error}")]
    if len(raw) > MAX_INPUT_BYTES:
        return None, [
            finding(
                "INPUT_TOO_LARGE",
                "spec",
                f"Input exceeds the {MAX_INPUT_BYTES}-byte maximum.",
            )
        ]
    try:
        text = raw.decode("utf-8")
    except UnicodeDecodeError as error:
        return None, [finding("SPEC_PARSE", "spec", f"Input is not UTF-8: {error}")]

    suffix = path.suffix.lower()
    if suffix == ".md":
        fences = list(MARKDOWN_YAML_FENCE.finditer(text))
        openers = MARKDOWN_YAML_OPENER.findall(text)
        if len(fences) != 1 or len(openers) != 1:
            return None, [
                finding(
                    "MARKDOWN_FENCE_COUNT",
                    "spec",
                    "Markdown input must contain exactly one complete ```yaml fenced contract.",
                )
            ]
        text = fences[0].group("body")
    elif suffix not in {".yaml", ".yml"}:
        return None, [
            finding(
                "INPUT_FORMAT",
                "spec",
                "Input must use .yaml, .yml, or .md.",
            )
        ]

    try:
        return yaml.load(text, Loader=StrictSafeLoader), []
    except DuplicateKeyError as error:
        return None, [finding("YAML_DUPLICATE_KEY", "spec", str(error))]
    except AliasNotAllowedError as error:
        return None, [finding("YAML_ALIAS", "spec", str(error))]
    except NonStringKeyError as error:
        return None, [finding("YAML_NON_STRING_KEY", "spec", str(error))]
    except YamlDepthError as error:
        return None, [finding("SPEC_PARSE", "spec", str(error))]
    except (RecursionError, MemoryError, OverflowError) as error:
        return None, [
            finding(
                "SPEC_PARSE",
                "spec",
                f"Cannot parse YAML within resource limits: {type(error).__name__}.",
            )
        ]
    except yaml.YAMLError as error:
        return None, [finding("SPEC_PARSE", "spec", f"Cannot parse YAML: {error}")]


def section_rows(spec: dict[str, Any], section_name: str) -> list[Any]:
    return sequence(spec.get(section_name))


def entity_groups(spec: dict[str, Any]) -> list[tuple[str, str, list[Any]]]:
    experience = mapping(spec.get("experience"))
    stage_gates: list[Any] = []
    for stage in section_rows(spec, "stages"):
        if isinstance(stage, dict) and isinstance(stage.get("gate"), dict):
            stage_gates.append(stage["gate"])
    return [
        ("evidence", "EVID", section_rows(spec, "evidence")),
        ("jobs", "JTBD", section_rows(spec, "jobs")),
        ("journeys", "JNY", section_rows(spec, "journeys")),
        ("design_decisions", "DD", section_rows(spec, "design_decisions")),
        ("requirements", "REQ", section_rows(spec, "requirements")),
        ("experience.interactions", "UX", sequence(experience.get("interactions"))),
        ("experience.states", "STATE", sequence(experience.get("states"))),
        ("acceptance_scenarios", "AC", section_rows(spec, "acceptance_scenarios")),
        ("tests", "TEST", section_rows(spec, "tests")),
        ("metrics", "METRIC", section_rows(spec, "metrics")),
        ("stages.gate", "GATE", stage_gates),
    ]


def build_registry(spec: dict[str, Any], findings: list[dict[str, str]]) -> Registry:
    registry: Registry = {}
    for section_name, expected_prefix, rows in entity_groups(spec):
        for index, row in enumerate(rows):
            location = f"{section_name}[{index}]"
            if not isinstance(row, dict):
                findings.append(
                    finding("ENTITY_SHAPE", location, "Entity row must be a mapping.")
                )
                continue
            entity_id = row.get("id")
            if not nonempty_text(entity_id):
                findings.append(
                    finding("ENTITY_ID_REQUIRED", location, "Entity must declare a string id.")
                )
                continue
            if not ENTITY_ID_PATTERN.fullmatch(entity_id) or not entity_id.startswith(
                f"{expected_prefix}-"
            ):
                findings.append(
                    finding(
                        "ENTITY_ID_PREFIX",
                        entity_id,
                        f"Entity in {section_name} must use the {expected_prefix}- prefix.",
                    )
                )
            if entity_id in registry:
                findings.append(
                    finding(
                        "ENTITY_ID_DUPLICATE",
                        entity_id,
                        f"ID is already declared at {registry[entity_id][2]}.",
                    )
                )
                continue
            registry[entity_id] = (expected_prefix, row, location)
    return registry


def validate_reference_field(
    value: Any,
    allowed_types: set[str],
    entity: str,
    field_name: str,
    registry: Registry,
    findings: list[dict[str, str]],
) -> list[str]:
    reference_ids, valid_shape = references(value)
    if not valid_shape:
        findings.append(
            finding(
                "REFERENCE_SHAPE",
                entity,
                f"{field_name} must be an ID or list of IDs.",
            )
        )
        return []
    for reference_id in reference_ids:
        if reference_id not in registry:
            findings.append(
                finding(
                    "REFERENCE_UNRESOLVED",
                    entity,
                    f"{field_name} references undeclared {reference_id}.",
                )
            )
        elif registry[reference_id][0] not in allowed_types:
            findings.append(
                finding(
                    "REFERENCE_TYPE",
                    entity,
                    f"{field_name} requires {sorted(allowed_types)} but references {reference_id}.",
                )
            )
    return reference_ids


def validate_required_shape(spec: dict[str, Any], findings: list[dict[str, str]]) -> None:
    for section_name, expected_type in REQUIRED_SECTIONS.items():
        if section_name not in spec:
            findings.append(
                finding(
                    "SPEC_REQUIRED_SECTION",
                    section_name,
                    f"Required section `{section_name}` is missing.",
                )
            )
        elif not isinstance(spec[section_name], expected_type):
            findings.append(
                finding(
                    "SPEC_SECTION_TYPE",
                    section_name,
                    f"Section must be a {expected_type.__name__}.",
                )
            )
    if "change_control" in spec and not isinstance(spec["change_control"], dict):
        findings.append(
            finding("SPEC_SECTION_TYPE", "change_control", "Section must be a dict.")
        )
    elif isinstance(spec.get("change_control"), dict):
        change_control = spec["change_control"]
        if "changed_ids" in change_control and not unique_string_list(
            change_control.get("changed_ids"), nonempty=False
        ):
            findings.append(
                finding(
                    "CHANGE_IMPACT_SET",
                    "change_control",
                    "changed_ids must be a list of unique non-empty strings.",
                )
            )
        if "retired_ids" in change_control and not unique_string_list(
            change_control.get("retired_ids"), nonempty=False
        ):
            findings.append(
                finding(
                    "CHANGE_RETIRED_SET",
                    "change_control",
                    "retired_ids must be a list of unique non-empty strings.",
                )
            )

    metadata = mapping(spec.get("metadata"))
    for field_name in (
        "id",
        "version",
        "status",
        "owner",
        "approved_by",
        "approved_at",
        "supersedes",
        "content_hash",
    ):
        if field_name not in metadata:
            findings.append(
                finding(
                    "METADATA_FIELDS",
                    "metadata",
                    f"metadata.{field_name} is required.",
                )
            )
    spec_id = metadata.get("id")
    if spec_id is not None and (
        not isinstance(spec_id, str) or not SPEC_ID_PATTERN.fullmatch(spec_id)
    ):
        findings.append(
            finding("METADATA_FIELDS", "metadata.id", "Spec id must match SPEC-<slug>.")
        )
    version = metadata.get("version")
    if version is not None and (
        not isinstance(version, int) or isinstance(version, bool) or version < 1
    ):
        findings.append(
            finding("METADATA_FIELDS", "metadata.version", "Version must be a positive integer.")
        )
    if not scalar_enum(metadata.get("status"), {"draft", "approved", "superseded"}):
        findings.append(
            finding(
                "METADATA_FIELDS",
                "metadata.status",
                "Status must be draft, approved, or superseded.",
            )
        )
    if not nonempty_text(metadata.get("owner")):
        findings.append(
            finding("METADATA_FIELDS", "metadata.owner", "A named owner is required.")
        )

    authority = mapping(spec.get("authority"))
    authority_contract = {
        "product_behavior": "_spec.md",
        "downstream_changes": "change-proposal",
        "technical_plans": "implementation-only",
    }
    for field_name, expected_value in authority_contract.items():
        if authority.get(field_name) != expected_value:
            findings.append(
                finding(
                    "AUTHORITY_DECLARATION",
                    f"authority.{field_name}",
                    f"Local authority declaration must be {expected_value!r}.",
                )
            )

    boundaries = mapping(spec.get("boundaries"))
    for tier in ("always", "ask_first", "never"):
        rules = boundaries.get(tier)
        if not isinstance(rules, list) or not rules or not all(nonempty_text(rule) for rule in rules):
            findings.append(
                finding(
                    "BOUNDARY_TIER",
                    f"boundaries.{tier}",
                    "Boundary tier must be a non-empty list of rules.",
                )
            )

    experience = mapping(spec.get("experience"))
    for field_name in ("interactions", "states", "state_disposition"):
        if field_name not in experience or not isinstance(experience.get(field_name), list):
            findings.append(
                finding(
                    "SPEC_REQUIRED_FIELD",
                    f"experience.{field_name}",
                    "Experience field must be a list.",
                )
            )


def validate_metadata_hash(payload: dict[str, Any], findings: list[dict[str, str]]) -> None:
    spec = mapping(payload.get("spec"))
    metadata = mapping(spec.get("metadata"))
    status = metadata.get("status")
    content_hash = metadata.get("content_hash")
    if scalar_enum(status, {"approved", "superseded"}):
        if not nonempty_text(metadata.get("approved_by")) or not metadata.get("approved_at"):
            findings.append(
                finding(
                    "CHANGE_REAPPROVAL",
                    metadata.get("id", "spec"),
                    "Approved or superseded specs require approved_by and approved_at.",
                )
            )
        expected_hash = canonical_content_hash(payload)
        if content_hash != expected_hash:
            findings.append(
                finding(
                    "CONTENT_HASH",
                    metadata.get("id", "spec"),
                    f"content_hash must equal canonical hash {expected_hash}.",
                )
            )
    elif status == "draft" and content_hash not in {None, ""}:
        findings.append(
            finding("CONTENT_HASH", metadata.get("id", "spec"), "Draft specs cannot carry an approved content hash.")
        )


def validate_entity_schemas(
    spec: dict[str, Any], registry: Registry, findings: list[dict[str, str]]
) -> None:
    for evidence in section_rows(spec, "evidence"):
        if not isinstance(evidence, dict):
            continue
        evidence_id = evidence.get("id", "evidence")
        evidence_class = evidence.get("class")
        if not scalar_enum(evidence_class, EVIDENCE_CLASSES):
            findings.append(
                finding(
                    "EVIDENCE_SCHEMA",
                    evidence_id,
                    f"Evidence class must be one of {sorted(EVIDENCE_CLASSES)}.",
                )
            )
        elif evidence_class in {"observed", "reported"}:
            if not nonempty_text(evidence.get("source")):
                findings.append(
                    finding(
                        "EVIDENCE_SCHEMA",
                        evidence_id,
                        "Observed and reported evidence requires a non-empty string source.",
                    )
                )
        else:
            missing_fields = [
                field_name
                for field_name in ("owner", "validation_trigger", "expiry")
                if not nonempty_text(evidence.get(field_name))
            ]
            if missing_fields:
                findings.append(
                    finding(
                        "ASSUMPTION_FIELDS",
                        evidence_id,
                        f"Assumption requires non-empty string {', '.join(missing_fields)}.",
                    )
                )

    for requirement in section_rows(spec, "requirements"):
        if not isinstance(requirement, dict):
            continue
        requirement_id = requirement.get("id", "requirement")
        invalid_fields: list[str] = []
        if not scalar_enum(requirement.get("status"), REQUIREMENT_STATUSES):
            invalid_fields.append("status (active or retired)")
        if not scalar_enum(requirement.get("priority"), REQUIREMENT_PRIORITIES):
            invalid_fields.append("priority (P0, P1, or P2)")
        if not nonempty_text(requirement.get("behavior")):
            invalid_fields.append("behavior")
        if not nonempty_text(requirement.get("owner")):
            invalid_fields.append("owner")
        if invalid_fields:
            findings.append(
                finding(
                    "REQUIREMENT_SCHEMA",
                    requirement_id,
                    f"Requirement needs valid {', '.join(invalid_fields)}.",
                )
            )

    for test in section_rows(spec, "tests"):
        if not isinstance(test, dict):
            continue
        test_id = test.get("id", "test")
        invalid_fields: list[str] = []
        if not scalar_enum(test.get("kind"), TEST_KINDS):
            invalid_fields.append("kind")
        if not nonempty_text(test.get("evidence_path")):
            invalid_fields.append("evidence_path")
        if not scalar_enum(test.get("result"), TEST_RESULTS):
            invalid_fields.append("result")
        if invalid_fields:
            findings.append(
                finding(
                    "TEST_SCHEMA",
                    test_id,
                    f"Test needs valid {', '.join(invalid_fields)}.",
                )
            )
        acceptance_ids = test.get("acceptance")
        if not nonempty_string_list(acceptance_ids) or any(
            acceptance_id not in registry or registry[acceptance_id][0] != "AC"
            for acceptance_id in acceptance_ids
        ):
            findings.append(
                finding(
                    "TEST_ACCEPTANCE",
                    test_id,
                    "Test or golden case must trace to at least one declared AC ID.",
                )
            )

    for metric in section_rows(spec, "metrics"):
        if not isinstance(metric, dict):
            continue
        if not metric_schema_is_valid(metric):
            findings.append(
                finding(
                    "METRIC_SCHEMA",
                    metric.get("id", "metric"),
                    "Metric requires measure, same-type numeric or string baseline/target, window, source, and a non-empty unique requirements list.",
                )
            )


def validate_change_log_schema(
    spec: dict[str, Any], findings: list[dict[str, str]]
) -> None:
    metadata = mapping(spec.get("metadata"))
    spec_id = metadata.get("id", "spec")
    rows = section_rows(spec, "change_log")
    latest = rows[-1] if rows and isinstance(rows[-1], dict) else None
    if latest is None:
        findings.append(
            finding("CHANGE_LOG", spec_id, "change_log needs a latest mapping row.")
        )
        return

    approved_status = scalar_enum(metadata.get("status"), {"approved", "superseded"})
    valid_approver = (
        nonempty_text(latest.get("approved_by"))
        if approved_status
        else latest.get("approved_by") is None
        or nonempty_text(latest.get("approved_by"))
    )
    valid = (
        isinstance(latest.get("version"), int)
        and not isinstance(latest.get("version"), bool)
        and latest.get("version") == metadata.get("version")
        and iso_date(latest.get("date")) is not None
        and unique_string_list(latest.get("changed_ids"))
        and nonempty_text(latest.get("reason"))
        and nonempty_string_list(latest.get("evidence"))
        and valid_approver
    )
    if approved_status:
        valid = (
            valid
            and latest.get("approved_by") == metadata.get("approved_by")
            and iso_date(latest.get("date")) == iso_date(metadata.get("approved_at"))
        )
    if not valid:
        findings.append(
            finding(
                "CHANGE_LOG",
                spec_id,
                "Latest change_log row must match metadata version/approval and contain an ISO date, non-empty changed_ids, reason, evidence IDs, and valid approved_by.",
            )
        )


def validate_general_references(
    spec: dict[str, Any], registry: Registry, findings: list[dict[str, str]]
) -> None:
    serves = mapping(spec.get("serves"))
    archetype_ids: set[str] = set()
    for index, archetype in enumerate(sequence(serves.get("archetypes"))):
        if not isinstance(archetype, dict) or not re.fullmatch(
            r"A[1-9][0-9]*", str(archetype.get("id", ""))
        ):
            findings.append(
                finding(
                    "SERVES_ID",
                    f"serves.archetypes[{index}]",
                    "Archetype must declare a unique A<number> id.",
                )
            )
            continue
        archetype_id = archetype["id"]
        if archetype_id in archetype_ids:
            findings.append(finding("SERVES_ID", archetype_id, "Archetype id is duplicated."))
        archetype_ids.add(archetype_id)

    problem_ids: set[str] = set()
    for index, problem in enumerate(sequence(serves.get("problem_classes"))):
        if not isinstance(problem, dict) or not re.fullmatch(
            r"PC[1-9][0-9]*", str(problem.get("id", ""))
        ):
            findings.append(
                finding(
                    "SERVES_ID",
                    f"serves.problem_classes[{index}]",
                    "Problem class must declare a unique PC<number> id.",
                )
            )
            continue
        problem_id = problem["id"]
        if problem_id in problem_ids:
            findings.append(finding("SERVES_ID", problem_id, "Problem-class id is duplicated."))
        problem_ids.add(problem_id)
        felt_by, valid_shape = references(problem.get("felt_by"))
        if not valid_shape or any(archetype_id not in archetype_ids for archetype_id in felt_by):
            findings.append(
                finding(
                    "SERVES_REFERENCE",
                    problem_id,
                    "felt_by must reference declared archetype IDs.",
                )
            )

    objective = mapping(spec.get("objective"))
    validate_reference_field(
        objective.get("evidence"), {"EVID"}, "objective", "evidence", registry, findings
    )
    validate_reference_field(
        objective.get("metrics"), {"METRIC"}, "objective", "metrics", registry, findings
    )

    for row in section_rows(spec, "jobs"):
        if isinstance(row, dict) and nonempty_text(row.get("id")):
            validate_reference_field(
                row.get("evidence"), {"EVID"}, row["id"], "evidence", registry, findings
            )
    for row in section_rows(spec, "journeys"):
        if isinstance(row, dict) and nonempty_text(row.get("id")):
            validate_reference_field(row.get("job"), {"JTBD"}, row["id"], "job", registry, findings)
            validate_reference_field(
                row.get("evidence"), {"EVID"}, row["id"], "evidence", registry, findings
            )
            if row.get("archetype") not in archetype_ids:
                findings.append(
                    finding(
                        "SERVES_REFERENCE",
                        row["id"],
                        "Journey archetype must reference a declared archetype ID.",
                    )
                )
    validate_reference_field(serves.get("jobs"), {"JTBD"}, "serves", "jobs", registry, findings)
    validate_reference_field(
        serves.get("journeys"), {"JNY"}, "serves", "journeys", registry, findings
    )
    for index, row in enumerate(section_rows(spec, "inputs")):
        if isinstance(row, dict):
            validate_reference_field(
                row.get("evidence"),
                {"EVID"},
                f"inputs[{index}]",
                "evidence",
                registry,
                findings,
            )
    for row in section_rows(spec, "design_decisions"):
        if isinstance(row, dict) and nonempty_text(row.get("id")):
            validate_reference_field(
                row.get("traces"), {"EVID", "JNY"}, row["id"], "traces", registry, findings
            )
    for row in section_rows(spec, "requirements"):
        if isinstance(row, dict) and nonempty_text(row.get("id")):
            validate_reference_field(row.get("traces"), {"DD"}, row["id"], "traces", registry, findings)
            validate_reference_field(
                row.get("acceptance"), {"AC"}, row["id"], "acceptance", registry, findings
            )
            validate_reference_field(
                row.get("metrics"), {"METRIC"}, row["id"], "metrics", registry, findings
            )
    experience = mapping(spec.get("experience"))
    for row in sequence(experience.get("interactions")):
        if isinstance(row, dict) and nonempty_text(row.get("id")):
            validate_reference_field(
                row.get("requirement"), {"REQ"}, row["id"], "requirement", registry, findings
            )
            if row.get("journey") is not None:
                validate_reference_field(
                    row.get("journey"), {"JNY"}, row["id"], "journey", registry, findings
                )
    for row in sequence(experience.get("states")):
        if isinstance(row, dict) and nonempty_text(row.get("id")):
            validate_reference_field(
                row.get("requirement"), {"REQ"}, row["id"], "requirement", registry, findings
            )
    for row in section_rows(spec, "acceptance_scenarios"):
        if isinstance(row, dict) and nonempty_text(row.get("id")):
            validate_reference_field(
                row.get("requirement"), {"REQ"}, row["id"], "requirement", registry, findings
            )
            validate_reference_field(
                row.get("interaction_refs"), {"UX"}, row["id"], "interaction_refs", registry, findings
            )
    for row in section_rows(spec, "metrics"):
        if isinstance(row, dict) and nonempty_text(row.get("id")):
            requirement_value = row.get("requirements", row.get("requirement"))
            validate_reference_field(
                requirement_value, {"REQ"}, row["id"], "requirements", registry, findings
            )
    for index, row in enumerate(section_rows(spec, "guardrails")):
        if isinstance(row, dict):
            validate_reference_field(
                row.get("traces"),
                {"EVID", "JNY", "DD", "REQ"},
                f"guardrails[{index}]",
                "traces",
                registry,
                findings,
            )
    for index, row in enumerate(section_rows(spec, "agents")):
        if not isinstance(row, dict):
            continue
        agent_problem_ids, valid_shape = references(row.get("problem_classes"))
        if not valid_shape or any(problem_id not in problem_ids for problem_id in agent_problem_ids):
            findings.append(
                finding(
                    "SERVES_REFERENCE",
                    f"agents[{index}]",
                    "Agent problem_classes must reference declared problem-class IDs.",
                )
            )
    for index, row in enumerate(section_rows(spec, "traceability")):
        if not isinstance(row, dict):
            continue
        entity = f"traceability[{index}]"
        validate_reference_field(row.get("from"), {"EVID", "JNY", "DD"}, entity, "from", registry, findings)
        validate_reference_field(
            row.get("through"), {"DD", "REQ", "UX", "STATE", "AC"}, entity, "through", registry, findings
        )
        validate_reference_field(row.get("to"), {"TEST", "METRIC", "GATE"}, entity, "to", registry, findings)
    for index, row in enumerate(section_rows(spec, "change_log")):
        if isinstance(row, dict):
            validate_reference_field(
                row.get("evidence"),
                {"EVID"},
                f"change_log[{index}]",
                "evidence",
                registry,
                findings,
            )
    non_gate_types = {
        "EVID",
        "JTBD",
        "JNY",
        "DD",
        "REQ",
        "UX",
        "STATE",
        "AC",
        "TEST",
        "METRIC",
    }
    for stage in section_rows(spec, "stages"):
        if not isinstance(stage, dict):
            continue
        stage_id = str(stage.get("id", "stage"))
        validate_reference_field(
            stage.get("outputs"),
            non_gate_types,
            stage_id,
            "outputs",
            registry,
            findings,
        )

    spec_id = mapping(spec.get("metadata")).get("id")
    declared_ids = set(registry)
    if isinstance(spec_id, str):
        declared_ids.add(spec_id)
    change_control = mapping(spec.get("change_control"))
    changed_value = change_control.get("changed_ids")
    valid_shape = string_list(changed_value, nonempty=False)
    changed_ids = changed_value if valid_shape else []
    if "changed_ids" in change_control and valid_shape and any(
        item not in declared_ids for item in changed_ids
    ):
        findings.append(
            finding(
                "CHANGE_ID_REFERENCE",
                "change_control",
                "changed_ids must reference the spec id or declared entity IDs.",
            )
        )
    retired_value = change_control.get("retired_ids")
    if "retired_ids" in change_control:
        valid_retired_shape = string_list(retired_value, nonempty=False)
        retired_ids = retired_value if valid_retired_shape else []
        if valid_retired_shape and any(item not in declared_ids for item in retired_ids):
            findings.append(
                finding(
                    "CHANGE_RETIRED_SET",
                    "change_control",
                    "retired_ids must be a list of unique declared ID strings.",
                )
            )
    for index, row in enumerate(section_rows(spec, "change_log")):
        if not isinstance(row, dict):
            continue
        changed_value = row.get("changed_ids")
        valid_shape = string_list(changed_value, nonempty=False)
        changed_ids = changed_value if valid_shape else []
        if valid_shape and any(item not in declared_ids for item in changed_ids):
            findings.append(
                finding(
                    "CHANGE_ID_REFERENCE",
                    f"change_log[{index}]",
                    "changed_ids must reference the spec id or declared entity IDs.",
                )
            )


def validate_trace_contract(
    spec: dict[str, Any], registry: Registry, findings: list[dict[str, str]]
) -> None:
    for requirement in section_rows(spec, "requirements"):
        if not isinstance(requirement, dict):
            continue
        priority = requirement.get("priority")
        if isinstance(priority, str) and priority in {"P1", "P2"}:
            continue
        requirement_id = requirement.get("id", "P0 or invalid-priority requirement")
        trace_ids, _ = references(requirement.get("traces"))
        valid_backward_chain = False
        for trace_id in trace_ids:
            decision_entry = registry.get(trace_id)
            if not decision_entry or decision_entry[0] != "DD":
                continue
            decision_traces, _ = references(decision_entry[1].get("traces"))
            if any(
                upstream_id in registry and registry[upstream_id][0] in {"EVID", "JNY"}
                for upstream_id in decision_traces
            ):
                valid_backward_chain = True
                break
        if not valid_backward_chain:
            findings.append(
                finding(
                    "REQ_BACKWARD_TRACE",
                    requirement_id,
                    "P0 requirement must trace REQ -> DD -> EVID or JNY.",
                )
            )

        acceptance_ids, _ = references(requirement.get("acceptance"))
        valid_acceptance = any(
            acceptance_id in registry
            and registry[acceptance_id][0] == "AC"
            and registry[acceptance_id][1].get("requirement") == requirement_id
            for acceptance_id in acceptance_ids
        )
        if not valid_acceptance:
            findings.append(
                finding(
                    "REQ_FORWARD_TRACE",
                    requirement_id,
                    "P0 requirement must link to an AC that links back to the requirement.",
                )
            )

        metric_ids, _ = references(requirement.get("metrics"))
        valid_metric = any(
            metric_id in registry
            and registry[metric_id][0] == "METRIC"
            and metric_schema_is_valid(registry[metric_id][1])
            and requirement_id
            in references(
                registry[metric_id][1].get(
                    "requirements", registry[metric_id][1].get("requirement")
                )
            )[0]
            for metric_id in metric_ids
        )
        exemption = mapping(requirement.get("measurement_exemption"))
        valid_exemption = nonempty_text(exemption.get("reason")) and nonempty_text(
            exemption.get("owner")
        )
        if not valid_metric and not valid_exemption:
            findings.append(
                finding(
                    "REQ_MEASUREMENT",
                    requirement_id,
                    "P0 requirement needs a linked metric or an owned measurement exemption.",
                )
            )


def validate_states(
    spec: dict[str, Any], registry: Registry, findings: list[dict[str, str]]
) -> None:
    experience = mapping(spec.get("experience"))
    states = sequence(experience.get("states"))
    states_by_kind: dict[str, list[str]] = {kind: [] for kind in STATE_KINDS}
    for state in states:
        if not isinstance(state, dict):
            continue
        state_id = state.get("id", "state")
        state_kind = state.get("kind")
        if state_kind not in STATE_KINDS:
            findings.append(
                finding(
                    "STATE_KIND",
                    state_id,
                    f"State kind must be one of {list(STATE_KINDS)}.",
                )
            )
        else:
            states_by_kind[state_kind].append(state_id)
        recovery_ids, valid_recovery_shape = references(state.get("recovery"))
        if not valid_recovery_shape:
            findings.append(
                finding("STATE_RECOVERY_REFERENCE", state_id, "recovery must be a state ID or list of state IDs.")
            )
            recovery_ids = []
        for recovery_id in recovery_ids:
            if recovery_id not in registry or registry[recovery_id][0] != "STATE":
                findings.append(
                    finding(
                        "STATE_RECOVERY_REFERENCE",
                        state_id,
                        f"Recovery destination {recovery_id} is not a declared state.",
                    )
                )
        if (
            not nonempty_text(state.get("trigger"))
            or not nonempty_text(state.get("response"))
            or (not recovery_ids and state.get("terminal") is not True)
        ):
            findings.append(
                finding(
                    "STATE_SHAPE",
                    state_id,
                    "State requires trigger, response, and either recovery refs or terminal: true.",
                )
            )

    dispositions: dict[str, dict[str, Any]] = {}
    for index, disposition in enumerate(sequence(experience.get("state_disposition"))):
        if not isinstance(disposition, dict):
            findings.append(
                finding(
                    "STATE_DISPOSITION",
                    f"state_disposition[{index}]",
                    "Disposition row must be a mapping.",
                )
            )
            continue
        state_kind = disposition.get("kind")
        if state_kind not in STATE_KINDS:
            findings.append(
                finding("STATE_KIND", f"state_disposition[{index}]", "Disposition uses a non-canonical state kind.")
            )
            continue
        if state_kind in dispositions:
            findings.append(
                finding(
                    "STATE_DISPOSITION_DUPLICATE",
                    state_kind,
                    "State kind has more than one disposition.",
                )
            )
            continue
        dispositions[state_kind] = disposition
        disposition_value = disposition.get("disposition")
        rationale = disposition.get("rationale")
        invalid = disposition_value not in {"specified", "not-applicable"} or not nonempty_text(
            rationale
        )
        if disposition_value == "specified":
            invalid = invalid or rationale not in states_by_kind[state_kind]
        elif disposition_value == "not-applicable":
            invalid = invalid or bool(states_by_kind[state_kind])
        if invalid:
            findings.append(
                finding(
                    "STATE_DISPOSITION",
                    state_kind,
                    "Declared kinds must be specified with rationale resolving to a same-kind STATE ID; undeclared kinds must be not-applicable with rationale.",
                )
            )
    for state_kind in STATE_KINDS:
        if state_kind not in dispositions:
            findings.append(
                finding(
                    "STATE_DISPOSITION_MISSING",
                    state_kind,
                    "Canonical state kind needs a specified or not-applicable disposition.",
                )
            )

    for acceptance in section_rows(spec, "acceptance_scenarios"):
        if not isinstance(acceptance, dict):
            continue
        acceptance_id = acceptance.get("id", "acceptance")
        requirement_id = acceptance.get("requirement")
        state_refs, valid_shape = references(acceptance.get("state_refs"))
        if not valid_shape:
            findings.append(
                finding("AC_STATE_REFERENCE", acceptance_id, "state_refs must be a state ID list.")
            )
            continue
        for state_id in state_refs:
            state_entry = registry.get(state_id)
            if not state_entry or state_entry[0] != "STATE":
                findings.append(
                    finding(
                        "AC_STATE_REFERENCE",
                        acceptance_id,
                        f"state_refs contains undeclared state {state_id}.",
                    )
                )
            elif state_entry[1].get("requirement") != requirement_id:
                findings.append(
                    finding(
                        "AC_STATE_REFERENCE",
                        acceptance_id,
                        f"State {state_id} belongs to a different requirement.",
                    )
                )


def validate_acceptance(
    spec: dict[str, Any], registry: Registry, findings: list[dict[str, str]]
) -> None:
    for acceptance in section_rows(spec, "acceptance_scenarios"):
        if not isinstance(acceptance, dict):
            continue
        acceptance_id = acceptance.get("id", "acceptance")
        then_steps = acceptance.get("then")
        if (
            not nonempty_text(acceptance.get("given"))
            or not nonempty_text(acceptance.get("when"))
            or not isinstance(then_steps, list)
            or not then_steps
            or not all(nonempty_text(step) for step in then_steps)
        ):
            findings.append(
                finding(
                    "AC_SHAPE",
                    acceptance_id,
                    "Acceptance requires non-empty given, when, and then steps.",
                )
            )
        verifier = mapping(acceptance.get("verifier"))
        disposition = verifier.get("disposition")
        valid_verifier = False
        if disposition == "test":
            verifier_id = verifier.get("test")
            valid_verifier = (
                verifier_id in registry
                and registry[verifier_id][0] == "TEST"
                and acceptance_id
                in references(registry[verifier_id][1].get("acceptance"))[0]
            )
        elif disposition == "golden":
            verifier_id = verifier.get("golden_case")
            valid_verifier = (
                verifier_id in registry
                and registry[verifier_id][0] == "TEST"
                and registry[verifier_id][1].get("kind") == "golden"
                and acceptance_id
                in references(registry[verifier_id][1].get("acceptance"))[0]
            )
        elif disposition == "human":
            valid_verifier = nonempty_text(verifier.get("protocol")) and nonempty_text(
                verifier.get("owner")
            )
        elif disposition == "blocked":
            valid_verifier = nonempty_text(verifier.get("reason")) and nonempty_text(
                verifier.get("owner")
            )
        if not valid_verifier:
            findings.append(
                finding(
                    "AC_VERIFIER",
                    acceptance_id,
                    "Verifier disposition must be test, golden, human, or blocked with its required reference or owner.",
                )
            )

def validate_stages(
    spec: dict[str, Any], registry: Registry, findings: list[dict[str, str]]
) -> None:
    stages = section_rows(spec, "stages")
    observed_stage_ids = [
        stage.get("id") for stage in stages if isinstance(stage, dict) and isinstance(stage.get("id"), str)
    ]
    if len(observed_stage_ids) != len(STAGE_IDS) or sorted(observed_stage_ids) != sorted(STAGE_IDS):
        findings.append(
            finding(
                "STAGE_SET",
                "stages",
                f"Stages must contain exactly {list(STAGE_IDS)} once each.",
            )
        )
    for stage in stages:
        if not isinstance(stage, dict):
            continue
        stage_id = stage.get("id", "stage")
        gate = stage.get("gate")
        if not isinstance(gate, dict):
            findings.append(
                finding("GATE_COUNT", stage_id, "Stage must contain exactly one gate mapping.")
            )
            continue
        if stage_id in STAGE_IDS:
            expected_gate_id = f"GATE-{stage_id[:2]}"
            if gate.get("id") != expected_gate_id:
                findings.append(
                    finding(
                        "GATE_ID",
                        stage_id,
                        f"Stage gate id must be {expected_gate_id}.",
                    )
                )
        gate_id = gate.get("id", f"{stage_id}.gate")
        required_ids, valid_requires_shape = references(gate.get("requires"))
        valid_requires = valid_requires_shape and bool(required_ids)
        for required_id in required_ids:
            if required_id not in registry or registry[required_id][0] == "GATE":
                valid_requires = False
        if not valid_requires:
            findings.append(
                finding(
                    "GATE_REQUIRES",
                    gate_id,
                    "Gate requires must be a non-empty list of declared non-gate entity IDs.",
                )
            )
        if not nonempty_text(gate.get("owner")):
            findings.append(finding("GATE_OWNER", gate_id, "Gate requires a named owner."))
        threshold = gate.get("threshold")
        valid_threshold = False
        if isinstance(threshold, dict) and set(threshold) == {
            "metric",
            "operator",
            "value",
        }:
            metric_id = threshold.get("metric")
            threshold_value = threshold.get("value")
            operator = threshold.get("operator")
            valid_threshold = (
                isinstance(metric_id, str)
                and metric_id in registry
                and registry[metric_id][0] == "METRIC"
                and scalar_enum(operator, GATE_OPERATORS)
                and finite_number(threshold_value)
            )
        elif isinstance(threshold, dict) and set(threshold) == {
            "protocol",
            "pass_condition",
        }:
            valid_threshold = nonempty_text(threshold.get("protocol")) and nonempty_text(
                threshold.get("pass_condition")
            )
        if not valid_threshold:
            findings.append(
                finding(
                    "GATE_THRESHOLD",
                    gate_id,
                    "Gate threshold must be {metric, operator, value} or non-empty descriptive {protocol, pass_condition}; verifier owns checkability.",
                )
            )
        verifier = gate.get("verifier")
        valid_verifier = (
            isinstance(verifier, dict)
            and set(verifier) == {"kind", "ref"}
            and scalar_enum(verifier.get("kind"), GATE_VERIFIER_KINDS)
            and nonempty_text(verifier.get("ref"))
        )
        if not valid_verifier:
            findings.append(
                finding(
                    "GATE_VERIFIER",
                    gate_id,
                    "Gate verifier must be {kind: command|checklist, ref: <executable command or checklist artifact>}.",
                )
            )


def entity_snapshot(spec: dict[str, Any]) -> dict[str, Any]:
    snapshot: dict[str, Any] = {}
    for _, _, rows in entity_groups(spec):
        for row in rows:
            if isinstance(row, dict) and nonempty_text(row.get("id")):
                snapshot[row["id"]] = canonical_value(row)
    return snapshot


def material_contract_snapshot(spec: dict[str, Any]) -> dict[str, Any]:
    material = copy.deepcopy(spec)
    metadata = mapping(material.get("metadata"))
    for field_name in CHANGE_METADATA_FIELDS:
        metadata.pop(field_name, None)
    material.pop("change_control", None)
    material.pop("change_log", None)
    return canonical_value(material)


def spec_level_snapshot(spec: dict[str, Any]) -> dict[str, Any]:
    material = copy.deepcopy(material_contract_snapshot(spec))
    for section_name in (
        "evidence",
        "jobs",
        "journeys",
        "design_decisions",
        "requirements",
        "acceptance_scenarios",
        "tests",
        "metrics",
    ):
        material.pop(section_name, None)
    experience = mapping(material.get("experience"))
    experience.pop("interactions", None)
    experience.pop("states", None)
    for stage in sequence(material.get("stages")):
        if isinstance(stage, dict):
            stage.pop("gate", None)
    return canonical_value(material)


def validate_change_control(
    current_payload: dict[str, Any],
    previous_payload: dict[str, Any],
    findings: list[dict[str, str]],
) -> None:
    current_spec = mapping(current_payload.get("spec"))
    previous_spec = mapping(previous_payload.get("spec"))
    current_metadata = mapping(current_spec.get("metadata"))
    previous_metadata = mapping(previous_spec.get("metadata"))
    spec_id = current_metadata.get("id", "spec")
    if previous_metadata.get("status") != "approved":
        findings.append(
            finding("CHANGE_PREVIOUS_STATUS", "previous.spec", "--previous must be an approved spec.")
        )
        return
    if spec_id != previous_metadata.get("id"):
        findings.append(
            finding("CHANGE_SPEC_ID", spec_id, "Current and previous specs must have the same metadata.id.")
        )
        return

    current_material = material_contract_snapshot(current_spec)
    previous_material = material_contract_snapshot(previous_spec)
    current_hash = current_metadata.get("content_hash")
    previous_hash = previous_metadata.get("content_hash")
    if current_material == previous_material and current_hash == previous_hash:
        findings.append(
            finding(
                "CHANGE_SELF_COMPARISON",
                spec_id,
                "Current and previous specs must not be the same approved contract or content hash.",
            )
        )
        return

    change_control = mapping(current_spec.get("change_control"))
    declared_value = change_control.get("changed_ids")
    declared_changed_ids = declared_value if unique_string_list(declared_value) else []
    valid_changed_ids = unique_string_list(declared_value)
    declared_retired_value = change_control.get("retired_ids")
    declared_retired_ids = (
        declared_retired_value
        if unique_string_list(declared_retired_value, nonempty=False)
        else []
    )
    valid_retired_ids = unique_string_list(declared_retired_value, nonempty=False)
    change_log = section_rows(current_spec, "change_log")
    latest_entry = change_log[-1] if change_log and isinstance(change_log[-1], dict) else {}
    logged_value = latest_entry.get("changed_ids")
    logged_changed_ids = logged_value if unique_string_list(logged_value) else []
    valid_log_ids = unique_string_list(logged_value)

    current_entities = entity_snapshot(current_spec)
    previous_entities = entity_snapshot(previous_spec)
    all_entity_ids = set(current_entities) | set(previous_entities)
    actual_changed_ids = {
        entity_id
        for entity_id in all_entity_ids
        if current_entities.get(entity_id) != previous_entities.get(entity_id)
    }
    if spec_level_snapshot(current_spec) != spec_level_snapshot(previous_spec):
        actual_changed_ids.add(spec_id)
    if not actual_changed_ids:
        findings.append(
            finding(
                "CHANGE_NOOP",
                spec_id,
                "Current and previous specs have no material contract change.",
            )
        )

    actual_retired_ids = {
        entity_id
        for entity_id in set(previous_entities) & set(current_entities)
        if isinstance(previous_entities[entity_id], dict)
        and isinstance(current_entities[entity_id], dict)
        and previous_entities[entity_id].get("status") != "retired"
        and current_entities[entity_id].get("status") == "retired"
    }

    previous_version = previous_metadata.get("version")
    current_version = current_metadata.get("version")
    if (
        not isinstance(previous_version, int)
        or not isinstance(current_version, int)
        or current_version != previous_version + 1
    ):
        findings.append(
            finding("CHANGE_VERSION", spec_id, "Material change must increment version by exactly one.")
        )
    if current_metadata.get("supersedes") != previous_version:
        findings.append(
            finding("CHANGE_SUPERSEDES", spec_id, "metadata.supersedes must equal the previous version.")
        )

    if change_control.get("previous_content_hash") != previous_metadata.get("content_hash"):
        findings.append(
            finding(
                "CHANGE_PREVIOUS_HASH",
                spec_id,
                "change_control.previous_content_hash must match the approved previous hash.",
            )
        )
    if not nonempty_text(current_hash) or current_hash == previous_hash:
        findings.append(
            finding(
                "CHANGE_CONTENT_HASH",
                spec_id,
                "Material comparison requires a non-empty current hash different from the previous approved hash.",
            )
        )
    if not valid_changed_ids or set(declared_changed_ids) != actual_changed_ids:
        findings.append(
            finding(
                "CHANGE_IMPACT_SET",
                spec_id,
                f"changed_ids must include all affected IDs: {sorted(actual_changed_ids)}.",
            )
        )
    if not valid_retired_ids or set(declared_retired_ids) != actual_retired_ids:
        findings.append(
            finding(
                "CHANGE_RETIRED_SET",
                spec_id,
                f"retired_ids must exactly match newly retired IDs: {sorted(actual_retired_ids)}.",
            )
        )
    if change_control.get("downstream_status") != "stale":
        findings.append(
            finding(
                "CHANGE_DOWNSTREAM_STALE",
                spec_id,
                "Material change must mark prior downstream artifacts stale.",
            )
        )
    if (
        current_metadata.get("status") != "approved"
        or not nonempty_text(current_metadata.get("approved_by"))
        or iso_date(current_metadata.get("approved_at")) is None
        or iso_date(previous_metadata.get("approved_at")) is None
        or iso_date(current_metadata.get("approved_at"))
        <= iso_date(previous_metadata.get("approved_at"))
    ):
        findings.append(
            finding("CHANGE_REAPPROVAL", spec_id, "Material change requires explicit reapproval.")
        )
    removed_ids = set(previous_entities) - set(current_entities)
    if removed_ids:
        findings.append(
            finding(
                "CHANGE_ID_REMOVAL",
                spec_id,
                f"IDs must remain as retired records instead of disappearing: {sorted(removed_ids)}.",
            )
        )
    reused_retired_ids = {
        entity_id
        for entity_id in set(previous_entities) & set(current_entities)
        if isinstance(previous_entities[entity_id], dict)
        and previous_entities[entity_id].get("status") == "retired"
        and (
            not isinstance(current_entities[entity_id], dict)
            or current_entities[entity_id].get("status") != "retired"
            or current_entities[entity_id] != previous_entities[entity_id]
        )
    }
    if reused_retired_ids:
        findings.append(
            finding(
                "CHANGE_ID_REUSE",
                spec_id,
                f"Retired IDs cannot be changed or reactivated: {sorted(reused_retired_ids)}.",
            )
        )

    if (
        latest_entry.get("version") != current_version
        or not valid_log_ids
        or set(logged_changed_ids) != actual_changed_ids
        or iso_date(latest_entry.get("date")) != iso_date(current_metadata.get("approved_at"))
        or not nonempty_text(latest_entry.get("reason"))
        or not nonempty_string_list(latest_entry.get("evidence"))
        or latest_entry.get("approved_by") != current_metadata.get("approved_by")
    ):
        findings.append(
            finding(
                "CHANGE_LOG",
                spec_id,
                "Latest change_log row must record version, date, exact affected IDs, reason, evidence, and approver.",
            )
        )


def validate_payload(payload: Any) -> list[dict[str, str]]:
    if not isinstance(payload, dict) or not isinstance(payload.get("spec"), dict):
        return [finding("SPEC_ROOT", "spec", "Top-level `spec` mapping is required.")]
    spec = payload["spec"]
    findings: list[dict[str, str]] = []
    validate_required_shape(spec, findings)
    registry = build_registry(spec, findings)
    validate_entity_schemas(spec, registry, findings)
    validate_change_log_schema(spec, findings)
    validate_general_references(spec, registry, findings)
    validate_trace_contract(spec, registry, findings)
    validate_states(spec, registry, findings)
    validate_acceptance(spec, registry, findings)
    validate_stages(spec, registry, findings)
    validate_metadata_hash(payload, findings)
    return findings


def validate(path: Path, previous_path: Path | None = None) -> list[dict[str, str]]:
    payload, load_findings = load_contract(path)
    if load_findings:
        return sorted_findings(load_findings)
    findings = validate_payload(payload)
    if isinstance(payload, dict):
        spec = mapping(payload.get("spec"))
        metadata = mapping(spec.get("metadata"))
        change_control = mapping(spec.get("change_control"))
        version = metadata.get("version")
        has_previous_marker = (
            metadata.get("supersedes") is not None
            or "change_control" in spec
            or (
                isinstance(version, int)
                and not isinstance(version, bool)
                and version > 1
            )
        )
        if previous_path is None and has_previous_marker:
            findings.append(
                finding(
                    "PREVIOUS_REQUIRED",
                    metadata.get("id", "spec"),
                    "--previous is required for version > 1, supersedes, or any change_control marker.",
                )
            )
    if previous_path is not None:
        try:
            same_input = path.resolve() == previous_path.resolve()
        except OSError:
            same_input = path.absolute() == previous_path.absolute()
        if same_input:
            findings.append(
                finding(
                    "CHANGE_SELF_COMPARISON",
                    mapping(mapping(payload).get("spec")).get("metadata", {}).get("id", "spec"),
                    "--previous must identify a different approved contract file.",
                )
            )
            return sorted_findings(findings)
        previous_payload, previous_load_findings = load_contract(previous_path)
        if previous_load_findings:
            findings.extend(
                finding(
                    "PREVIOUS_SPEC_INVALID",
                    "previous.spec",
                    f"Previous contract cannot be loaded: {row['rule']} {row['message']}",
                )
                for row in previous_load_findings
            )
        else:
            previous_findings = validate_payload(previous_payload)
            if previous_findings:
                findings.append(
                    finding(
                        "PREVIOUS_SPEC_INVALID",
                        "previous.spec",
                        f"Previous contract has {len(previous_findings)} checker finding(s).",
                    )
                )
            elif isinstance(payload, dict) and isinstance(previous_payload, dict):
                validate_change_control(payload, previous_payload, findings)
    return sorted_findings(findings)


def render_table(findings: list[dict[str, str]]) -> str:
    def escape_cell(value: str) -> str:
        return value.replace("\\", "\\\\").replace("|", "\\|").replace("\r\n", "<br>").replace("\n", "<br>").replace("\r", "<br>")

    rows = ["severity | rule | entity | message", "---|---|---|---"]
    rows.extend(
        " | ".join(
            escape_cell(row[field_name])
            for field_name in ("severity", "rule", "entity", "message")
        )
        for row in sorted_findings(findings)
    )
    return "\n".join(rows)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("spec", type=Path)
    parser.add_argument(
        "--previous",
        type=Path,
        help="Previously approved spec to enforce version and change control.",
    )
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()

    try:
        findings = validate(args.spec, args.previous)
    except (RecursionError, MemoryError, OverflowError) as error:
        findings = [
            finding(
                "SPEC_PARSE",
                "spec",
                f"Validation exceeded resource limits: {type(error).__name__}.",
            )
        ]
    if args.json:
        print(json.dumps(findings, indent=2))
    else:
        print(render_table(findings) if findings else "PASS: no findings")
    return 1 if any(row["severity"] == "error" for row in findings) else 0


if __name__ == "__main__":
    raise SystemExit(main())
