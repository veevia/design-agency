from __future__ import annotations

import copy
import importlib.util
import json
import re
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

import yaml


SKILL_ROOT = Path(__file__).resolve().parents[1]
CHECKER = SKILL_ROOT / "scripts" / "check_spec_contract.py"
ORPHAN_P0 = SKILL_ROOT / "evals" / "files" / "planted-defects" / "orphan-p0.yaml"
COMPLETE = SKILL_ROOT / "evals" / "files" / "complete-product-design" / "spec.yaml"
SPARSE = SKILL_ROOT / "evals" / "files" / "sparse-research" / "spec.md"
STATE_HEAVY = SKILL_ROOT / "evals" / "files" / "state-heavy-workflow" / "spec.yml"
CHANGE_V1 = SKILL_ROOT / "evals" / "files" / "approved-change-request" / "v1.yaml"
CHANGE_V2 = SKILL_ROOT / "evals" / "files" / "approved-change-request" / "v2.yaml"

MODULE_SPEC = importlib.util.spec_from_file_location("fde_spec_contract_checker", CHECKER)
assert MODULE_SPEC and MODULE_SPEC.loader
CHECKER_MODULE = importlib.util.module_from_spec(MODULE_SPEC)
sys.modules[MODULE_SPEC.name] = CHECKER_MODULE
MODULE_SPEC.loader.exec_module(CHECKER_MODULE)


class SpecContractCheckerTests(unittest.TestCase):
    def test_r09_canonical_skill_declares_option_b_authority(self) -> None:
        skill_text = (Path(__file__).resolve().parents[1] / "SKILL.md").read_text()
        self.assertIn("does not own machine authority", skill_text)
        self.assertIn("Every gate's\nmachine authority is exactly", skill_text)
        self.assertIn("pass_condition` prose only explains", skill_text)
        self.assertNotIn("checkable pass condition", skill_text)
        self.assertNotIn('"Looks good" can\'t gate a stage', skill_text)

    def test_r08_canonical_skill_declares_acceptance_reference_ownership(self) -> None:
        skill_text = (Path(__file__).resolve().parents[1] / "SKILL.md").read_text()
        self.assertIn("Every `AC-*` is owned by exactly one `REQ-*`", skill_text)
        self.assertIn("must belong to that same requirement", skill_text)
        self.assertIn("separate acceptance\nscenarios and recovery edges", skill_text)

    def test_r07_canonical_skill_declares_state_disposition_and_recovery_rules(self) -> None:
        skill_text = (Path(__file__).resolve().parents[1] / "SKILL.md").read_text()
        self.assertIn("`rationale` is the ID of a declared state with that exact kind", skill_text)
        self.assertIn("Every nonterminal declared state has at least\none valid recovery reference", skill_text)
        self.assertIn("use `terminal: true` only when no recovery path exists", skill_text)

    def run_checker(
        self,
        fixture: Path,
        previous: Path | None = None,
        json_output: bool = True,
    ) -> subprocess.CompletedProcess[str]:
        command = [sys.executable, str(CHECKER), str(fixture)]
        if previous is not None:
            command.extend(["--previous", str(previous)])
        if json_output:
            command.append("--json")
        return subprocess.run(
            command,
            capture_output=True,
            text=True,
        )

    def run_text(self, text: str, suffix: str = ".yaml") -> subprocess.CompletedProcess[str]:
        with tempfile.TemporaryDirectory() as temporary_directory:
            fixture = Path(temporary_directory) / f"contract{suffix}"
            fixture.write_text(text, encoding="utf-8")
            return self.run_checker(fixture)

    def assert_rule(self, result: subprocess.CompletedProcess[str], rule: str) -> None:
        self.assertNotEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertEqual(result.stderr, "")
        findings = json.loads(result.stdout)
        self.assertIn(rule, {row["rule"] for row in findings}, findings)

    def load_fixture(self, fixture: Path) -> dict:
        text = fixture.read_text(encoding="utf-8")
        if fixture.suffix == ".md":
            match = re.search(r"```yaml\s*\n(.*?)\n```", text, re.DOTALL)
            self.assertIsNotNone(match)
            text = match.group(1)
        payload = yaml.safe_load(text)
        self.assertIsInstance(payload, dict)
        return payload

    def run_mutation(
        self,
        fixture: Path,
        mutate,
        previous: Path | None = None,
        refresh_hash: bool = False,
    ) -> subprocess.CompletedProcess[str]:
        payload = copy.deepcopy(self.load_fixture(fixture))
        mutate(payload)
        if refresh_hash:
            payload["spec"]["metadata"]["content_hash"] = CHECKER_MODULE.canonical_content_hash(
                payload
            )
        with tempfile.TemporaryDirectory() as temporary_directory:
            mutated = Path(temporary_directory) / "mutated.yaml"
            mutated.write_text(yaml.safe_dump(payload, sort_keys=False), encoding="utf-8")
            return self.run_checker(mutated, previous=previous)

    def prepare_approved_change(
        self,
        payload: dict,
        changed_ids: list[str],
        mutate_material,
        logged_ids: list[str] | None = None,
    ) -> None:
        previous_hash = payload["spec"]["metadata"]["content_hash"]
        mutate_material(payload)
        payload["spec"]["metadata"].update(
            {
                "version": 2,
                "approved_by": "Product Lead",
                "approved_at": "2026-07-15",
                "supersedes": 1,
            }
        )
        payload["spec"]["change_control"] = {
            "previous_content_hash": previous_hash,
            "changed_ids": list(changed_ids),
            "retired_ids": [],
            "downstream_status": "stale",
        }
        payload["spec"]["change_log"].append(
            {
                "version": 2,
                "date": "2026-07-15",
                "changed_ids": list(logged_ids if logged_ids is not None else changed_ids),
                "reason": "Exercise material change control.",
                "evidence": ["EVID-030"],
                "approved_by": "Product Lead",
            }
        )

    def assert_exact_rules(
        self,
        result: subprocess.CompletedProcess[str],
        expected: set[str],
    ) -> list[dict[str, str]]:
        self.assertEqual(result.stderr, "")
        findings = json.loads(result.stdout)
        self.assertEqual({row["rule"] for row in findings}, expected, findings)
        self.assertEqual(result.returncode, 1 if expected else 0, findings)
        return findings

    def assert_finding_rules(
        self,
        findings: list[dict[str, str]],
        expected: set[str],
    ) -> None:
        self.assertEqual({row["rule"] for row in findings}, expected, findings)

    def test_accepts_raw_yaml_and_exactly_one_markdown_yaml_fence(self) -> None:
        contract = COMPLETE.read_text(encoding="utf-8")
        raw_result = self.run_text(contract)
        markdown_result = self.run_text(
            f"# Contract\n\n```yaml\n{contract.rstrip()}\n```\n",
            ".md",
        )
        self.assertEqual(raw_result.returncode, 0, raw_result.stdout + raw_result.stderr)
        self.assertEqual(markdown_result.returncode, 0, markdown_result.stdout + markdown_result.stderr)

    def test_all_four_valid_fixture_families_pass(self) -> None:
        cases = (
            (COMPLETE, None),
            (SPARSE, None),
            (STATE_HEAVY, None),
            (CHANGE_V1, None),
            (CHANGE_V2, CHANGE_V1),
        )
        for fixture, previous in cases:
            with self.subTest(fixture=fixture.name, previous=previous):
                result = self.run_checker(fixture, previous=previous)
                self.assert_exact_rules(result, set())

    def test_markdown_requires_exactly_one_yaml_fence(self) -> None:
        no_fence = self.run_text("# Contract\n\nNo YAML here.\n", ".md")
        multiple_fences = self.run_text(
            "```yaml\nspec: {}\n```\n\n```yaml\nspec: {}\n```\n",
            ".md",
        )
        self.assert_rule(no_fence, "MARKDOWN_FENCE_COUNT")
        self.assert_rule(multiple_fences, "MARKDOWN_FENCE_COUNT")

    def test_duplicate_mapping_key_is_rejected(self) -> None:
        result = self.run_text("spec:\n  requirements: []\n  requirements: []\n")
        self.assert_rule(result, "YAML_DUPLICATE_KEY")

    def test_yaml_alias_is_rejected(self) -> None:
        result = self.run_text(
            "shared: &shared []\nspec:\n  design_decisions: *shared\n  requirements: []\n"
        )
        self.assert_rule(result, "YAML_ALIAS")

    def test_non_string_mapping_key_is_rejected_before_hashing(self) -> None:
        result = self.run_text(
            'spec:\n  metadata:\n    1: numeric\n    "1": string\n'
        )
        self.assert_exact_rules(result, {"YAML_NON_STRING_KEY"})

    def test_deep_yaml_returns_exact_json_parse_finding_without_traceback(self) -> None:
        nested = "value"
        for _ in range(CHECKER_MODULE.MAX_YAML_DEPTH + 5):
            nested = f"[{nested}]"
        result = self.run_text(f"spec: {nested}\n")
        self.assert_exact_rules(result, {"SPEC_PARSE"})

    def test_malformed_and_null_shapes_return_json_without_traceback(self) -> None:
        malformed = self.run_text("spec: [unterminated\n")
        null_collection = self.run_text(
            "spec:\n  design_decisions: []\n  requirements: null\n"
        )
        self.assert_rule(malformed, "SPEC_PARSE")
        self.assert_rule(null_collection, "SPEC_SECTION_TYPE")

    def test_input_size_is_capped(self) -> None:
        result = self.run_text("#" * 1_048_577 + "\nspec: {}\n")
        self.assert_rule(result, "INPUT_TOO_LARGE")

    def test_r03_input_root_metadata_and_required_field_rules_are_exact(self) -> None:
        missing = self.run_checker(Path("does-not-exist.yaml"))
        wrong_format = self.run_text("spec: {}\n", ".txt")
        wrong_root = self.run_text("contract: {}\n")
        bad_metadata = self.run_mutation(
            COMPLETE,
            lambda payload: payload["spec"]["metadata"].__setitem__("owner", ""),
        )
        self.assert_exact_rules(missing, {"INPUT_READ"})
        self.assert_exact_rules(wrong_format, {"INPUT_FORMAT"})
        self.assert_exact_rules(wrong_root, {"SPEC_ROOT"})
        self.assert_exact_rules(bad_metadata, {"METADATA_FIELDS"})

        spec = self.load_fixture(COMPLETE)["spec"]
        spec["experience"]["interactions"] = {}
        findings: list[dict[str, str]] = []
        CHECKER_MODULE.validate_required_shape(spec, findings)
        self.assert_finding_rules(findings, {"SPEC_REQUIRED_FIELD"})

    def test_r03_authority_sections_and_boundaries(self) -> None:
        cases = (
            (
                "local authority",
                lambda payload: payload["spec"]["authority"].__setitem__(
                    "product_behavior", "prd.md"
                ),
                {"AUTHORITY_DECLARATION"},
            ),
            (
                "required section",
                lambda payload: payload["spec"].pop("objective"),
                {"SPEC_REQUIRED_SECTION"},
            ),
            (
                "nonempty boundary tier",
                lambda payload: payload["spec"]["boundaries"].__setitem__("never", []),
                {"BOUNDARY_TIER"},
            ),
        )
        for name, mutate, expected in cases:
            with self.subTest(name=name):
                self.assert_exact_rules(self.run_mutation(COMPLETE, mutate), expected)

    def test_r04_typed_registry_and_field_specific_references(self) -> None:
        def duplicate_decision(payload: dict) -> None:
            payload["spec"]["design_decisions"].append(
                copy.deepcopy(payload["spec"]["design_decisions"][0])
            )

        def invalid_metric_prefix(payload: dict) -> None:
            replacements = {
                "METRIC-001": "OTHER-001",
            }

            def replace(value):
                if isinstance(value, dict):
                    return {key: replace(item) for key, item in value.items()}
                if isinstance(value, list):
                    return [replace(item) for item in value]
                return replacements.get(value, value)

            payload.clear()
            payload.update(replace(self.load_fixture(COMPLETE)))

        cases = (
            ("duplicate ID", duplicate_decision, {"ENTITY_ID_DUPLICATE"}),
            ("disallowed prefix", invalid_metric_prefix, {"ENTITY_ID_PREFIX"}),
            (
                "unresolved evidence",
                lambda payload: payload["spec"]["objective"].__setitem__(
                    "evidence", ["EVID-999"]
                ),
                {"REFERENCE_UNRESOLVED"},
            ),
            (
                "wrong reference type",
                lambda payload: payload["spec"]["objective"].__setitem__(
                    "evidence", ["METRIC-001"]
                ),
                {"REFERENCE_TYPE"},
            ),
        )
        for name, mutate, expected in cases:
            with self.subTest(name=name):
                self.assert_exact_rules(self.run_mutation(COMPLETE, mutate), expected)

    def test_r04_entity_reference_and_serves_shape_rules_are_exact(self) -> None:
        def append_non_mapping_entity(payload: dict) -> None:
            payload["spec"]["jobs"].append("not-a-mapping")

        def append_idless_valid_test(payload: dict) -> None:
            payload["spec"]["tests"].append(
                {
                    "acceptance": ["AC-001"],
                    "kind": "unit",
                    "evidence_path": "tests/test_unit.py",
                    "result": "planned",
                }
            )

        def duplicate_archetype(payload: dict) -> None:
            payload["spec"]["serves"]["archetypes"].append(
                {"id": "A1", "archetype": "Duplicate", "primary": False}
            )

        cases = (
            ("entity shape", append_non_mapping_entity, {"ENTITY_SHAPE"}),
            ("entity id", append_idless_valid_test, {"ENTITY_ID_REQUIRED"}),
            (
                "reference shape",
                lambda payload: payload["spec"]["objective"].__setitem__(
                    "evidence", {"id": "EVID-001"}
                ),
                {"REFERENCE_SHAPE"},
            ),
            ("duplicate archetype", duplicate_archetype, {"SERVES_ID"}),
            (
                "unknown archetype reference",
                lambda payload: payload["spec"]["serves"]["problem_classes"][
                    0
                ].__setitem__("felt_by", ["A99"]),
                {"SERVES_REFERENCE"},
            ),
        )
        for name, mutate, expected in cases:
            with self.subTest(name=name):
                self.assert_exact_rules(self.run_mutation(COMPLETE, mutate), expected)

    def test_r05_backward_trace_and_assumption_fields(self) -> None:
        cases = (
            (
                "requirement lacks decision",
                COMPLETE,
                lambda payload: payload["spec"]["requirements"][0].__setitem__(
                    "traces", []
                ),
                {"REQ_BACKWARD_TRACE"},
            ),
            (
                "decision lacks evidence or journey",
                COMPLETE,
                lambda payload: payload["spec"]["design_decisions"][0].__setitem__(
                    "traces", []
                ),
                {"REQ_BACKWARD_TRACE"},
            ),
            (
                "assumption lacks owner",
                SPARSE,
                lambda payload: payload["spec"]["evidence"][0].pop("owner"),
                {"ASSUMPTION_FIELDS"},
            ),
        )
        for name, fixture, mutate, expected in cases:
            with self.subTest(name=name):
                self.assert_exact_rules(self.run_mutation(fixture, mutate), expected)

    def test_r05_strict_evidence_schema(self) -> None:
        cases = (
            (
                "legacy assumption class",
                COMPLETE,
                lambda payload: payload["spec"]["evidence"][0].__setitem__(
                    "class", "assumption"
                ),
                {"EVIDENCE_SCHEMA"},
            ),
            (
                "non-string evidence class",
                COMPLETE,
                lambda payload: payload["spec"]["evidence"][0].__setitem__(
                    "class", 1
                ),
                {"EVIDENCE_SCHEMA"},
            ),
            (
                "non-string assumption expiry",
                SPARSE,
                lambda payload: payload["spec"]["evidence"][0].__setitem__(
                    "expiry", 20260815
                ),
                {"ASSUMPTION_FIELDS"},
            ),
        )
        for name, fixture, mutate, expected in cases:
            with self.subTest(name=name):
                self.assert_exact_rules(self.run_mutation(fixture, mutate), expected)

    def test_r05_invalid_priority_cannot_bypass_p0_checks(self) -> None:
        def invalidate_p0_contract(payload: dict) -> None:
            requirement = payload["spec"]["requirements"][0]
            requirement["priority"] = "PX"
            requirement["traces"] = []
            requirement["acceptance"] = []
            requirement["metrics"] = []

        result = self.run_mutation(COMPLETE, invalidate_p0_contract)
        self.assert_exact_rules(
            result,
            {
                "REQUIREMENT_SCHEMA",
                "REQ_BACKWARD_TRACE",
                "REQ_FORWARD_TRACE",
                "REQ_MEASUREMENT",
            },
        )

    def test_r05_strict_requirement_schema(self) -> None:
        cases = (
            (
                "invalid priority",
                lambda payload: payload["spec"]["requirements"][0].__setitem__(
                    "priority", "PX"
                ),
            ),
            (
                "empty behavior",
                lambda payload: payload["spec"]["requirements"][0].__setitem__(
                    "behavior", ""
                ),
            ),
            (
                "missing owner",
                lambda payload: payload["spec"]["requirements"][0].pop("owner"),
            ),
        )
        for name, mutate in cases:
            with self.subTest(name=name):
                self.assert_exact_rules(
                    self.run_mutation(COMPLETE, mutate), {"REQUIREMENT_SCHEMA"}
                )

    def test_r06_forward_trace_and_measurement(self) -> None:
        cases = (
            (
                "missing acceptance",
                lambda payload: payload["spec"]["requirements"][0].__setitem__(
                    "acceptance", []
                ),
                {"REQ_FORWARD_TRACE"},
            ),
            (
                "missing metric and exemption",
                lambda payload: payload["spec"]["requirements"][0].__setitem__(
                    "metrics", []
                ),
                {"REQ_MEASUREMENT"},
            ),
        )
        for name, mutate, expected in cases:
            with self.subTest(name=name):
                self.assert_exact_rules(self.run_mutation(COMPLETE, mutate), expected)

    def test_r07_state_disposition_and_references(self) -> None:
        def remove_unauthorized_disposition(payload: dict) -> None:
            rows = payload["spec"]["experience"]["state_disposition"]
            rows[:] = [row for row in rows if row["kind"] != "unauthorized"]

        cases = (
            (
                "missing disposition",
                COMPLETE,
                remove_unauthorized_disposition,
                {"STATE_DISPOSITION_MISSING"},
            ),
            (
                "unresolved recovery",
                STATE_HEAVY,
                lambda payload: payload["spec"]["experience"]["states"][0].__setitem__(
                    "recovery", ["STATE-999"]
                ),
                {"STATE_RECOVERY_REFERENCE"},
            ),
            (
                "unresolved AC state",
                COMPLETE,
                lambda payload: payload["spec"]["acceptance_scenarios"][0].__setitem__(
                    "state_refs", ["STATE-999"]
                ),
                {"AC_STATE_REFERENCE"},
            ),
        )
        for name, fixture, mutate, expected in cases:
            with self.subTest(name=name):
                self.assert_exact_rules(self.run_mutation(fixture, mutate), expected)

    def test_r07_rejects_state_disposition_contradictions(self) -> None:
        cases = (
            (
                "declared kind marked not applicable",
                lambda payload: payload["spec"]["experience"]["state_disposition"][
                    0
                ].update(
                    {
                        "disposition": "not-applicable",
                        "rationale": "The state does not apply.",
                    }
                ),
            ),
            (
                "specified rationale is prose",
                lambda payload: payload["spec"]["experience"]["state_disposition"][
                    0
                ].__setitem__("rationale", "The initial state exists."),
            ),
            (
                "specified rationale resolves to wrong kind",
                lambda payload: payload["spec"]["experience"]["state_disposition"][
                    0
                ].__setitem__("rationale", "STATE-002"),
            ),
        )
        for name, mutate in cases:
            with self.subTest(name=name):
                self.assert_exact_rules(
                    self.run_mutation(COMPLETE, mutate), {"STATE_DISPOSITION"}
                )

    def test_r07_state_kind_shape_and_duplicate_rules_are_exact(self) -> None:
        def invalid_disposition_kind(payload: dict) -> None:
            rows = payload["spec"]["experience"]["state_disposition"]
            valid_loading = copy.deepcopy(rows[1])
            rows[1]["kind"] = "waiting"
            rows.append(valid_loading)

        def duplicate_disposition(payload: dict) -> None:
            rows = payload["spec"]["experience"]["state_disposition"]
            rows.append(copy.deepcopy(rows[1]))

        cases = (
            ("invalid state kind", invalid_disposition_kind, {"STATE_KIND"}),
            (
                "invalid state shape",
                lambda payload: payload["spec"]["experience"]["states"][0].__setitem__(
                    "trigger", ""
                ),
                {"STATE_SHAPE"},
            ),
            (
                "duplicate disposition",
                duplicate_disposition,
                {"STATE_DISPOSITION_DUPLICATE"},
            ),
        )
        for name, mutate, expected in cases:
            with self.subTest(name=name):
                self.assert_exact_rules(self.run_mutation(COMPLETE, mutate), expected)

    def test_r08_acceptance_shape_and_verifier_disposition(self) -> None:
        cases = (
            (
                "empty then",
                lambda payload: payload["spec"]["acceptance_scenarios"][0].__setitem__(
                    "then", []
                ),
                {"AC_SHAPE"},
            ),
            (
                "missing verifier",
                lambda payload: payload["spec"]["acceptance_scenarios"][0].pop(
                    "verifier"
                ),
                {"AC_VERIFIER"},
            ),
            (
                "test lacks acceptance",
                lambda payload: payload["spec"]["tests"][0].__setitem__(
                    "acceptance", []
                ),
                {"AC_VERIFIER", "TEST_ACCEPTANCE"},
            ),
            (
                "verifier test covers another acceptance",
                lambda payload: payload["spec"]["tests"][0].__setitem__(
                    "acceptance", ["AC-999"]
                ),
                {"AC_VERIFIER", "TEST_ACCEPTANCE"},
            ),
        )
        for name, mutate, expected in cases:
            with self.subTest(name=name):
                self.assert_exact_rules(self.run_mutation(COMPLETE, mutate), expected)

    def test_r08_acceptance_uses_strict_given_when_then_schema(self) -> None:
        cases = (
            (
                "non-string given",
                lambda payload: payload["spec"]["acceptance_scenarios"][0].__setitem__(
                    "given", ["a case"]
                ),
            ),
            (
                "empty when",
                lambda payload: payload["spec"]["acceptance_scenarios"][0].__setitem__(
                    "when", ""
                ),
            ),
            (
                "scalar then",
                lambda payload: payload["spec"]["acceptance_scenarios"][0].__setitem__(
                    "then", "An action is shown."
                ),
            ),
            (
                "empty then step",
                lambda payload: payload["spec"]["acceptance_scenarios"][0].__setitem__(
                    "then", [""]
                ),
            ),
        )
        for name, mutate in cases:
            with self.subTest(name=name):
                self.assert_exact_rules(
                    self.run_mutation(COMPLETE, mutate), {"AC_SHAPE"}
                )

    def test_r08_full_verifier_contract(self) -> None:
        cases = (
            (
                "unknown disposition",
                COMPLETE,
                lambda payload: payload["spec"]["acceptance_scenarios"][0].__setitem__(
                    "verifier", {"disposition": "automatic"}
                ),
            ),
            (
                "test lacks test id",
                COMPLETE,
                lambda payload: payload["spec"]["acceptance_scenarios"][0].__setitem__(
                    "verifier", {"disposition": "test"}
                ),
            ),
            (
                "golden references non-golden test",
                COMPLETE,
                lambda payload: payload["spec"]["acceptance_scenarios"][0].__setitem__(
                    "verifier", {"disposition": "golden", "golden_case": "TEST-001"}
                ),
            ),
            (
                "human lacks named owner",
                STATE_HEAVY,
                lambda payload: payload["spec"]["acceptance_scenarios"][2].__setitem__(
                    "verifier",
                    {"disposition": "human", "protocol": "Moderated review"},
                ),
            ),
            (
                "blocked lacks reason",
                SPARSE,
                lambda payload: payload["spec"]["acceptance_scenarios"][0].__setitem__(
                    "verifier", {"disposition": "blocked", "owner": "Research Lead"}
                ),
            ),
        )
        for name, fixture, mutate in cases:
            with self.subTest(name=name):
                self.assert_exact_rules(
                    self.run_mutation(fixture, mutate), {"AC_VERIFIER"}
                )

    def test_r08_strict_test_schema(self) -> None:
        cases = (
            (
                "invalid kind",
                lambda payload: payload["spec"]["tests"][0].__setitem__(
                    "kind", "smoke"
                ),
                {"TEST_SCHEMA"},
            ),
            (
                "empty evidence path",
                lambda payload: payload["spec"]["tests"][0].__setitem__(
                    "evidence_path", ""
                ),
                {"TEST_SCHEMA"},
            ),
            (
                "invalid result",
                lambda payload: payload["spec"]["tests"][0].__setitem__(
                    "result", "unknown"
                ),
                {"TEST_SCHEMA"},
            ),
            (
                "scalar acceptance",
                lambda payload: payload["spec"]["tests"][0].__setitem__(
                    "acceptance", "AC-001"
                ),
                {"TEST_ACCEPTANCE"},
            ),
        )
        for name, mutate, expected in cases:
            with self.subTest(name=name):
                self.assert_exact_rules(self.run_mutation(COMPLETE, mutate), expected)

    def test_r08_every_test_acceptance_is_validated_independently(self) -> None:
        def invalid_first_test(payload: dict) -> None:
            payload["spec"]["tests"][0]["acceptance"] = ["AC-999"]
            payload["spec"]["tests"].append(
                {
                    "id": "TEST-002",
                    "acceptance": ["AC-001"],
                    "kind": "unit",
                    "evidence_path": "tests/test_second.py",
                    "result": "planned",
                }
            )

        def invalid_test_without_metrics(payload: dict) -> None:
            payload["spec"]["tests"][0]["acceptance"] = ["AC-999"]
            payload["spec"]["metrics"] = []
            payload["spec"]["requirements"][0]["measurement_exemption"] = {
                "reason": "Measurement is unavailable in this fixture.",
                "owner": "Product Lead",
            }
            payload["spec"]["requirements"][0]["metrics"] = []

        for name, mutate in (
            ("invalid non-final test", invalid_first_test),
            ("invalid test with zero metrics", invalid_test_without_metrics),
        ):
            with self.subTest(name=name):
                result = self.run_mutation(COMPLETE, mutate)
                findings = json.loads(result.stdout)
                self.assertIn("TEST_ACCEPTANCE", {row["rule"] for row in findings})
                self.assertNotIn("Traceback", result.stderr)

    def test_r08_zero_tests_returns_structured_findings_without_traceback(self) -> None:
        result = self.run_mutation(
            COMPLETE,
            lambda payload: payload["spec"].__setitem__("tests", []),
        )
        self.assertNotEqual(result.returncode, 0)
        self.assertEqual(result.stderr, "")
        findings = json.loads(result.stdout)
        self.assertIn("AC_VERIFIER", {row["rule"] for row in findings})

    def test_r10_latest_change_log_schema(self) -> None:
        cases = (
            (
                "invalid date",
                lambda payload: payload["spec"]["change_log"][-1].__setitem__(
                    "date", "07/15/2026"
                ),
            ),
            (
                "empty evidence",
                lambda payload: payload["spec"]["change_log"][-1].__setitem__(
                    "evidence", []
                ),
            ),
            (
                "approver mismatch",
                lambda payload: payload["spec"]["change_log"][-1].__setitem__(
                    "approved_by", "Another Lead"
                ),
            ),
        )
        for name, mutate in cases:
            with self.subTest(name=name):
                self.assert_exact_rules(
                    self.run_mutation(CHANGE_V2, mutate, refresh_hash=True),
                    {"CHANGE_LOG", "PREVIOUS_REQUIRED"},
                )

    def test_r09_exact_stage_and_gate_contract(self) -> None:
        cases = (
            (
                "missing stage",
                lambda payload: payload["spec"]["stages"].pop(),
                {"STAGE_SET"},
            ),
            (
                "missing requires",
                lambda payload: payload["spec"]["stages"][0]["gate"].__setitem__(
                    "requires", []
                ),
                {"GATE_REQUIRES"},
            ),
            (
                "missing owner",
                lambda payload: payload["spec"]["stages"][0]["gate"].__setitem__(
                    "owner", ""
                ),
                {"GATE_OWNER"},
            ),
            (
                "bare traffic light",
                lambda payload: payload["spec"]["stages"][0]["gate"].__setitem__(
                    "threshold", "Green"
                ),
                {"GATE_THRESHOLD"},
            ),
            (
                "missing verifier",
                lambda payload: payload["spec"]["stages"][0]["gate"].__setitem__(
                    "verifier", ""
                ),
                {"GATE_VERIFIER"},
            ),
            (
                "scalar verifier",
                lambda payload: payload["spec"]["stages"][0]["gate"].__setitem__(
                    "verifier", "python -m unittest"
                ),
                {"GATE_VERIFIER"},
            ),
            (
                "unknown verifier kind",
                lambda payload: payload["spec"]["stages"][0]["gate"].__setitem__(
                    "verifier", {"kind": "opinion", "ref": "Looks good"}
                ),
                {"GATE_VERIFIER"},
            ),
            (
                "empty verifier ref",
                lambda payload: payload["spec"]["stages"][0]["gate"].__setitem__(
                    "verifier", {"kind": "checklist", "ref": ""}
                ),
                {"GATE_VERIFIER"},
            ),
        )
        for name, mutate, expected in cases:
            with self.subTest(name=name):
                self.assert_exact_rules(self.run_mutation(COMPLETE, mutate), expected)

    def test_r09_gate_threshold_has_required_descriptive_shape(self) -> None:
        cases = (
            (
                "prose-only threshold",
                lambda payload: payload["spec"]["stages"][0]["gate"].__setitem__(
                    "threshold", "Looks good"
                ),
            ),
            (
                "empty protocol",
                lambda payload: payload["spec"]["stages"][0]["gate"].__setitem__(
                    "threshold", {"protocol": "", "pass_condition": "Descriptive"}
                ),
            ),
            (
                "empty pass condition",
                lambda payload: payload["spec"]["stages"][0]["gate"].__setitem__(
                    "threshold", {"protocol": "Review", "pass_condition": ""}
                ),
            ),
            (
                "unresolved metric threshold",
                lambda payload: payload["spec"]["stages"][0]["gate"].__setitem__(
                    "threshold",
                    {"metric": "METRIC-999", "operator": ">=", "value": 0.8},
                ),
            ),
            (
                "unsupported metric operator",
                lambda payload: payload["spec"]["stages"][0]["gate"].__setitem__(
                    "threshold",
                    {"metric": "METRIC-001", "operator": "about", "value": 0.8},
                ),
            ),
        )
        for name, mutate in cases:
            with self.subTest(name=name):
                self.assert_exact_rules(
                    self.run_mutation(COMPLETE, mutate), {"GATE_THRESHOLD"}
                )

    def test_r09_protocol_prose_is_descriptive_not_authoritative(self) -> None:
        for pass_condition in (
            "Seems ready",
            "Every requirement supports the vision",
            "All tests represent quality",
            "One observation supports intuition",
        ):
            with self.subTest(pass_condition=pass_condition):
                result = self.run_mutation(
                    COMPLETE,
                    lambda payload, value=pass_condition: payload["spec"]["stages"][0][
                        "gate"
                    ]["threshold"].__setitem__("pass_condition", value),
                )
                self.assert_exact_rules(result, set())

    def test_r09_gate_count_and_id_rules_are_exact(self) -> None:
        cases = (
            (
                "missing gate mapping",
                lambda payload: payload["spec"]["stages"][0].__setitem__(
                    "gate", None
                ),
                {"GATE_COUNT"},
            ),
            (
                "wrong gate id",
                lambda payload: payload["spec"]["stages"][0]["gate"].__setitem__(
                    "id", "GATE-99"
                ),
                {"GATE_ID"},
            ),
        )
        for name, mutate, expected in cases:
            with self.subTest(name=name):
                self.assert_exact_rules(self.run_mutation(COMPLETE, mutate), expected)

    def test_r10_previous_version_change_control(self) -> None:
        cases = (
            (
                "version did not increment",
                lambda payload: (
                    payload["spec"]["metadata"].__setitem__("version", 1),
                    payload["spec"]["change_log"][-1].__setitem__("version", 1),
                ),
                {"CHANGE_VERSION"},
            ),
            (
                "impact set incomplete",
                lambda payload: payload["spec"]["change_control"]["changed_ids"].remove(
                    "REQ-030"
                ),
                {"CHANGE_IMPACT_SET"},
            ),
            (
                "reapproval missing",
                lambda payload: payload["spec"]["metadata"].__setitem__(
                    "approved_by", None
                ),
                {"CHANGE_LOG", "CHANGE_REAPPROVAL"},
            ),
            (
                "downstream not stale",
                lambda payload: payload["spec"]["change_control"].__setitem__(
                    "downstream_status", "current"
                ),
                {"CHANGE_DOWNSTREAM_STALE"},
            ),
            (
                "previous hash mismatch",
                lambda payload: payload["spec"]["change_control"].__setitem__(
                    "previous_content_hash", "sha256:wrong"
                ),
                {"CHANGE_PREVIOUS_HASH"},
            ),
            (
                "supersedes mismatch",
                lambda payload: payload["spec"]["metadata"].__setitem__(
                    "supersedes", 0
                ),
                {"CHANGE_SUPERSEDES"},
            ),
            (
                "latest change log missing",
                lambda payload: payload["spec"]["change_log"].pop(),
                {"CHANGE_LOG"},
            ),
        )
        for name, mutate, expected in cases:
            with self.subTest(name=name):
                self.assert_exact_rules(
                    self.run_mutation(
                        CHANGE_V2,
                        mutate,
                        previous=CHANGE_V1,
                        refresh_hash=True,
                    ),
                    expected,
                )

    def test_r10_material_snapshot_covers_non_entity_contract(self) -> None:
        def change_input_trust(payload: dict) -> None:
            self.prepare_approved_change(
                payload,
                ["SPEC-approved-change-request"],
                lambda current: current["spec"]["inputs"][0].__setitem__(
                    "trust", "human-reviewed"
                ),
            )

        self.assert_exact_rules(
            self.run_mutation(
                CHANGE_V1,
                change_input_trust,
                previous=CHANGE_V1,
                refresh_hash=True,
            ),
            set(),
        )

    def test_r10_material_snapshot_requires_exact_impact_sets(self) -> None:
        def omit_spec_impact(payload: dict) -> None:
            self.prepare_approved_change(
                payload,
                [],
                lambda current: current["spec"]["inputs"][0].__setitem__(
                    "trust", "human-reviewed"
                ),
                logged_ids=["SPEC-approved-change-request"],
            )

        def add_spurious_spec_impact(payload: dict) -> None:
            self.prepare_approved_change(
                payload,
                ["REQ-030", "SPEC-approved-change-request"],
                lambda current: current["spec"]["requirements"][0].__setitem__(
                    "behavior", "Show one ranked evidence-backed action."
                ),
                logged_ids=["REQ-030"],
            )

        cases = (
            ("omitted spec impact", omit_spec_impact),
            ("spurious spec impact", add_spurious_spec_impact),
        )
        for name, mutate in cases:
            with self.subTest(name=name):
                self.assert_exact_rules(
                    self.run_mutation(
                        CHANGE_V1,
                        mutate,
                        previous=CHANGE_V1,
                        refresh_hash=True,
                    ),
                    {"CHANGE_IMPACT_SET"},
                )

    def test_r10_material_change_requires_fresh_reapproval(self) -> None:
        def reuse_previous_approval(payload: dict) -> None:
            payload["spec"]["metadata"]["approved_at"] = "2026-07-14"
            payload["spec"]["change_log"][-1]["date"] = "2026-07-14"

        self.assert_exact_rules(
            self.run_mutation(
                CHANGE_V2,
                reuse_previous_approval,
                previous=CHANGE_V1,
                refresh_hash=True,
            ),
            {"CHANGE_REAPPROVAL"},
        )

    def test_r10_previous_is_required_for_each_change_marker(self) -> None:
        def previous_hash_only(payload: dict) -> None:
            payload["spec"]["change_control"] = {
                "previous_content_hash": payload["spec"]["metadata"]["content_hash"]
            }

        def null_previous_hash(payload: dict) -> None:
            payload["spec"]["change_control"] = {"previous_content_hash": None}

        def supersedes_only(payload: dict) -> None:
            payload["spec"]["metadata"]["supersedes"] = 0

        for name, mutate in (
            ("previous hash", previous_hash_only),
            ("null previous hash key", null_previous_hash),
            ("supersedes", supersedes_only),
        ):
            with self.subTest(name=name):
                self.assert_exact_rules(
                    self.run_mutation(CHANGE_V1, mutate, refresh_hash=True),
                    {"PREVIOUS_REQUIRED"},
                )

    def test_r10_remaining_previous_and_change_id_rules_are_exact(self) -> None:
        draft_previous = self.run_checker(CHANGE_V2, previous=COMPLETE)
        self.assert_exact_rules(draft_previous, {"CHANGE_PREVIOUS_STATUS"})

        malformed_previous = self.run_text("spec: [unterminated\n")
        self.assert_exact_rules(malformed_previous, {"SPEC_PARSE"})
        with tempfile.TemporaryDirectory() as temporary_directory:
            previous_path = Path(temporary_directory) / "previous.yaml"
            previous_path.write_text("spec: [unterminated\n", encoding="utf-8")
            invalid_previous = self.run_checker(COMPLETE, previous=previous_path)
        self.assert_exact_rules(invalid_previous, {"PREVIOUS_SPEC_INVALID"})

        def undeclared_change_id(payload: dict) -> None:
            payload["spec"]["change_log"][-1]["changed_ids"].append("REQ-999")

        self.assert_exact_rules(
            self.run_mutation(CHANGE_V1, undeclared_change_id, refresh_hash=True),
            {"CHANGE_ID_REFERENCE"},
        )

        previous = self.load_fixture(CHANGE_V1)
        other_spec = copy.deepcopy(previous)
        other_spec["spec"]["metadata"]["id"] = "SPEC-other-product"
        other_spec["spec"]["change_log"][-1]["changed_ids"][0] = "SPEC-other-product"
        other_spec["spec"]["metadata"]["content_hash"] = CHECKER_MODULE.canonical_content_hash(
            other_spec
        )
        with tempfile.TemporaryDirectory() as temporary_directory:
            other_path = Path(temporary_directory) / "other.yaml"
            other_path.write_text(
                yaml.safe_dump(other_spec, sort_keys=False), encoding="utf-8"
            )
            mismatched_spec = self.run_checker(CHANGE_V2, previous=other_path)
        self.assert_exact_rules(mismatched_spec, {"CHANGE_SPEC_ID"})

    def test_r10_removed_id_rule_is_exact(self) -> None:
        previous = self.load_fixture(CHANGE_V1)
        current = copy.deepcopy(previous)
        self.prepare_approved_change(
            current,
            ["REQ-030"],
            lambda payload: payload["spec"]["requirements"].pop(),
        )
        current["spec"]["metadata"]["content_hash"] = CHECKER_MODULE.canonical_content_hash(
            current
        )
        findings: list[dict[str, str]] = []
        CHECKER_MODULE.validate_change_control(current, previous, findings)
        self.assert_finding_rules(findings, {"CHANGE_ID_REMOVAL"})

    def test_r10_stale_content_hash_is_rejected(self) -> None:
        result = self.run_mutation(
            CHANGE_V2,
            lambda payload: payload["spec"]["requirements"][0].__setitem__(
                "behavior", "Changed without refreshing the hash."
            ),
            previous=CHANGE_V1,
        )
        self.assert_exact_rules(result, {"CONTENT_HASH"})

    def test_r10_retired_ids_cannot_be_reused(self) -> None:
        previous = self.load_fixture(CHANGE_V1)
        previous["spec"]["requirements"][0]["status"] = "retired"
        previous["spec"]["metadata"]["content_hash"] = CHECKER_MODULE.canonical_content_hash(
            previous
        )
        with tempfile.TemporaryDirectory() as temporary_directory:
            previous_path = Path(temporary_directory) / "previous.yaml"
            previous_path.write_text(
                yaml.safe_dump(previous, sort_keys=False),
                encoding="utf-8",
            )
            result = self.run_mutation(
                CHANGE_V2,
                lambda payload: payload["spec"]["change_control"].__setitem__(
                    "previous_content_hash",
                    previous["spec"]["metadata"]["content_hash"],
                ),
                previous=previous_path,
                refresh_hash=True,
            )
        self.assert_exact_rules(result, {"CHANGE_ID_REUSE"})

    def test_r10_hash_excludes_only_metadata_content_hash(self) -> None:
        payload = self.load_fixture(CHANGE_V1)
        first = CHECKER_MODULE.canonical_content_hash(payload)
        payload["spec"]["metadata"]["content_hash"] = "arbitrary"
        second = CHECKER_MODULE.canonical_content_hash(payload)
        payload["spec"]["objective"]["outcome"] = "Materially changed outcome."
        third = CHECKER_MODULE.canonical_content_hash(payload)
        self.assertEqual(first, second)
        self.assertNotEqual(second, third)

    def test_round5_collection_valued_enums_fail_closed_without_traceback(self) -> None:
        targets = (
            (
                "evidence class",
                lambda payload, value: payload["spec"]["evidence"][0].__setitem__(
                    "class", value
                ),
                {"EVIDENCE_SCHEMA"},
            ),
            (
                "requirement priority",
                lambda payload, value: payload["spec"]["requirements"][0].__setitem__(
                    "priority", value
                ),
                {"REQUIREMENT_SCHEMA"},
            ),
            (
                "requirement status",
                lambda payload, value: payload["spec"]["requirements"][0].__setitem__(
                    "status", value
                ),
                {"REQUIREMENT_SCHEMA"},
            ),
            (
                "test kind",
                lambda payload, value: payload["spec"]["tests"][0].__setitem__(
                    "kind", value
                ),
                {"TEST_SCHEMA"},
            ),
            (
                "test result",
                lambda payload, value: payload["spec"]["tests"][0].__setitem__(
                    "result", value
                ),
                {"TEST_SCHEMA"},
            ),
            (
                "gate operator",
                lambda payload, value: payload["spec"]["stages"][4]["gate"].__setitem__(
                    "threshold",
                    {"metric": "METRIC-001", "operator": value, "value": 0.85},
                ),
                {"GATE_THRESHOLD"},
            ),
        )
        for shape_name, value in (("list", []), ("mapping", {})):
            for field_name, mutate, expected in targets:
                with self.subTest(field=field_name, shape=shape_name):
                    self.assert_exact_rules(
                        self.run_mutation(
                            COMPLETE,
                            lambda payload, mutate=mutate, value=value: mutate(
                                payload, value
                            ),
                        ),
                        expected,
                    )

    def test_round5_requirement_status_is_required_and_enumerated(self) -> None:
        cases = (
            (
                "missing",
                lambda payload: payload["spec"]["requirements"][0].pop("status"),
            ),
            (
                "unknown",
                lambda payload: payload["spec"]["requirements"][0].__setitem__(
                    "status", "paused"
                ),
            ),
            (
                "boolean",
                lambda payload: payload["spec"]["requirements"][0].__setitem__(
                    "status", True
                ),
            ),
        )
        for name, mutate in cases:
            with self.subTest(name=name):
                self.assert_exact_rules(
                    self.run_mutation(COMPLETE, mutate), {"REQUIREMENT_SCHEMA"}
                )

    def test_round5_evidence_provenance_and_assumption_strings_are_required(self) -> None:
        def reported_without_source(payload: dict) -> None:
            payload["spec"]["evidence"][0]["class"] = "reported"
            payload["spec"]["evidence"][0].pop("source")

        source_cases = (
            (
                "observed source missing",
                COMPLETE,
                lambda payload: payload["spec"]["evidence"][0].pop("source"),
                {"EVIDENCE_SCHEMA"},
            ),
            (
                "reported source missing",
                COMPLETE,
                reported_without_source,
                {"EVIDENCE_SCHEMA"},
            ),
            (
                "reported source is a collection",
                COMPLETE,
                lambda payload: payload["spec"]["evidence"][0].update(
                    {"class": "reported", "source": []}
                ),
                {"EVIDENCE_SCHEMA"},
            ),
        )
        for name, fixture, mutate, expected in source_cases:
            with self.subTest(name=name):
                self.assert_exact_rules(self.run_mutation(fixture, mutate), expected)

        for field_name in ("owner", "validation_trigger", "expiry"):
            with self.subTest(assumption_field=field_name):
                self.assert_exact_rules(
                    self.run_mutation(
                        SPARSE,
                        lambda payload, field_name=field_name: payload["spec"][
                            "evidence"
                        ][0].__setitem__(field_name, {}),
                    ),
                    {"ASSUMPTION_FIELDS"},
                )

    def test_round5_metric_requires_complete_typed_schema_for_p0_measurement(self) -> None:
        for field_name in (
            "measure",
            "baseline",
            "target",
            "window",
            "source",
            "requirements",
        ):
            with self.subTest(missing=field_name):
                self.assert_exact_rules(
                    self.run_mutation(
                        COMPLETE,
                        lambda payload, field_name=field_name: payload["spec"][
                            "metrics"
                        ][0].pop(field_name),
                    ),
                    {"METRIC_SCHEMA", "REQ_MEASUREMENT"},
                )

        invalid_pairs = (
            (True, 0.85),
            (0.60, False),
            (0.60, "high"),
            ("manual", 0.85),
            ([], []),
            ({}, {}),
            ("", "high"),
        )
        for baseline, target in invalid_pairs:
            with self.subTest(baseline=baseline, target=target):
                self.assert_exact_rules(
                    self.run_mutation(
                        COMPLETE,
                        lambda payload, baseline=baseline, target=target: payload[
                            "spec"
                        ]["metrics"][0].update(
                            {"baseline": baseline, "target": target}
                        ),
                    ),
                    {"METRIC_SCHEMA", "REQ_MEASUREMENT"},
                )

        for requirements in ([], ["REQ-001", "REQ-001"], [True]):
            with self.subTest(requirements=requirements):
                expected = {"METRIC_SCHEMA", "REQ_MEASUREMENT"}
                if requirements == [True]:
                    expected.add("REFERENCE_SHAPE")
                self.assert_exact_rules(
                    self.run_mutation(
                        COMPLETE,
                        lambda payload, requirements=requirements: payload["spec"][
                            "metrics"
                        ][0].__setitem__("requirements", requirements),
                    ),
                    expected,
                )

    def test_round5_metric_accepts_numeric_or_qualitative_string_pairs(self) -> None:
        numeric = self.run_mutation(
            COMPLETE,
            lambda payload: payload["spec"]["metrics"][0].update(
                {"baseline": 0.60, "target": 0.85}
            ),
        )
        qualitative = self.run_mutation(
            COMPLETE,
            lambda payload: payload["spec"]["metrics"][0].update(
                {"baseline": "manual review", "target": "assisted review"}
            ),
        )
        self.assert_exact_rules(numeric, set())
        self.assert_exact_rules(qualitative, set())

    def test_round5_gate_threshold_variants_are_strict_and_checkable(self) -> None:
        def set_threshold(payload: dict, threshold) -> None:
            payload["spec"]["stages"][4]["gate"]["threshold"] = threshold

        valid_metric_gate = self.run_mutation(
            COMPLETE,
            lambda payload: set_threshold(
                payload,
                {"metric": "METRIC-001", "operator": ">=", "value": 0.85},
            ),
        )
        self.assert_exact_rules(valid_metric_gate, set())

        valid_protocol_gate = self.run_mutation(
            COMPLETE,
            lambda payload: set_threshold(
                payload,
                {
                    "protocol": "python -m unittest",
                    "pass_condition": "All planned P0 acceptance tests pass.",
                },
            ),
        )
        self.assert_exact_rules(valid_protocol_gate, set())

        invalid_thresholds = (
            {"metric": "", "operator": ">=", "value": 0.85},
            {"metric": ["METRIC-001"], "operator": ">=", "value": 0.85},
            {"metric": "METRIC-999", "operator": ">=", "value": 0.85},
            {"metric": "METRIC-001", "operator": "about", "value": 0.85},
            {"metric": "METRIC-001", "operator": ">=", "value": True},
            {"metric": "METRIC-001", "operator": ">=", "value": "high"},
            {"protocol": "", "pass_condition": "All tests pass."},
            {"protocol": "Review", "pass_condition": ""},
        )
        for threshold in invalid_thresholds:
            with self.subTest(threshold=threshold):
                self.assert_exact_rules(
                    self.run_mutation(
                        COMPLETE,
                        lambda payload, threshold=threshold: set_threshold(
                            payload, threshold
                        ),
                    ),
                    {"GATE_THRESHOLD"},
                )

    def test_round5_complete_material_snapshot_detects_all_non_entity_surfaces(self) -> None:
        material_mutations = (
            lambda payload: payload["spec"]["metadata"].__setitem__(
                "owner", "Portfolio Lead"
            ),
            lambda payload: payload["spec"]["objective"].__setitem__(
                "outcome", "A reviewer can choose and explain one evidence-backed action."
            ),
            lambda payload: payload["spec"]["serves"]["archetypes"][0].__setitem__(
                "archetype", "Senior case reviewer"
            ),
            lambda payload: payload["spec"]["boundaries"]["always"].__setitem__(
                0, "Show attributed evidence and confidence."
            ),
            lambda payload: payload["spec"]["experience"]["state_disposition"][
                0
            ].__setitem__("rationale", "The authenticated case is the entry point."),
            lambda payload: payload["spec"]["agents"].append(
                {
                    "name": "recommendation-agent",
                    "problem_classes": ["PC1"],
                    "authority": "recommend-only",
                }
            ),
            lambda payload: payload["spec"]["guardrails"][0].__setitem__(
                "target", "Zero unconfirmed sends."
            ),
            lambda payload: payload["spec"]["traceability"][0]["through"].append(
                "UX-030"
            ),
            lambda payload: payload["spec"]["stages"][0]["outputs"].append(
                "REQ-030"
            ),
        )
        for index, mutate_material in enumerate(material_mutations):
            def prepare(payload: dict, mutate_material=mutate_material) -> None:
                self.prepare_approved_change(
                    payload,
                    ["SPEC-approved-change-request"],
                    mutate_material,
                )

            with self.subTest(surface=index):
                self.assert_exact_rules(
                    self.run_mutation(
                        CHANGE_V1,
                        prepare,
                        previous=CHANGE_V1,
                        refresh_hash=True,
                    ),
                    set(),
                )

    def test_round5_retirement_is_declared_and_retired_ids_are_immutable(self) -> None:
        def retire_requirement(payload: dict) -> None:
            self.prepare_approved_change(
                payload,
                ["REQ-030"],
                lambda current: current["spec"]["requirements"][0].__setitem__(
                    "status", "retired"
                ),
            )
            payload["spec"]["change_control"]["retired_ids"] = ["REQ-030"]

        self.assert_exact_rules(
            self.run_mutation(
                CHANGE_V1,
                retire_requirement,
                previous=CHANGE_V1,
                refresh_hash=True,
            ),
            set(),
        )

    def test_round5_previous_is_required_after_marker_stripping(self) -> None:
        def strip_markers(payload: dict) -> None:
            payload["spec"].pop("change_control")
            payload["spec"]["metadata"]["supersedes"] = None

        without_previous = self.run_mutation(
            CHANGE_V2,
            strip_markers,
            refresh_hash=True,
        )
        with_previous = self.run_mutation(
            CHANGE_V2,
            strip_markers,
            previous=CHANGE_V1,
            refresh_hash=True,
        )
        self.assert_exact_rules(without_previous, {"PREVIOUS_REQUIRED"})
        self.assert_exact_rules(
            with_previous,
            {
                "CHANGE_DOWNSTREAM_STALE",
                "CHANGE_IMPACT_SET",
                "CHANGE_PREVIOUS_HASH",
                "CHANGE_RETIRED_SET",
                "CHANGE_SUPERSEDES",
            },
        )

    def test_round5_rejects_same_path_and_same_hash_previous_identity(self) -> None:
        same_path = self.run_checker(CHANGE_V1, previous=CHANGE_V1)
        self.assert_exact_rules(same_path, {"CHANGE_SELF_COMPARISON"})

        with tempfile.TemporaryDirectory() as temporary_directory:
            clone = Path(temporary_directory) / "current.yaml"
            clone.write_text(CHANGE_V1.read_text(encoding="utf-8"), encoding="utf-8")
            same_hash = self.run_checker(clone, previous=CHANGE_V1)
        self.assert_exact_rules(same_hash, {"CHANGE_SELF_COMPARISON"})

    def test_round5_change_control_lists_require_unique_strings(self) -> None:
        cases = (
            (
                "changed ids mapping",
                lambda payload: payload["spec"]["change_control"].__setitem__(
                    "changed_ids", {}
                ),
                {"CHANGE_IMPACT_SET"},
            ),
            (
                "changed ids duplicate",
                lambda payload: payload["spec"]["change_control"].__setitem__(
                    "changed_ids", ["REQ-030", "REQ-030"]
                ),
                {"CHANGE_IMPACT_SET"},
            ),
            (
                "retired ids missing",
                lambda payload: payload["spec"]["change_control"].pop(
                    "retired_ids"
                ),
                {"CHANGE_RETIRED_SET"},
            ),
            (
                "retired ids mapping",
                lambda payload: payload["spec"]["change_control"].__setitem__(
                    "retired_ids", {}
                ),
                {"CHANGE_RETIRED_SET"},
            ),
            (
                "retired ids duplicate",
                lambda payload: payload["spec"]["change_control"].__setitem__(
                    "retired_ids", ["REQ-030", "REQ-030"]
                ),
                {"CHANGE_RETIRED_SET"},
            ),
            (
                "log changed ids mapping",
                lambda payload: payload["spec"]["change_log"][-1].__setitem__(
                    "changed_ids", {}
                ),
                {"CHANGE_LOG"},
            ),
            (
                "log changed ids duplicate",
                lambda payload: payload["spec"]["change_log"][-1].__setitem__(
                    "changed_ids", ["REQ-030", "REQ-030"]
                ),
                {"CHANGE_LOG"},
            ),
        )
        for name, mutate, expected in cases:
            with self.subTest(name=name):
                self.assert_exact_rules(
                    self.run_mutation(
                        CHANGE_V2,
                        mutate,
                        previous=CHANGE_V1,
                        refresh_hash=True,
                    ),
                    expected,
                )

    def test_round5_noop_comparison_still_rejects_invalid_controls(self) -> None:
        def prepare_noop(payload: dict) -> None:
            self.prepare_approved_change(payload, [], lambda current: None)

        def prepare_noop_with_current_downstream(payload: dict) -> None:
            prepare_noop(payload)
            payload["spec"]["change_control"]["downstream_status"] = "current"

        self.assert_exact_rules(
            self.run_mutation(
                CHANGE_V1,
                prepare_noop,
                previous=CHANGE_V1,
                refresh_hash=True,
            ),
            {"CHANGE_IMPACT_SET", "CHANGE_LOG", "CHANGE_NOOP"},
        )
        self.assert_exact_rules(
            self.run_mutation(
                CHANGE_V1,
                prepare_noop_with_current_downstream,
                previous=CHANGE_V1,
                refresh_hash=True,
            ),
            {
                "CHANGE_DOWNSTREAM_STALE",
                "CHANGE_IMPACT_SET",
                "CHANGE_LOG",
                "CHANGE_NOOP",
            },
        )

    def test_round5_material_change_requires_a_different_current_hash(self) -> None:
        previous_hash = self.load_fixture(CHANGE_V1)["spec"]["metadata"][
            "content_hash"
        ]
        result = self.run_mutation(
            CHANGE_V2,
            lambda payload: payload["spec"]["metadata"].__setitem__(
                "content_hash", previous_hash
            ),
            previous=CHANGE_V1,
        )
        self.assert_exact_rules(result, {"CHANGE_CONTENT_HASH", "CONTENT_HASH"})

    def test_round5_latest_change_log_is_complete_and_current(self) -> None:
        cases = (
            lambda payload: payload["spec"]["change_log"][-1].__setitem__(
                "version", 99
            ),
            lambda payload: payload["spec"]["change_log"][-1].__setitem__(
                "date", "2026-07-16"
            ),
            lambda payload: payload["spec"]["change_log"][-1].__setitem__(
                "reason", ""
            ),
            lambda payload: payload["spec"]["change_log"][-1].__setitem__(
                "evidence", []
            ),
            lambda payload: payload["spec"]["change_log"][-1].__setitem__(
                "approved_by", "Another Lead"
            ),
            lambda payload: payload["spec"]["change_log"][-1].__setitem__(
                "changed_ids", ["REQ-030"]
            ),
        )
        for index, mutate in enumerate(cases):
            with self.subTest(case=index):
                self.assert_exact_rules(
                    self.run_mutation(
                        CHANGE_V2,
                        mutate,
                        previous=CHANGE_V1,
                        refresh_hash=True,
                    ),
                    {"CHANGE_LOG"},
                )

    def test_round5_reapproval_date_must_be_strictly_later(self) -> None:
        for approval_date in ("2026-07-14", "2026-07-13"):
            def set_approval_date(payload: dict, approval_date=approval_date) -> None:
                payload["spec"]["metadata"]["approved_at"] = approval_date
                payload["spec"]["change_log"][-1]["date"] = approval_date

            with self.subTest(approval_date=approval_date):
                self.assert_exact_rules(
                    self.run_mutation(
                        CHANGE_V2,
                        set_approval_date,
                        previous=CHANGE_V1,
                        refresh_hash=True,
                    ),
                    {"CHANGE_REAPPROVAL"},
                )

    def test_r11_json_is_exact_sorted_and_deterministic(self) -> None:
        def add_two_findings(payload: dict) -> None:
            payload["spec"]["boundaries"]["never"] = []
            payload["spec"]["requirements"][0]["traces"] = []

        first = self.run_mutation(COMPLETE, add_two_findings)
        second = self.run_mutation(COMPLETE, add_two_findings)
        self.assertEqual(first.stdout, second.stdout)
        findings = self.assert_exact_rules(
            first,
            {"BOUNDARY_TIER", "REQ_BACKWARD_TRACE"},
        )
        self.assertEqual(
            findings,
            sorted(
                findings,
                key=lambda row: (
                    row["severity"],
                    row["rule"],
                    row["entity"],
                    row["message"],
                ),
            ),
        )
        for row in findings:
            self.assertEqual(
                list(row),
                ["severity", "rule", "entity", "message"],
            )
            self.assertTrue(all(isinstance(value, str) for value in row.values()))

    def test_r11_human_table_escapes_cells(self) -> None:
        rendered = CHECKER_MODULE.render_table(
            [CHECKER_MODULE.finding("RULE|X", "row\n2", "message | detail\nnext")]
        )
        self.assertIn(r"RULE\|X", rendered)
        self.assertIn("row<br>2", rendered)
        self.assertIn(r"message \| detail<br>next", rendered)

    def test_orphan_p0_requirement_fails_backward_trace_rule(self) -> None:
        result = self.run_checker(ORPHAN_P0)
        findings = self.assert_exact_rules(result, {"REQ_BACKWARD_TRACE"})
        self.assertTrue(
            any(row["entity"] == "REQ-001" for row in findings),
            findings,
        )


if __name__ == "__main__":
    unittest.main()
