from __future__ import annotations

import copy
from contextlib import contextmanager
from datetime import date as calendar_date
import importlib.util
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

import yaml


SKILL_ROOT = Path(__file__).resolve().parents[1]
SKILLS_ROOT = SKILL_ROOT.parent
CHECKER = SKILL_ROOT / "scripts" / "check_framework_handoff.py"
COLD_START_RUNNER = SKILL_ROOT / "scripts" / "run_cold_start.py"
SKILL = SKILL_ROOT / "SKILL.md"
FIXTURES = SKILL_ROOT / "evals" / "files"
HANDOFF = FIXTURES / "valid-handoff.yaml"
STALE_HASH = FIXTURES / "planted-defects" / "stale-spec-hash.yaml"
SPEC = SKILLS_ROOT / "spec-driven-development" / "evals" / "files" / "approved-change-request" / "v1.yaml"
PRD = SKILLS_ROOT / "prd-author" / "evals" / "files" / "valid-projection.yaml"
CONFORMANCE = (
    SKILLS_ROOT / "information-architecture-designer" / "evals" / "files" / "valid-conformance.yaml"
)
VERIFICATION = SKILLS_ROOT / "prototype-qa" / "evals" / "files" / "valid-report.yaml"

RULES = {
    "HANDOFF_ACCEPTANCE_MAP",
    "HANDOFF_COLD_START",
    "HANDOFF_COLD_START_EVIDENCE",
    "HANDOFF_CONFORMANCE_INVALID",
    "HANDOFF_DECISION",
    "HANDOFF_DUPLICATE_ID",
    "HANDOFF_DUPLICATE_REF",
    "HANDOFF_FROZEN_PATH",
    "HANDOFF_FROZEN_SCHEMA",
    "HANDOFF_GATE_MAP",
    "HANDOFF_GATE_SCHEMA",
    "HANDOFF_HASH",
    "HANDOFF_HIDDEN_OPEN_ITEM",
    "HANDOFF_ID",
    "HANDOFF_INPUT_FORMAT",
    "HANDOFF_INPUT_PATH",
    "HANDOFF_METADATA",
    "HANDOFF_OPEN_ITEMS",
    "HANDOFF_OUTCOME",
    "HANDOFF_P0_MAP",
    "HANDOFF_PATH",
    "HANDOFF_PRD_INVALID",
    "HANDOFF_ROOT",
    "HANDOFF_SCHEMA",
    "HANDOFF_SPEC_INVALID",
    "HANDOFF_SPEC_REF",
    "HANDOFF_SPEC_STATUS",
    "HANDOFF_TARGET",
    "HANDOFF_VERIFICATION_INVALID",
    "HANDOFF_WORK_ITEM",
    "HANDOFF_YAML_ALIAS",
    "HANDOFF_YAML_DUPLICATE_KEY",
}


def load_checker():
    module_spec = importlib.util.spec_from_file_location(
        "fde_framework_handoff_checker", CHECKER
    )
    if module_spec is None or module_spec.loader is None:
        raise RuntimeError(f"Cannot load framework handoff checker: {CHECKER}")
    module = importlib.util.module_from_spec(module_spec)
    sys.modules[module_spec.name] = module
    module_spec.loader.exec_module(module)
    return module


class FrameworkHandoffCheckerTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.checker = load_checker()
        cls.valid_handoff = yaml.safe_load(HANDOFF.read_text(encoding="utf-8"))
        cls.valid_verification = yaml.safe_load(
            VERIFICATION.read_text(encoding="utf-8")
        )

    @contextmanager
    def temporary_repo_directory(self):
        with tempfile.TemporaryDirectory(dir=SKILL_ROOT / "evals") as directory:
            yield Path(directory)

    def repo_relative(self, path: Path) -> str:
        return path.resolve().relative_to(self.checker.REPO_ROOT.resolve()).as_posix()

    def run_checker(
        self,
        handoff: Path = HANDOFF,
        *,
        spec: Path = SPEC,
        prd: Path = PRD,
        conformance: Path = CONFORMANCE,
        verification: Path = VERIFICATION,
    ) -> subprocess.CompletedProcess[str]:
        return subprocess.run(
            [
                sys.executable,
                str(CHECKER),
                "--spec",
                str(spec),
                "--prd",
                str(prd),
                "--conformance",
                str(conformance),
                "--verification",
                str(verification),
                "--handoff",
                str(handoff),
                "--json",
            ],
            capture_output=True,
            text=True,
            check=False,
        )

    def assert_result_rules(
        self,
        result: subprocess.CompletedProcess[str],
        expected: set[str],
        *,
        exact: bool = False,
    ) -> None:
        self.assertNotIn("Traceback", result.stderr)
        self.assertEqual("", result.stderr)
        findings = json.loads(result.stdout)
        actual = {row["rule"] for row in findings}
        self.assertLessEqual(actual, RULES, findings)
        if exact:
            self.assertEqual(expected, actual, findings)
        else:
            self.assertTrue(expected.issubset(actual), findings)
        self.assertEqual(0 if not findings else 1, result.returncode)

    def validate_payload(
        self,
        payload,
        *,
        spec: Path = SPEC,
        prd: Path = PRD,
        conformance: Path = CONFORMANCE,
        verification: Path = VERIFICATION,
        refresh_evidence: bool = False,
    ) -> list[dict[str, str]]:
        with self.temporary_repo_directory() as directory:
            handoff = directory / "handoff.yaml"
            if refresh_evidence:
                contract = payload["handoff_contract"]
                evidence = directory / "cold-start.json"
                contract["cold_start"]["evidence"] = {
                    "path": self.repo_relative(evidence),
                    "sha256": "0" * 64,
                }
            handoff.write_text(
                yaml.safe_dump(payload, sort_keys=False), encoding="utf-8"
            )
            if refresh_evidence:
                result = subprocess.run(
                    [
                        sys.executable,
                        str(COLD_START_RUNNER),
                        "--handoff",
                        str(handoff),
                        "--output",
                        str(evidence),
                    ],
                    capture_output=True,
                    text=True,
                    check=False,
                )
                expected_result = payload["handoff_contract"]["cold_start"]["result"]
                self.assertEqual(0 if expected_result == "pass" else 1, result.returncode, result.stdout)
                payload["handoff_contract"]["cold_start"]["evidence"]["sha256"] = (
                    self.checker.sha256_file(evidence)
                )
                handoff.write_text(
                    yaml.safe_dump(payload, sort_keys=False), encoding="utf-8"
                )
            findings = self.checker.validate(
                spec, prd, conformance, verification, handoff
            )
        self.assertLessEqual({row["rule"] for row in findings}, RULES, findings)
        return findings

    def rules_for(self, mutate=None, *, refresh_evidence: bool = False) -> set[str]:
        payload = copy.deepcopy(self.valid_handoff)
        if mutate is not None:
            mutate(payload["handoff_contract"])
        return {
            row["rule"]
            for row in self.validate_payload(
                payload, refresh_evidence=refresh_evidence
            )
        }

    def test_valid_handoff_passes_cli(self) -> None:
        result = self.run_checker()
        self.assert_result_rules(result, set(), exact=True)
        self.assertEqual([], json.loads(result.stdout))

    def test_stale_hash_fixture_blocks(self) -> None:
        self.assert_result_rules(
            self.run_checker(STALE_HASH),
            {"HANDOFF_COLD_START_EVIDENCE", "HANDOFF_SPEC_REF"},
            exact=True,
        )

    def test_missing_gate_fields_block(self) -> None:
        for field in ("threshold", "verifier", "owner"):
            with self.subTest(field=field):
                rules = self.rules_for(
                    lambda contract, field=field: contract["acceptance_gates"][0].pop(
                        field
                    )
                )
                self.assertIn("HANDOFF_GATE_SCHEMA", rules)
                self.assertIn("HANDOFF_GATE_MAP", rules)

    def test_missing_p0_map_and_duplicate_work_items_block(self) -> None:
        self.assertIn(
            "HANDOFF_P0_MAP",
            self.rules_for(
                lambda contract: contract.__setitem__("requirement_work_items", [])
            ),
        )

        def duplicate_work_item(contract):
            duplicate = copy.deepcopy(
                contract["requirement_work_items"][0]["work_items"][0]
            )
            duplicate["id"] = "WI-031"
            contract["requirement_work_items"][0]["work_items"].append(duplicate)

        self.assertIn("HANDOFF_DUPLICATE_REF", self.rules_for(duplicate_work_item))

        def duplicate_work_id(contract):
            duplicate = copy.deepcopy(
                contract["requirement_work_items"][0]["work_items"][0]
            )
            duplicate["path"] = contract["frozen"]["prototype"]["path"]
            contract["requirement_work_items"][0]["work_items"].append(duplicate)

        self.assertIn("HANDOFF_DUPLICATE_ID", self.rules_for(duplicate_work_id))
        self.assertEqual(
            set(),
            self.rules_for(
                lambda contract: contract["requirement_work_items"][0][
                    "work_items"
                ][0].__setitem__("owner", "Engineering Lead"),
                refresh_evidence=True,
            ),
        )

    def test_orphan_acceptance_verifier_blocks(self) -> None:
        def orphan(contract):
            row = copy.deepcopy(contract["acceptance_verifiers"][0])
            row["acceptance"] = "AC-999"
            contract["acceptance_verifiers"].append(row)

        self.assertIn("HANDOFF_ACCEPTANCE_MAP", self.rules_for(orphan))

    def test_duplicate_router_key_is_rejected_by_strict_loader(self) -> None:
        mutations = {
            "router": (
                "    router_owner: superpowers\n",
                "    router_owner: superpowers\n    router_owner: agent-skills\n",
            ),
            "path": (
                "    prd:\n      path: 03_Agents-and-Skills/Skills/",
                "    prd:\n      path: duplicate.yaml\n      path: 03_Agents-and-Skills/Skills/",
            ),
        }
        for name, (old, new) in mutations.items():
            with self.subTest(name=name), self.temporary_repo_directory() as directory:
                original = HANDOFF.read_text(encoding="utf-8")
                self.assertIn(old, original)
                raw = original.replace(old, new)
                handoff = directory / f"duplicate-{name}.yaml"
                handoff.write_text(raw, encoding="utf-8")
                result = self.run_checker(handoff)
                self.assert_result_rules(
                    result, {"HANDOFF_YAML_DUPLICATE_KEY"}, exact=True
                )

    def test_duplicate_design_path_blocks(self) -> None:
        def duplicate_path(contract):
            contract["frozen"]["design_artifacts"].append(
                copy.deepcopy(contract["frozen"]["design_artifacts"][0])
            )

        self.assertIn("HANDOFF_FROZEN_SCHEMA", self.rules_for(duplicate_path))

    def test_reasked_questions_and_blockers_fail_cold_start(self) -> None:
        for field, value in (
            ("required_inputs_present", False),
            ("reasked_questions", ["What is the approved behavior?"]),
            ("unresolved_blockers", ["Missing implementation owner"]),
        ):
            with self.subTest(field=field):
                self.assertIn(
                    "HANDOFF_COLD_START",
                    self.rules_for(
                        lambda contract, field=field, value=value: contract[
                            "cold_start"
                        ].__setitem__(field, value)
                    ),
                )

    def test_round37_exact_hash_evidence_and_projection_schema(self) -> None:
        def remove_frozen_hashes(contract):
            frozen = contract["frozen"]
            for name in ("spec", "prd", "prototype", "conformance", "verification"):
                frozen[name].pop("sha256", None)
            for row in frozen["design_artifacts"]:
                if isinstance(row, dict):
                    row.pop("sha256", None)

        self.assertIn("HANDOFF_FROZEN_SCHEMA", self.rules_for(remove_frozen_hashes))
        self.assertIn(
            "HANDOFF_COLD_START",
            self.rules_for(lambda contract: contract["cold_start"].pop("evidence", None)),
        )
        self.assertIn(
            "HANDOFF_OUTCOME",
            self.rules_for(
                lambda contract: contract.__setitem__(
                    "outcome", "Invented behavior-bearing downstream prose."
                )
            ),
        )
        self.assertIn(
            "HANDOFF_DECISION",
            self.rules_for(lambda contract: contract["decision"].pop("owner", None)),
        )

    def test_round37_typed_ids_and_discriminated_acceptance_schema(self) -> None:
        self.assertIn(
            "HANDOFF_ID",
            self.rules_for(
                lambda contract: contract["metadata"].__setitem__(
                    "id", "case-action"
                )
            ),
        )

        def restore_loose_acceptance_row(contract):
            contract["acceptance_verifiers"][0] = {
                "acceptance": "AC-030",
                "requirement": "REQ-030",
                "test": "TEST-030",
                "gate": "GATE-04",
                "verifier": {"kind": "command", "ref": "python -m unittest"},
                "owner": "Test Lead",
            }

        self.assertIn(
            "HANDOFF_ACCEPTANCE_MAP", self.rules_for(restore_loose_acceptance_row)
        )

    def test_round37_expired_yellow_decision_blocks(self) -> None:
        def expired_yellow(contract):
            contract["decision"] = {
                "light": "yellow",
                "owner": "Product Lead",
                "trigger": "Recheck the dependency.",
                "expiry": "2000-01-01",
            }

        self.assertIn("HANDOFF_DECISION", self.rules_for(expired_yellow))

    def test_round37_same_path_upstream_and_artifact_swaps_block(self) -> None:
        with self.temporary_repo_directory() as directory:
            prd = directory / "prd.yaml"
            prd.write_bytes(PRD.read_bytes())
            artifact = directory / "design.md"
            artifact.write_text("# Frozen design\n", encoding="utf-8")
            payload = copy.deepcopy(self.valid_handoff)
            contract = payload["handoff_contract"]
            contract["frozen"]["prd"] = {
                "path": self.repo_relative(prd),
                "sha256": self.checker.sha256_file(prd),
            }
            contract["frozen"]["design_artifacts"][2] = {
                "kind": "design",
                "path": self.repo_relative(artifact),
                "sha256": self.checker.sha256_file(artifact),
            }
            handoff = directory / "handoff.yaml"
            evidence = directory / "cold-start.json"
            contract["cold_start"]["evidence"] = {
                "path": self.repo_relative(evidence),
                "sha256": "0" * 64,
            }
            handoff.write_text(yaml.safe_dump(payload, sort_keys=False), encoding="utf-8")
            runner = subprocess.run(
                [
                    sys.executable,
                    str(COLD_START_RUNNER),
                    "--handoff",
                    str(handoff),
                    "--output",
                    str(evidence),
                ],
                capture_output=True,
                text=True,
                check=False,
            )
            self.assertEqual(0, runner.returncode, runner.stdout)
            contract["cold_start"]["evidence"]["sha256"] = self.checker.sha256_file(
                evidence
            )
            handoff.write_text(yaml.safe_dump(payload, sort_keys=False), encoding="utf-8")

            prd.write_bytes(PRD.read_bytes() + b"\n")
            artifact.write_text("# Swapped design\n", encoding="utf-8")
            findings = self.checker.validate(
                SPEC, prd, CONFORMANCE, VERIFICATION, handoff
            )
        self.assertIn("HANDOFF_HASH", {row["rule"] for row in findings})

    def test_round37_zero_byte_and_missing_design_contract_block(self) -> None:
        with self.temporary_repo_directory() as directory:
            empty = directory / "empty.md"
            empty.write_bytes(b"")
            payload = copy.deepcopy(self.valid_handoff)
            row = payload["handoff_contract"]["frozen"]["design_artifacts"][2]
            row["path"] = self.repo_relative(empty)
            row["sha256"] = self.checker.sha256_file(empty)
            rules = {
                finding["rule"]
                for finding in self.validate_payload(payload)
            }
        self.assertIn("HANDOFF_PATH", rules)

        def remove_required_rows(contract):
            contract["frozen"]["design_artifacts"] = [
                row
                for row in contract["frozen"]["design_artifacts"]
                if row["kind"] not in {"design-system", "trust-architecture"}
                and not row["path"].endswith("implementation-plan.md")
            ]

        self.assertIn(
            "HANDOFF_FROZEN_SCHEMA", self.rules_for(remove_required_rows)
        )

    def test_round37_outcome_and_cross_registry_authority_block(self) -> None:
        for field, value in (
            ("requirement", "REQ-999"),
            ("metric", "METRIC-999"),
            ("statement", "Invented downstream behavior."),
        ):
            with self.subTest(field=field):
                self.assertIn(
                    "HANDOFF_OUTCOME",
                    self.rules_for(
                        lambda contract, field=field, value=value: contract[
                            "outcome"
                        ].__setitem__(field, value)
                    ),
                )

        def collide_with_canonical_id(contract):
            contract["requirement_work_items"][0]["work_items"][0]["id"] = (
                "REQ-030"
            )

        rules = self.rules_for(collide_with_canonical_id)
        self.assertIn("HANDOFF_ID", rules)
        self.assertIn("HANDOFF_DUPLICATE_ID", rules)

    def test_round37_green_with_open_item_and_tampered_evidence_block(self) -> None:
        def add_open_item_under_green(contract):
            contract["open_items"] = [
                {
                    "id": "OPEN-001",
                    "item": "Resolve ownership.",
                    "why_open": "The receiver is not assigned.",
                    "how_to_resolve": "Assign a receiving lead.",
                    "owner": "Product Lead",
                    "status": "open",
                }
            ]
            contract["no_open_items_reason"] = None

        self.assertIn("HANDOFF_DECISION", self.rules_for(add_open_item_under_green))

        with self.temporary_repo_directory() as directory:
            evidence = directory / "evidence.json"
            evidence.write_text(
                json.dumps(
                    {
                        "schema": "fde.handoff-cold-start/v1",
                        "target": "superpowers",
                        "entry_point": "subagent-driven-dev",
                        "contract_id": "HANDOFF-case-action",
                        "contract_hash": "sha256:tampered",
                        "required_inputs": [],
                        "reasked_questions": [],
                        "unresolved_blockers": [],
                        "result": "pass",
                    }
                ),
                encoding="utf-8",
            )
            payload = copy.deepcopy(self.valid_handoff)
            payload["handoff_contract"]["cold_start"]["evidence"] = {
                "path": self.repo_relative(evidence),
                "sha256": self.checker.sha256_file(evidence),
            }
            findings = self.validate_payload(payload)
        self.assertIn(
            "HANDOFF_COLD_START_EVIDENCE",
            {row["rule"] for row in findings},
        )

    def test_receiver_rejects_hash_mismatch(self) -> None:
        with self.temporary_repo_directory() as directory:
            payload = copy.deepcopy(self.valid_handoff)
            payload["handoff_contract"]["frozen"]["prototype"]["sha256"] = "f" * 64
            handoff = directory / "handoff.yaml"
            handoff.write_text(yaml.safe_dump(payload, sort_keys=False), encoding="utf-8")
            result = subprocess.run(
                [
                    sys.executable,
                    str(COLD_START_RUNNER),
                    "--handoff",
                    str(handoff),
                ],
                capture_output=True,
                text=True,
                check=False,
            )
        evidence = json.loads(result.stdout)
        self.assertEqual(1, result.returncode)
        self.assertEqual("fail", evidence["result"])
        self.assertTrue(
            any("Hash mismatch" in blocker for blocker in evidence["unresolved_blockers"])
        )

    def test_run_checker_honors_alternate_upstream_arguments(self) -> None:
        with self.temporary_repo_directory() as directory:
            cases = (
                ("spec", "spec: {}\n", "HANDOFF_SPEC_INVALID"),
                ("prd", "prd: {}\n", "HANDOFF_PRD_INVALID"),
                (
                    "conformance",
                    "execute_conformance: {}\n",
                    "HANDOFF_CONFORMANCE_INVALID",
                ),
                (
                    "verification",
                    "verification: {}\n",
                    "HANDOFF_VERIFICATION_INVALID",
                ),
            )
            for argument, content, expected_rule in cases:
                with self.subTest(argument=argument):
                    alternate = directory / f"invalid-{argument}.yaml"
                    alternate.write_text(content, encoding="utf-8")
                    result = self.run_checker(**{argument: alternate})
                    self.assert_result_rules(result, {expected_rule})

    def test_malformed_schemas_and_extra_behavior_fields_block(self) -> None:
        wrong_root = {"handoff": self.valid_handoff["handoff_contract"]}
        self.assertEqual(
            {"HANDOFF_ROOT"},
            {row["rule"] for row in self.validate_payload(wrong_root)},
        )
        self.assertIn(
            "HANDOFF_SCHEMA",
            self.rules_for(
                lambda contract: contract.__setitem__(
                    "behavior", "Invented downstream behavior"
                )
            ),
        )
        self.assertIn(
            "HANDOFF_WORK_ITEM",
            self.rules_for(
                lambda contract: contract["requirement_work_items"][0][
                    "work_items"
                ][0].__setitem__("behavior", "Invented downstream behavior")
            ),
        )
        self.assertIn(
            "HANDOFF_FROZEN_SCHEMA",
            self.rules_for(
                lambda contract: contract["frozen"].__setitem__(
                    "design_artifacts", "design.md"
                )
            ),
        )

    def test_malformed_yaml_fails_without_traceback(self) -> None:
        with self.temporary_repo_directory() as directory:
            handoff = directory / "malformed.yaml"
            handoff.write_text("handoff_contract: [\n", encoding="utf-8")
            result = self.run_checker(handoff)
        self.assertEqual(1, result.returncode)
        self.assertEqual("", result.stderr)
        self.assertNotIn("Traceback", result.stdout)
        self.assertTrue(json.loads(result.stdout))

        with self.temporary_repo_directory() as directory:
            handoff = directory / "handoff.md"
            handoff.write_text(
                "```yaml\n"
                + HANDOFF.read_text(encoding="utf-8")
                + "```\n",
                encoding="utf-8",
            )
            result = self.run_checker(handoff)
        self.assert_result_rules(
            result, {"HANDOFF_INPUT_FORMAT"}, exact=True
        )

    def test_path_traversal_missing_and_symlink_block(self) -> None:
        self.assertIn(
            "HANDOFF_PATH",
            self.rules_for(
                lambda contract: contract["frozen"]["design_artifacts"][0].__setitem__(
                    "path", "../outside.md"
                )
            ),
        )
        self.assertIn(
            "HANDOFF_PATH",
            self.rules_for(
                lambda contract: contract["frozen"]["prototype"].__setitem__(
                    "path",
                    "03_Agents-and-Skills/Skills/framework-handoff/evals/artifacts/missing.md",
                )
            ),
        )
        with self.temporary_repo_directory() as directory:
            target = directory / "target.md"
            target.write_text("fixture\n", encoding="utf-8")
            symlink = directory / "symlink.md"
            symlink.symlink_to(target)
            payload = copy.deepcopy(self.valid_handoff)
            payload["handoff_contract"]["frozen"]["design_artifacts"][0][
                "path"
            ] = (
                symlink.relative_to(self.checker.REPO_ROOT).as_posix()
            )
            handoff = directory / "symlink-handoff.yaml"
            handoff.write_text(
                yaml.safe_dump(payload, sort_keys=False), encoding="utf-8"
            )
            findings = self.checker.validate(
                SPEC, PRD, CONFORMANCE, VERIFICATION, handoff
            )
        self.assertIn("HANDOFF_PATH", {row["rule"] for row in findings})

    def test_frozen_input_paths_must_exactly_match_cli(self) -> None:
        self.assertIn(
            "HANDOFF_FROZEN_PATH",
            self.rules_for(
                lambda contract: contract["frozen"]["prd"].__setitem__(
                    "path", contract["frozen"]["prototype"]["path"]
                )
            ),
        )
        self.assertIn(
            "HANDOFF_FROZEN_PATH",
            self.rules_for(
                lambda contract: contract["frozen"]["spec"].__setitem__(
                    "path", contract["frozen"]["prototype"]["path"]
                )
            ),
        )

    def test_outside_repo_input_is_rejected_without_traceback(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            outside = Path(directory) / "handoff.yaml"
            outside.write_text(HANDOFF.read_text(encoding="utf-8"), encoding="utf-8")
            result = self.run_checker(outside)
        self.assert_result_rules(result, {"HANDOFF_INPUT_PATH"}, exact=True)

    def test_empty_open_items_require_reason_and_complete_rows_pass(self) -> None:
        self.assertIn(
            "HANDOFF_OPEN_ITEMS",
            self.rules_for(
                lambda contract: contract.__setitem__("no_open_items_reason", None)
            ),
        )

        def add_open_item(contract):
            contract["open_items"] = [
                {
                    "id": "OPEN-001",
                    "item": "Confirm deployment window.",
                    "why_open": "The receiving team owns scheduling.",
                    "how_to_resolve": "Receiving lead records the deployment window.",
                    "owner": "Receiving Lead",
                    "status": "open",
                }
            ]
            contract["no_open_items_reason"] = None
            contract["decision"] = {
                "light": "yellow",
                "owner": "Product Lead",
                "trigger": "Resolve the declared receiving-team item.",
                "expiry": "2099-12-31",
            }

        self.assertEqual(
            set(), self.rules_for(add_open_item, refresh_evidence=True)
        )

        def malformed_open_item(contract):
            add_open_item(contract)
            contract["open_items"][0]["how_to_resolve"] = ""

        self.assertIn("HANDOFF_OPEN_ITEMS", self.rules_for(malformed_open_item))

    def test_hidden_open_upstream_risk_blocks_and_exact_owner_passes(self) -> None:
        with self.temporary_repo_directory() as directory:
            verification_payload = copy.deepcopy(self.valid_verification)
            verification_payload["verification"]["residual_risks"][0][
                "status"
            ] = "open"
            verification = directory / "verification.yaml"
            verification.write_text(
                yaml.safe_dump(verification_payload, sort_keys=False),
                encoding="utf-8",
            )
            payload = copy.deepcopy(self.valid_handoff)
            contract = payload["handoff_contract"]
            contract["frozen"]["verification"]["path"] = self.repo_relative(
                verification
            )
            contract["frozen"]["verification"]["sha256"] = self.checker.sha256_file(
                verification
            )
            findings = self.validate_payload(
                payload,
                verification=verification,
                refresh_evidence=True,
            )
            self.assertIn(
                "HANDOFF_HIDDEN_OPEN_ITEM", {row["rule"] for row in findings}
            )

            contract["open_items"] = [
                {
                    "id": "OPEN-RISK-030",
                    "item": "Validation uses a bounded fixture sample.",
                    "why_open": "The sample does not prove production outcomes.",
                    "how_to_resolve": "Run the production evaluation window.",
                    "owner": "Test Lead",
                    "status": "open",
                }
            ]
            contract["no_open_items_reason"] = None
            contract["decision"] = {
                "light": "yellow",
                "owner": "Product Lead",
                "trigger": "Resolve the open validation risk.",
                "expiry": "2099-12-31",
            }
            self.assertEqual(
                [],
                self.validate_payload(
                    payload,
                    verification=verification,
                    refresh_evidence=True,
                ),
            )

            contract["open_items"][0]["owner"] = "Wrong Owner"
            findings = self.validate_payload(
                payload,
                verification=verification,
                refresh_evidence=True,
            )
            self.assertIn("HANDOFF_OPEN_ITEMS", {row["rule"] for row in findings})

    def test_decision_light_logic(self) -> None:
        valid = (
            ("green", None, None),
            ("yellow", "Recheck the dependency.", "2099-12-31"),
            ("red", "Ownership transfer is blocked.", None),
            ("red", "Ownership transfer is blocked.", "2099-12-31"),
        )
        for light, trigger, expiry in valid:
            with self.subTest(valid=(light, trigger, expiry)):
                def set_valid_decision(
                    contract, light=light, trigger=trigger, expiry=expiry
                ):
                    contract["decision"] = {
                        "light": light,
                        "owner": "Product Lead",
                        "trigger": trigger,
                        "expiry": expiry,
                    }
                    if light == "red":
                        contract["cold_start"]["result"] = "fail"
                        contract["cold_start"]["unresolved_blockers"] = [
                            "Red handoff decision blocks router transfer"
                        ]

                self.assertEqual(
                    set(),
                    self.rules_for(
                        set_valid_decision,
                        refresh_evidence=True,
                    ),
                )
        invalid = (
            ("green", "Unexpected trigger", None),
            ("yellow", "Recheck the dependency.", None),
            ("yellow", "Recheck the dependency.", "08/01/2026"),
            ("yellow", "Recheck the dependency.", calendar_date(2026, 8, 1)),
            ("red", None, None),
            ("blue", None, None),
        )
        for light, trigger, expiry in invalid:
            with self.subTest(invalid=(light, trigger, expiry)):
                self.assertIn(
                    "HANDOFF_DECISION",
                    self.rules_for(
                        lambda contract, light=light, trigger=trigger, expiry=expiry: contract.__setitem__(
                            "decision",
                            {
                                "light": light,
                                "owner": "Product Lead",
                                "trigger": trigger,
                                "expiry": expiry,
                            },
                        )
                    ),
                )

    def test_framework_entry_and_single_router_mapping(self) -> None:
        valid = (
            ("agent-skills", "PLAN"),
            ("agent-skills", "BUILD"),
            ("superpowers", "writing-plans"),
            ("superpowers", "subagent-driven-dev"),
            ("in-house", "plan"),
        )
        for framework, entry_point in valid:
            with self.subTest(valid=(framework, entry_point)):
                self.assertEqual(
                    set(),
                    self.rules_for(
                        lambda contract, framework=framework, entry_point=entry_point: contract.__setitem__(
                            "target",
                            {
                                "framework": framework,
                                "entry_point": entry_point,
                                "router_owner": framework,
                            },
                        ),
                        refresh_evidence=True,
                    ),
                )

    def test_acceptance_verifier_helper_preserves_all_dispositions(self) -> None:
        gate = {
            "owner": "Quality Lead",
            "verifier": {"kind": "checklist", "ref": "CHECKLIST-QUALITY"},
        }
        dispositions = (
            {"disposition": "test", "test": "TEST-001"},
            {"disposition": "golden", "golden_case": "TEST-002"},
            {
                "disposition": "human",
                "protocol": "Moderated review",
                "owner": "Design Lead",
            },
            {
                "disposition": "blocked",
                "reason": "Evidence is incomplete.",
                "owner": "Research Lead",
            },
        )
        for disposition in dispositions:
            with self.subTest(disposition=disposition["disposition"]):
                row = {
                    "acceptance": "AC-001",
                    "requirement": "REQ-001",
                    "gate": "GATE-04",
                    "owner": "Quality Lead",
                    "acceptance_verifier": copy.deepcopy(disposition),
                    "gate_verifier": copy.deepcopy(gate["verifier"]),
                }
                self.assertTrue(
                    self.checker.acceptance_verifier_matches(row, disposition, gate)
                )
                row["acceptance_verifier"]["disposition"] = "changed"
                self.assertFalse(
                    self.checker.acceptance_verifier_matches(row, disposition, gate)
                )

    def test_receiver_cold_start_runner_is_deterministic(self) -> None:
        outputs = []
        for _ in range(2):
            result = subprocess.run(
                [
                    sys.executable,
                    str(COLD_START_RUNNER),
                    "--handoff",
                    str(HANDOFF),
                ],
                capture_output=True,
                text=True,
                check=False,
            )
            self.assertEqual(0, result.returncode, result.stdout)
            outputs.append(json.loads(result.stdout))
        self.assertEqual(outputs[0], outputs[1])
        self.assertEqual("fde.handoff-cold-start/v1", outputs[0]["schema"])
        self.assertEqual([], outputs[0]["reasked_questions"])
        self.assertEqual([], outputs[0]["unresolved_blockers"])
        self.assertEqual("pass", outputs[0]["result"])
        for framework, entry_point, owner in (
            ("agent-skills", "writing-plans", "agent-skills"),
            ("in-house", "plan", "superpowers"),
            ("unknown", "plan", "unknown"),
        ):
            with self.subTest(invalid=(framework, entry_point, owner)):
                self.assertIn(
                    "HANDOFF_TARGET",
                    self.rules_for(
                        lambda contract, framework=framework, entry_point=entry_point, owner=owner: contract.__setitem__(
                            "target",
                            {
                                "framework": framework,
                                "entry_point": entry_point,
                                "router_owner": owner,
                            },
                        )
                    ),
                )

    def test_upstream_prd_is_fully_revalidated(self) -> None:
        with self.temporary_repo_directory() as directory:
            prd_payload = yaml.safe_load(PRD.read_text(encoding="utf-8"))
            prd_payload["prd"]["spec_ref"]["content_hash"] = "sha256:stale"
            prd = directory / "prd.yaml"
            prd.write_text(
                yaml.safe_dump(prd_payload, sort_keys=False), encoding="utf-8"
            )
            payload = copy.deepcopy(self.valid_handoff)
            payload["handoff_contract"]["frozen"]["prd"]["path"] = (
                self.repo_relative(prd)
            )
            handoff = directory / "handoff.yaml"
            handoff.write_text(
                yaml.safe_dump(payload, sort_keys=False), encoding="utf-8"
            )
            findings = self.checker.validate(
                SPEC, prd, CONFORMANCE, VERIFICATION, handoff
            )
        rules = {row["rule"] for row in findings}
        self.assertIn("HANDOFF_PRD_INVALID", rules)
        self.assertIn("HANDOFF_CONFORMANCE_INVALID", rules)
        self.assertIn("HANDOFF_VERIFICATION_INVALID", rules)

    def test_skill_and_checker_publish_source_contract_markers(self) -> None:
        skill = SKILL.read_text(encoding="utf-8")
        checker = CHECKER.read_text(encoding="utf-8")
        for marker in (
            "handoff_contract:",
            "design-system",
            "trust-architecture",
            "implementation-plan.md",
            "requirement_work_items:",
            "acceptance_verifiers:",
            "acceptance_verifier:",
            "gate_verifier:",
            "acceptance_gates:",
            "sha256:",
            "fde.handoff-cold-start/v1",
            "evidence: {path:",
            "required_inputs_present: true",
            "reasked_questions: []",
            "unresolved_blockers: []",
            "result: pass",
            "outcome: {requirement:",
            "owner: <named owner>",
            "scripts/check_framework_handoff.py",
            "scripts/run_cold_start.py",
            "--verification",
            "router_owner",
            "GATE-04",
        ):
            self.assertIn(marker, skill, marker)
        for marker in (
            "SPEC_MODULE.validate",
            "PRD_MODULE.validate",
            "CONFORMANCE_MODULE.validate",
            "VERIFICATION_MODULE.validate",
            "HANDOFF_SPEC_REF",
            "HANDOFF_GATE_SCHEMA",
            "HANDOFF_COLD_START",
        ):
            self.assertIn(marker, checker, marker)
        for legacy_marker in (
            "design_artifacts: [<repo-relative path>]",
            "outcome: <non-empty product outcome>",
            "decision: {light: green|yellow|red, trigger:",
            "Frozen path reference must contain only a non-empty path.",
            "exact typed AC to REQ to TEST to GATE schema",
        ):
            self.assertNotIn(legacy_marker, skill + checker, legacy_marker)


if __name__ == "__main__":
    unittest.main()