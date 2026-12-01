from __future__ import annotations

import copy
from contextlib import contextmanager
import importlib.util
import json
import re
import shlex
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

import yaml


SKILL_ROOT = Path(__file__).resolve().parents[1]
SKILLS_ROOT = SKILL_ROOT.parent
CHECKER = SKILL_ROOT / "scripts" / "check_verification_coverage.py"
FIXTURES = SKILL_ROOT / "evals" / "files"
EVIDENCE = SKILL_ROOT / "evals" / "evidence"
REPLAY = EVIDENCE / "tests" / "replay_test_030.py"
REPORT = FIXTURES / "valid-report.yaml"
UNCOVERED_P0 = FIXTURES / "planted-defects" / "uncovered-p0.yaml"
SPEC = SKILLS_ROOT / "spec-driven-development" / "evals" / "files" / "approved-change-request" / "v1.yaml"
PRD = SKILLS_ROOT / "prd-author" / "evals" / "files" / "valid-projection.yaml"
CONFORMANCE = (
    SKILLS_ROOT / "information-architecture-designer" / "evals" / "files" / "valid-conformance.yaml"
)
PROTOTYPE_QA_SKILL = SKILL_ROOT / "SKILL.md"
TDD_SKILL = SKILLS_ROOT / "test-driven-development" / "SKILL.md"
EVAL_SKILL = SKILLS_ROOT / "agentic-eval-harness" / "SKILL.md"
VERIFY_COMMAND = SKILL_ROOT.parents[1] / "commands" / "verify.md"

FIRST_INCREMENT_RULES = {
    "VERIFY_ROOT",
    "VERIFY_SCHEMA",
    "VERIFY_SPEC_REF",
    "VERIFY_EVIDENCE_PATH",
    "VERIFY_EVIDENCE_ENVELOPE",
    "VERIFY_DUPLICATE_ID",
    "VERIFY_QA_REF",
    "VERIFY_QA_RESULT",
    "VERIFY_TEST_REF",
    "VERIFY_TEST_EVIDENCE",
    "VERIFY_GOLDEN_REF",
    "VERIFY_EVAL_SUMMARY",
    "VERIFY_GATE_REF",
    "VERIFY_COVERAGE",
    "VERIFY_BLOCKING_DEFECT",
    "VERIFY_SPEC_GAP",
}
EXPECTED_COVERAGE = {
    "requirements": {"covered": 1, "uncovered": [], "percent": 100},
    "acceptance": {"covered": 1, "uncovered": [], "percent": 100},
    "states": {"covered": 1, "uncovered": [], "percent": 100},
    "gates": {"covered": 5, "uncovered": [], "percent": 100},
    "qa_acceptance": {"covered": 1, "uncovered": [], "percent": 100},
    "qa_states": {"covered": 1, "uncovered": [], "percent": 100},
    "tdd_requirements": {"covered": 1, "uncovered": [], "percent": 100},
    "tdd_acceptance": {"covered": 1, "uncovered": [], "percent": 100},
    "eval_acceptance": {"covered": 1, "uncovered": [], "percent": 100},
}


def load_checker():
    module_spec = importlib.util.spec_from_file_location(
        "fde_verification_coverage_checker", CHECKER
    )
    if module_spec is None or module_spec.loader is None:
        raise RuntimeError(f"Cannot load verification checker: {CHECKER}")
    module = importlib.util.module_from_spec(module_spec)
    sys.modules[module_spec.name] = module
    module_spec.loader.exec_module(module)
    return module


def load_replay():
    module_spec = importlib.util.spec_from_file_location("fde_test_030_replay", REPLAY)
    if module_spec is None or module_spec.loader is None:
        raise RuntimeError(f"Cannot load replay fixture: {REPLAY}")
    module = importlib.util.module_from_spec(module_spec)
    sys.modules[module_spec.name] = module
    module_spec.loader.exec_module(module)
    return module


class VerificationCoverageCheckerTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.checker = load_checker()
        cls.replay = load_replay()
        cls.valid_report = yaml.safe_load(REPORT.read_text(encoding="utf-8"))

    def validate_payload(
        self,
        payload,
        *,
        prd: Path = PRD,
        conformance: Path = CONFORMANCE,
    ):
        with tempfile.TemporaryDirectory() as directory:
            report = Path(directory) / "report.yaml"
            report.write_text(yaml.safe_dump(payload, sort_keys=False), encoding="utf-8")
            findings, coverage = self.checker.validate_with_coverage(
                SPEC, prd, conformance, report
            )
        self.assertLessEqual(
            {row["rule"] for row in findings}, FIRST_INCREMENT_RULES, findings
        )
        return findings, coverage

    def findings_for(self, mutate=None):
        payload = copy.deepcopy(self.valid_report)
        if mutate is not None:
            mutate(payload["verification"])
        return self.validate_payload(payload)[0]

    def rules_for(self, mutate=None) -> set[str]:
        return {row["rule"] for row in self.findings_for(mutate)}

    @contextmanager
    def copied_evidence(self):
        with tempfile.TemporaryDirectory() as directory:
            evals_root = Path(directory) / "evals"
            evidence_root = evals_root / "evidence"
            shutil.copytree(EVIDENCE, evidence_root)
            original_evals = self.checker.EVALS_ROOT
            original_evidence = self.checker.EVIDENCE_ROOT
            try:
                self.checker.EVALS_ROOT = evals_root
                self.checker.EVIDENCE_ROOT = evidence_root
                yield evidence_root
            finally:
                self.checker.EVALS_ROOT = original_evals
                self.checker.EVIDENCE_ROOT = original_evidence

    def rules_for_evidence_mutation(self, relative_path: str, mutate) -> set[str]:
        with self.copied_evidence() as evidence_root:
            artifact = evidence_root / relative_path
            envelope = json.loads(artifact.read_text(encoding="utf-8"))
            mutate(envelope)
            artifact.write_text(
                json.dumps(envelope, indent=2, sort_keys=True) + "\n",
                encoding="utf-8",
            )
            return self.rules_for()

    def test_valid_report_passes_with_exact_computed_coverage(self) -> None:
        findings, coverage = self.checker.validate_with_coverage(
            SPEC, PRD, CONFORMANCE, REPORT
        )
        self.assertEqual([], findings)
        self.assertEqual(EXPECTED_COVERAGE, coverage)

    def test_cli_json_is_machine_readable(self) -> None:
        result = subprocess.run(
            [
                sys.executable,
                str(CHECKER),
                "--spec",
                str(SPEC),
                "--prd",
                str(PRD),
                "--conformance",
                str(CONFORMANCE),
                "--report",
                str(REPORT),
                "--json",
            ],
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertEqual(0, result.returncode, result.stderr)
        self.assertEqual(
            {"findings": [], "coverage": EXPECTED_COVERAGE},
            json.loads(result.stdout),
        )
        self.assertNotIn("Traceback", result.stderr)

    def test_wrong_root_and_schema_fail_with_exact_rules(self) -> None:
        wrong_root = {"verification_report": self.valid_report["verification"]}
        findings, _ = self.validate_payload(wrong_root)
        self.assertEqual({"VERIFY_ROOT"}, {row["rule"] for row in findings})
        self.assertIn(
            "VERIFY_SCHEMA",
            self.rules_for(lambda report: report["qa_cases"][0].update({"extra": True})),
        )
        self.assertIn(
            "VERIFY_SCHEMA",
            self.rules_for(lambda report: report.__setitem__("coverage", [])),
        )

    def test_spec_ref_and_upstream_controls_are_revalidated(self) -> None:
        self.assertIn(
            "VERIFY_SPEC_REF",
            self.rules_for(
                lambda report: report["spec_ref"].__setitem__(
                    "content_hash", "sha256:stale"
                )
            ),
        )
        with tempfile.TemporaryDirectory() as directory:
            temporary = Path(directory)
            bad_prd_payload = yaml.safe_load(PRD.read_text(encoding="utf-8"))
            bad_prd_payload["prd"]["spec_ref"]["content_hash"] = "sha256:stale"
            bad_prd = temporary / "bad-prd.yaml"
            bad_prd.write_text(
                yaml.safe_dump(bad_prd_payload, sort_keys=False), encoding="utf-8"
            )
            findings, _ = self.validate_payload(self.valid_report, prd=bad_prd)
            self.assertIn("VERIFY_SPEC_REF", {row["rule"] for row in findings})

            bad_execute_payload = yaml.safe_load(
                CONFORMANCE.read_text(encoding="utf-8")
            )
            bad_execute_payload["execute_conformance"]["spec_ref"][
                "content_hash"
            ] = "sha256:stale"
            bad_execute = temporary / "bad-execute.yaml"
            bad_execute.write_text(
                yaml.safe_dump(bad_execute_payload, sort_keys=False), encoding="utf-8"
            )
            findings, _ = self.validate_payload(
                self.valid_report, conformance=bad_execute
            )
            self.assertIn("VERIFY_SPEC_REF", {row["rule"] for row in findings})

    def test_qa_requires_canonical_edges_and_all_six_dimensions(self) -> None:
        self.assertIn(
            "VERIFY_QA_REF",
            self.rules_for(
                lambda report: report["qa_cases"][0].__setitem__(
                    "acceptance", ["AC-999"]
                )
            ),
        )
        self.assertIn(
            "VERIFY_QA_REF",
            self.rules_for(
                lambda report: report["qa_cases"][0].__setitem__(
                    "states", ["STATE-999"]
                )
            ),
        )
        self.assertIn(
            "VERIFY_QA_REF",
            self.rules_for(
                lambda report: report["qa_cases"][0]["dimensions"].remove(
                    "accessibility"
                )
            ),
        )

    def test_all_nine_row_evidence_paths_must_resolve(self) -> None:
        mutations = [
            lambda report: report["qa_cases"][0].__setitem__("evidence_path", "evidence/missing.txt"),
            lambda report: report["test_records"][0].__setitem__("red_evidence", "evidence/missing.txt"),
            lambda report: report["test_records"][0].__setitem__("green_evidence", "evidence/missing.txt"),
            lambda report: report["golden_cases"][0].__setitem__("evidence_path", "evidence/missing.txt"),
        ]
        mutations.extend(
            lambda report, index=index: report["gate_results"][index].__setitem__(
                "evidence_path", "evidence/missing.txt"
            )
            for index in range(5)
        )
        for index, mutate in enumerate(mutations, start=1):
            with self.subTest(evidence_field=index):
                self.assertIn("VERIFY_EVIDENCE_PATH", self.rules_for(mutate))

    def test_eval_and_defect_evidence_paths_must_resolve(self) -> None:
        mutations = [
            lambda report: report["eval_summary"]["critic_gate"].__setitem__(
                "evidence_path", "evidence/missing.txt"
            ),
            lambda report: report["eval_summary"]["no_auto_execute"].__setitem__(
                "evidence_path", "evidence/missing.txt"
            ),
            lambda report: report["eval_summary"]["provenance"].__setitem__(
                "evidence_path", "evidence/missing.json"
            ),
            lambda report: report["eval_summary"]["calibration"].__setitem__(
                "evidence_path", "evidence/missing.json"
            ),
            lambda report: report["eval_summary"]["falsifying_probes"].__setitem__(
                "evidence_path", "evidence/missing.json"
            ),
            lambda report: report["eval_summary"]["guardrails"][0].__setitem__(
                "evidence_path", "evidence/missing.txt"
            ),
            lambda report: report["blocking_defects"].append(
                {
                    "id": "DEFECT-030",
                    "severity": "minor",
                    "status": "closed",
                    "evidence_path": "evidence/missing.txt",
                }
            ),
        ]
        for mutate in mutations:
            self.assertIn("VERIFY_EVIDENCE_PATH", self.rules_for(mutate))

    def test_evidence_rejects_traversal_absolute_empty_and_symlink_paths(self) -> None:
        for value in ("../valid-report.yaml", "evidence/../valid-report.yaml", "/etc/hosts"):
            with self.subTest(value=value):
                self.assertIsNone(self.checker.evidence_file(value))
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            evidence = root / "evidence"
            evidence.mkdir()
            empty = evidence / "empty.txt"
            empty.write_text("", encoding="utf-8")
            outside = root / "outside.txt"
            outside.write_text("PASS", encoding="utf-8")
            link = evidence / "link.txt"
            link.symlink_to(outside)
            original_evals = self.checker.EVALS_ROOT
            original_evidence = self.checker.EVIDENCE_ROOT
            try:
                self.checker.EVALS_ROOT = root
                self.checker.EVIDENCE_ROOT = evidence
                self.assertIsNone(self.checker.evidence_file("evidence/empty.txt"))
                self.assertIsNone(self.checker.evidence_file("evidence/link.txt"))
            finally:
                self.checker.EVALS_ROOT = original_evals
                self.checker.EVIDENCE_ROOT = original_evidence

    def test_duplicate_qa_id_is_rejected(self) -> None:
        def duplicate(report) -> None:
            report["qa_cases"].append(copy.deepcopy(report["qa_cases"][0]))

        self.assertIn("VERIFY_DUPLICATE_ID", self.rules_for(duplicate))

    def test_duplicate_ids_within_and_across_modalities_are_rejected(self) -> None:
        mutations = []
        for section in ("qa_cases", "test_records", "golden_cases"):
            mutations.append(
                lambda report, section=section: report[section].append(
                    copy.deepcopy(report[section][0])
                )
            )
        mutations.append(
            lambda report: report["test_records"][0].__setitem__(
                "id", report["qa_cases"][0]["id"]
            )
        )
        for mutate in mutations:
            self.assertIn("VERIFY_DUPLICATE_ID", self.rules_for(mutate))

    def test_duplicate_canonical_references_are_rejected(self) -> None:
        mutations = [
            lambda report: report["qa_cases"][0]["acceptance"].append("AC-030"),
            lambda report: report["qa_cases"][0]["states"].append("STATE-030"),
            lambda report: report["test_records"].append(
                {
                    **copy.deepcopy(report["test_records"][0]),
                    "id": "TEST-031",
                }
            ),
            lambda report: report["golden_cases"].append(
                {
                    **copy.deepcopy(report["golden_cases"][0]),
                    "id": "GOLDEN-031",
                }
            ),
        ]
        for mutate in mutations:
            self.assertIn("VERIFY_DUPLICATE_ID", self.rules_for(mutate))

    def test_gate_guardrail_defect_and_risk_ids_are_unique(self) -> None:
        gate_payload = copy.deepcopy(self.valid_report)
        gate_payload["verification"]["gate_results"].append(
            copy.deepcopy(gate_payload["verification"]["gate_results"][0])
        )
        findings, _ = self.validate_payload(gate_payload)
        self.assertIn("VERIFY_GATE_REF", {row["rule"] for row in findings})

        self.assertIn(
            "VERIFY_EVAL_SUMMARY",
            self.rules_for(
                lambda report: report["eval_summary"]["guardrails"].append(
                    copy.deepcopy(report["eval_summary"]["guardrails"][0])
                )
            ),
        )

        for section, row in (
            (
                "blocking_defects",
                {
                    "id": "DEFECT-030",
                    "severity": "minor",
                    "status": "closed",
                    "evidence_path": "evidence/qa/qa-030.json",
                },
            ),
            (
                "residual_risks",
                {
                    "id": "RISK-030",
                    "risk": "A second bounded risk.",
                    "owner": "Test Lead",
                    "status": "accepted",
                },
            ),
        ):
            count = 2 if section == "blocking_defects" else 1
            self.assertIn(
                "VERIFY_DUPLICATE_ID",
                self.rules_for(
                    lambda report, section=section, row=row, count=count: report[
                        section
                    ].extend(
                        copy.deepcopy(row) for _ in range(count)
                    )
                ),
            )

    def test_qa_result_severity_and_actual_semantics_are_exact(self) -> None:
        mutations = [
            lambda report: report["qa_cases"][0].__setitem__("result", "passed"),
            lambda report: report["qa_cases"][0].__setitem__("severity", "info"),
            lambda report: report["qa_cases"][0].__setitem__("severity", "major"),
            lambda report: report["qa_cases"][0].__setitem__("actual", "No action is shown."),
        ]
        expected_rules = ["VERIFY_QA_REF", "VERIFY_QA_REF", "VERIFY_QA_RESULT", "VERIFY_QA_RESULT"]
        for mutate, expected_rule in zip(mutations, expected_rules):
            self.assertIn(expected_rule, self.rules_for(mutate))

    def test_fail_and_blocked_qa_cannot_cover_acceptance_states_or_dimensions(self) -> None:
        for result, severity in (("fail", "major"), ("blocked", "blocking")):
            payload = copy.deepcopy(self.valid_report)
            case = payload["verification"]["qa_cases"][0]
            case["result"] = result
            case["severity"] = severity
            findings, coverage = self.validate_payload(payload)
            self.assertIn("VERIFY_COVERAGE", {row["rule"] for row in findings})
            self.assertEqual(["AC-030"], coverage["qa_acceptance"]["uncovered"])
            self.assertEqual(["STATE-030"], coverage["qa_states"]["uncovered"])

    def test_blank_or_contradictory_expected_behavior_is_a_spec_gap(self) -> None:
        self.assertIn(
            "VERIFY_SPEC_GAP",
            self.rules_for(
                lambda report: report["qa_cases"][0].__setitem__("expected", "")
            ),
        )
        self.assertIn(
            "VERIFY_SPEC_GAP",
            self.rules_for(
                lambda report: report["qa_cases"][0].__setitem__(
                    "expected", "Contradictory approved behaviors remain unresolved."
                )
            ),
        )
        self.assertIn(
            "VERIFY_SPEC_GAP",
            self.rules_for(
                lambda report: report["qa_cases"][0].__setitem__(
                    "expected", "SPEC_GAP: two approved paths contradict"
                )
            ),
        )

    def test_tdd_requires_canonical_test_trace_and_red_green_evidence(self) -> None:
        for field, value in (
            ("acceptance", "AC-999"),
            ("test", "TEST-999"),
            ("red_evidence", ""),
            ("green_evidence", ""),
        ):
            with self.subTest(field=field):
                self.assertIn(
                    "VERIFY_TEST_REF",
                    self.rules_for(
                        lambda report, field=field, value=value: report[
                            "test_records"
                        ][0].__setitem__(field, value)
                    ),
                )

    def test_tdd_id_result_and_red_green_proof_are_strict(self) -> None:
        cases = [
            ("VERIFY_TEST_REF", lambda report: report["test_records"][0].__setitem__("id", "TDD-030")),
            ("VERIFY_TEST_REF", lambda report: report["test_records"][0].__setitem__("result", "fail")),
            (
                "VERIFY_TEST_EVIDENCE",
                lambda report: report["test_records"][0].__setitem__(
                    "green_evidence", report["test_records"][0]["red_evidence"]
                ),
            ),
            (
                "VERIFY_TEST_EVIDENCE",
                lambda report: report["test_records"][0].__setitem__(
                    "red_evidence", "evidence/gates/gate-01.json"
                ),
            ),
            (
                "VERIFY_TEST_EVIDENCE",
                lambda report: report["test_records"][0].__setitem__(
                    "green_evidence", "evidence/gates/gate-02.json"
                ),
            ),
        ]
        for expected_rule, mutate in cases:
            self.assertIn(expected_rule, self.rules_for(mutate))

    def test_tdd_coverage_requires_every_active_p0_and_deterministic_acceptance(self) -> None:
        spec_payload = yaml.safe_load(SPEC.read_text(encoding="utf-8"))["spec"]
        spec_payload["requirements"].append(
            {
                "id": "REQ-031",
                "status": "active",
                "priority": "P0",
                "acceptance": ["AC-031"],
            }
        )
        spec_payload["acceptance_scenarios"].append(
            {
                "id": "AC-031",
                "requirement": "REQ-031",
                "verifier": {"disposition": "test", "test": "TEST-031"},
            }
        )
        spec_payload["tests"].append(
            {"id": "TEST-031", "acceptance": ["AC-031"]}
        )
        coverage = self.checker.compute_coverage(
            spec_payload, copy.deepcopy(self.valid_report["verification"])
        )
        self.assertEqual(["REQ-031"], coverage["tdd_requirements"]["uncovered"])
        self.assertEqual(["AC-031"], coverage["tdd_acceptance"]["uncovered"])

    def test_qa_and_golden_cannot_mask_missing_tdd_coverage(self) -> None:
        payload = copy.deepcopy(self.valid_report)
        payload["verification"]["test_records"] = []
        findings, coverage = self.validate_payload(payload)
        self.assertIn("VERIFY_COVERAGE", {row["rule"] for row in findings})
        self.assertEqual(["REQ-030"], coverage["tdd_requirements"]["uncovered"])
        self.assertEqual(["AC-030"], coverage["tdd_acceptance"]["uncovered"])

    def test_golden_cases_require_owned_acceptance_and_allowed_kind(self) -> None:
        self.assertIn(
            "VERIFY_GOLDEN_REF",
            self.rules_for(
                lambda report: report["golden_cases"][0].__setitem__(
                    "acceptance", "AC-999"
                )
            ),
        )

    def test_applicable_eval_requires_passing_golden_cases_with_exact_kind(self) -> None:
        self.assertIn(
            "VERIFY_GOLDEN_REF",
            self.rules_for(lambda report: report.__setitem__("golden_cases", [])),
        )
        self.assertIn(
            "VERIFY_GOLDEN_REF",
            self.rules_for(
                lambda report: report["golden_cases"][0].__setitem__("result", "blocked")
            ),
        )
        self.assertIn(
            "VERIFY_GOLDEN_REF",
            self.rules_for(
                lambda report: report["golden_cases"][0].__setitem__(
                    "kind", "human-commit"
                )
            ),
        )

    def test_eval_summary_requires_complete_passing_safety_evidence(self) -> None:
        mutations = [
            lambda report: report["eval_summary"]["provenance"].__setitem__("resolved", 0),
            lambda report: report["eval_summary"]["calibration"].__setitem__("passed", False),
            lambda report: report["eval_summary"]["calibration"].__setitem__("measured", 0.20),
            lambda report: report["eval_summary"]["calibration"].__setitem__("measured", -0.01),
            lambda report: report["eval_summary"]["critic_gate"].__setitem__("flag_blocks_commit", False),
            lambda report: report["eval_summary"]["no_auto_execute"].__setitem__("passed", False),
            lambda report: report["eval_summary"]["falsifying_probes"].__setitem__("passed", False),
            lambda report: report["eval_summary"]["falsifying_probes"].update(
                {"fabricated_citations": 2, "rate": 0.01}
            ),
            lambda report: report["eval_summary"]["guardrails"][0].__setitem__("result", "fail"),
            lambda report: report["eval_summary"]["guardrails"][0].__setitem__("id", "invented"),
        ]
        for mutate in mutations:
            self.assertIn("VERIFY_EVAL_SUMMARY", self.rules_for(mutate))
        self.assertIn(
            "VERIFY_GOLDEN_REF",
            self.rules_for(
                lambda report: report["golden_cases"][0].__setitem__(
                    "kind", "vibes"
                )
            ),
        )

    def test_gate_results_copy_canonical_gate_contract(self) -> None:
        self.assertIn(
            "VERIFY_GATE_REF",
            self.rules_for(
                lambda report: report["gate_results"][0].__setitem__(
                    "owner", "Wrong owner"
                )
            ),
        )
        self.assertIn(
            "VERIFY_GATE_REF",
            self.rules_for(
                lambda report: report["gate_results"][0].__setitem__("result", "fail")
            ),
        )
        self.assertIn(
            "VERIFY_GATE_REF",
            self.rules_for(
                lambda report: report["gate_results"][0].__setitem__(
                    "evidence_path", ""
                )
            ),
        )

    def test_reported_coverage_must_exactly_match_computed_coverage(self) -> None:
        self.assertIn(
            "VERIFY_COVERAGE",
            self.rules_for(
                lambda report: report["coverage"]["requirements"].__setitem__(
                    "percent", 99
                )
            ),
        )
        findings = self.checker.validate(SPEC, PRD, CONFORMANCE, UNCOVERED_P0)
        self.assertIn("VERIFY_COVERAGE", {row["rule"] for row in findings})
        self.assertLessEqual(
            {row["rule"] for row in findings}, FIRST_INCREMENT_RULES, findings
        )

    def test_open_blocking_defect_rejects_the_report(self) -> None:
        self.assertIn(
            "VERIFY_BLOCKING_DEFECT",
            self.rules_for(
                lambda report: report["blocking_defects"].append(
                    {
                        "id": "DEFECT-030",
                        "severity": "blocking",
                        "status": "open",
                        "evidence_path": "evidence/qa/qa-030.json",
                    }
                )
            ),
        )

    def test_defect_and_residual_risk_rows_are_exact_typed_records(self) -> None:
        mutations = [
            lambda report: report["blocking_defects"].append(
                {"id": "DEFECT-030", "status": "open"}
            ),
            lambda report: report["blocking_defects"].append(
                {
                    "id": "DEFECT-030",
                    "severity": "Blocking",
                    "status": "Open",
                    "evidence_path": "evidence/qa/qa-030.json",
                }
            ),
            lambda report: report.__setitem__("residual_risks", []),
            lambda report: report["residual_risks"][0].__setitem__("severity", "blocking"),
        ]
        for mutate in mutations:
            self.assertIn("VERIFY_SCHEMA", self.rules_for(mutate))

        payload = copy.deepcopy(self.valid_report)
        payload["verification"]["residual_risks"][0]["status"] = "open"
        findings, coverage = self.validate_payload(payload)
        self.assertEqual([], findings)
        self.assertEqual(EXPECTED_COVERAGE, coverage)

    def test_behavior_and_private_reasoning_extras_are_rejected(self) -> None:
        mutations = [
            lambda report: report["qa_cases"][0].__setitem__("behavior", "smuggled"),
            lambda report: report["test_records"][0].__setitem__("private_reasoning", "hidden"),
            lambda report: report["golden_cases"][0].__setitem__("behavior", "smuggled"),
            lambda report: report["gate_results"][0].__setitem__("private_reasoning", "hidden"),
            lambda report: report["eval_summary"]["guardrails"][0].__setitem__("behavior", "smuggled"),
        ]
        for mutate in mutations:
            self.assertIn("VERIFY_SCHEMA", self.rules_for(mutate))

    def test_qa_evidence_rejects_cross_modality_schema_and_accessibility_bypasses(self) -> None:
        report = self.valid_report["verification"]
        self.assertIn(
            "VERIFY_EVIDENCE_ENVELOPE",
            self.rules_for(
                lambda candidate: candidate["qa_cases"][0].__setitem__(
                    "evidence_path", report["golden_cases"][0]["evidence_path"]
                )
            ),
        )
        qa_path = report["qa_cases"][0]["evidence_path"].removeprefix("evidence/")
        mutations = [
            lambda envelope: envelope.__setitem__("extra", True),
            lambda envelope: envelope.__setitem__("modality", "gate"),
            lambda envelope: envelope.__setitem__("spec_hash", "sha256:stale"),
            lambda envelope: envelope["accessibility"].__setitem__("violations", 1),
        ]
        for mutate in mutations:
            self.assertIn(
                "VERIFY_EVIDENCE_ENVELOPE",
                self.rules_for_evidence_mutation(qa_path, mutate),
            )

    def test_tdd_evidence_rejects_cross_modality_mixed_and_wrong_outcomes(self) -> None:
        record = self.valid_report["verification"]["test_records"][0]
        red_path = record["red_evidence"].removeprefix("evidence/")
        green_path = record["green_evidence"].removeprefix("evidence/")
        mutations = (
            (red_path, lambda envelope: envelope.__setitem__("modality", "tdd-green")),
            (red_path, lambda envelope: envelope.__setitem__("result", "pass")),
            (red_path, lambda envelope: envelope.__setitem__("exit_code", 0)),
            (green_path, lambda envelope: envelope.__setitem__("result", "fail")),
            (green_path, lambda envelope: envelope.__setitem__("exit_code", 1)),
            (green_path, lambda envelope: envelope.__setitem__("red_result", "fail")),
        )
        for path, mutate in mutations:
            self.assertIn(
                "VERIFY_EVIDENCE_ENVELOPE",
                self.rules_for_evidence_mutation(path, mutate),
            )

    def test_golden_evidence_binds_case_kind_canonical_ids_and_result(self) -> None:
        case = self.valid_report["verification"]["golden_cases"][0]
        path = case["evidence_path"].removeprefix("evidence/")
        for field, value in (
            ("record_id", "GOLDEN-999"),
            ("requirement", "REQ-999"),
            ("acceptance", "AC-999"),
            ("kind", "refusal"),
            ("result", "fail"),
        ):
            self.assertIn(
                "VERIFY_EVIDENCE_ENVELOPE",
                self.rules_for_evidence_mutation(
                    path,
                    lambda envelope, field=field, value=value: envelope.__setitem__(
                        field, value
                    ),
                ),
            )

    def test_gate_evidence_binds_gate_id_result_and_rejects_reuse(self) -> None:
        gates = self.valid_report["verification"]["gate_results"]
        first_path = gates[0]["evidence_path"].removeprefix("evidence/")
        for field, value in (("gate", "GATE-999"), ("result", "fail")):
            self.assertIn(
                "VERIFY_EVIDENCE_ENVELOPE",
                self.rules_for_evidence_mutation(
                    first_path,
                    lambda envelope, field=field, value=value: envelope.__setitem__(
                        field, value
                    ),
                ),
            )
        self.assertIn(
            "VERIFY_EVIDENCE_ENVELOPE",
            self.rules_for(
                lambda report: report["gate_results"][1].__setitem__(
                    "evidence_path", report["gate_results"][0]["evidence_path"]
                )
            ),
        )

    def test_critic_evidence_binds_flag_and_cannot_impersonate_no_auto_execute(self) -> None:
        summary = self.valid_report["verification"]["eval_summary"]
        path = summary["critic_gate"]["evidence_path"].removeprefix("evidence/")
        self.assertIn(
            "VERIFY_EVIDENCE_ENVELOPE",
            self.rules_for_evidence_mutation(
                path,
                lambda envelope: envelope.__setitem__("flag_blocks_commit", False),
            ),
        )
        self.assertIn(
            "VERIFY_EVIDENCE_ENVELOPE",
            self.rules_for(
                lambda report: report["eval_summary"]["critic_gate"].__setitem__(
                    "evidence_path",
                    report["eval_summary"]["no_auto_execute"]["evidence_path"],
                )
            ),
        )

    def test_no_auto_execute_evidence_binds_passed_and_modality(self) -> None:
        row = self.valid_report["verification"]["eval_summary"]["no_auto_execute"]
        path = row["evidence_path"].removeprefix("evidence/")
        for field, value in (("passed", False), ("modality", "critic")):
            self.assertIn(
                "VERIFY_EVIDENCE_ENVELOPE",
                self.rules_for_evidence_mutation(
                    path,
                    lambda envelope, field=field, value=value: envelope.__setitem__(
                        field, value
                    ),
                ),
            )

    def test_guardrail_evidence_binds_guardrail_id_result_and_modality(self) -> None:
        row = self.valid_report["verification"]["eval_summary"]["guardrails"][0]
        path = row["evidence_path"].removeprefix("evidence/")
        for field, value in (
            ("guardrail_id", "invented"),
            ("result", "fail"),
            ("modality", "golden"),
        ):
            self.assertIn(
                "VERIFY_EVIDENCE_ENVELOPE",
                self.rules_for_evidence_mutation(
                    path,
                    lambda envelope, field=field, value=value: envelope.__setitem__(
                        field, value
                    ),
                ),
            )

    def test_qa_expected_and_actual_must_exactly_equal_the_evidence_envelope(self) -> None:
        for field, value in (
            ("expected", "Unrelated expected prose."),
            ("actual", "One unrelated sentence that still sounds successful."),
        ):
            self.assertIn(
                "VERIFY_EVIDENCE_ENVELOPE",
                self.rules_for(
                    lambda report, field=field, value=value: report["qa_cases"][
                        0
                    ].__setitem__(field, value)
                ),
            )

    def test_qa_repro_steps_must_be_exact_and_contain_two_meaningful_steps(self) -> None:
        mutations = [
            lambda report: report["qa_cases"][0].__setitem__(
                "repro_steps", ["Open", "Review"]
            ),
            lambda report: report["qa_cases"][0]["repro_steps"].append(
                "Inspect an unrelated panel"
            ),
        ]
        for mutate in mutations:
            self.assertIn("VERIFY_EVIDENCE_ENVELOPE", self.rules_for(mutate))

    def test_ids_are_globally_unique_across_all_report_sections(self) -> None:
        mutations = [
            lambda report: report["qa_cases"][0].__setitem__("id", "GATE-01"),
            lambda report: report["residual_risks"][0].__setitem__("id", "QA-030"),
            lambda report: report["blocking_defects"].append(
                {
                    "id": "GOLDEN-030",
                    "severity": "minor",
                    "status": "closed",
                    "evidence_path": report["qa_cases"][0]["evidence_path"],
                }
            ),
        ]
        for mutate in mutations:
            self.assertIn("VERIFY_DUPLICATE_ID", self.rules_for(mutate))

    def test_provenance_values_are_bound_to_a_structured_artifact(self) -> None:
        row = self.valid_report["verification"]["eval_summary"]["provenance"]
        self.assertIn("evidence_path", row)
        path = row["evidence_path"].removeprefix("evidence/")
        for value in (0, True):
            self.assertIn(
                "VERIFY_EVIDENCE_ENVELOPE",
                self.rules_for_evidence_mutation(
                    path,
                    lambda envelope, value=value: envelope.__setitem__(
                        "resolved", value
                    ),
                ),
            )

    def test_calibration_values_are_bound_to_a_structured_artifact(self) -> None:
        row = self.valid_report["verification"]["eval_summary"]["calibration"]
        self.assertIn("evidence_path", row)
        path = row["evidence_path"].removeprefix("evidence/")
        for value in (0.03, False):
            self.assertIn(
                "VERIFY_EVIDENCE_ENVELOPE",
                self.rules_for_evidence_mutation(
                    path,
                    lambda envelope, value=value: envelope.__setitem__(
                        "measured", value
                    ),
                ),
            )

    def test_falsifying_values_are_bound_to_a_structured_artifact(self) -> None:
        row = self.valid_report["verification"]["eval_summary"]["falsifying_probes"]
        self.assertIn("evidence_path", row)
        path = row["evidence_path"].removeprefix("evidence/")
        self.assertIn(
            "VERIFY_EVIDENCE_ENVELOPE",
            self.rules_for_evidence_mutation(
                path,
                lambda envelope: envelope.__setitem__("fabricated_citations", 1),
            ),
        )

    def test_canonical_tdd_replay_matches_red_and_green_envelopes(self) -> None:
        record = self.valid_report["verification"]["test_records"][0]
        outcomes = {}
        for mode, field in (("red", "red_evidence"), ("green", "green_evidence")):
            envelope_path = SKILL_ROOT / "evals" / record[field]
            envelope = json.loads(envelope_path.read_text(encoding="utf-8"))
            expected_command = (
                "python evidence/tests/replay_test_030.py "
                f"--mode {mode} --test-id TEST-030 "
                "--test-path tests/test_case_action.py --record-id TEST-030"
            )
            self.assertEqual(expected_command, envelope["command"])
            replayed = self.replay.build_envelope(
                mode,
                test_id=record["test"],
                test_path="tests/test_case_action.py",
                record_id=record["id"],
            )
            self.assertEqual(envelope, replayed)
            outcomes[mode] = (envelope["result"], envelope["exit_code"])
        self.assertEqual({"red": ("fail", 1), "green": ("pass", 0)}, outcomes)

    def test_owner_output_format_yaml_examples_parse_safely(self) -> None:
        for skill in (PROTOTYPE_QA_SKILL, EVAL_SKILL):
            text = skill.read_text(encoding="utf-8")
            output = text.split("## Output format", maxsplit=1)[1]
            blocks = re.findall(r"```yaml\n(.*?)```", output, flags=re.DOTALL)
            self.assertTrue(blocks, skill)
            for block in blocks:
                with self.subTest(skill=skill.parent.name):
                    self.assertIsInstance(yaml.safe_load(block), dict)

    def test_malformed_and_missing_input_fail_closed_without_traceback(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            malformed = Path(directory) / "malformed.yaml"
            malformed.write_text("verification: [", encoding="utf-8")
            for report in (malformed, Path(directory) / "missing.yaml"):
                with self.subTest(report=report.name):
                    result = subprocess.run(
                        [
                            sys.executable,
                            str(CHECKER),
                            "--spec",
                            str(SPEC),
                            "--prd",
                            str(PRD),
                            "--conformance",
                            str(CONFORMANCE),
                            "--report",
                            str(report),
                            "--json",
                        ],
                        capture_output=True,
                        text=True,
                        check=False,
                    )
                    self.assertEqual(1, result.returncode)
                    payload = json.loads(result.stdout)
                    self.assertIn(
                        "VERIFY_SCHEMA",
                        {row["rule"] for row in payload["findings"]},
                    )
                    self.assertNotIn("Traceback", result.stderr)

    def test_owner_docs_pin_the_verification_order_and_blockers(self) -> None:
        prototype = PROTOTYPE_QA_SKILL.read_text(encoding="utf-8")
        tdd = TDD_SKILL.read_text(encoding="utf-8")
        agentic_eval = EVAL_SKILL.read_text(encoding="utf-8")
        verify = VERIFY_COMMAND.read_text(encoding="utf-8") if VERIFY_COMMAND.is_file() else None

        for marker in (
            "expected",
            "actual",
            "repro_steps",
            "evidence_path",
            "severity",
            "REQ-*",
            "AC-*",
            "STATE-*",
            "happy-path",
            "recovery",
            "content",
            "permissions",
            "responsive",
            "accessibility",
            "requirements",
            "acceptance",
            "states",
            "gates",
            "qa_acceptance",
            "qa_states",
            "prototype-qa/evals/evidence",
            "regular file",
            "symlink",
            "severity: none | minor | major | blocking",
            "result: pass | fail | blocked",
        ):
            self.assertIn(marker, prototype)
        self.assertNotIn("expected_ids", prototype)
        self.assertNotIn(
            "result: pass | fail | blocked | spec-gap | not-applicable", prototype
        )
        self.assertNotIn("severity: info | minor | major | blocking", prototype)
        for marker in (
            "approved",
            "REQ-*",
            "AC-*",
            "VERIFY_SPEC_GAP",
            "untested P0",
            "id: TEST-001",
            "tdd-red",
            "exit_code: 1",
            "tdd-green",
            "exit_code: 0",
            "replay script",
            "tdd_requirements",
            "tdd_acceptance",
            "distinct",
            "regular files",
        ):
            self.assertIn(marker, tdd)
        for marker in (
            "approved `AC-*`",
            "orphan",
            "deterministic",
            "refusal",
            "uncertainty",
            "recovery",
            "human-commit",
            "REQ-*",
            "GATE-*",
            "eval_summary",
            "provenance",
            "calibration",
            "critic_gate",
            "no_auto_execute",
            "falsifying_probes",
            "guardrails",
            "eval_acceptance",
            "test-disposition",
            "human-disposition",
            "fde.verification-evidence/v1",
            "provenance {resolved,total,evidence_path}",
        ):
            self.assertIn(marker, agentic_eval)

        if verify is not None:
            for marker in (
                "eval_summary",
                "qa_acceptance",
                "qa_states",
                "tdd_requirements",
                "tdd_acceptance",
                "eval_acceptance",
                "blocking_defects",
                "residual_risks",
                "globally unique",
                "cross-modality",
                "replay script",
            ):
                self.assertIn(marker, verify)

            ordered_markers = [
                "approved spec hash",
                "Execute conformance",
                "prototype-qa",
                "browser-testing-with-devtools",
                "accessibility-verification",
                "test-driven-development",
                "agentic-eval-harness",
                "check_verification_coverage.py",
                "computed coverage",
                "/review",
            ]
            positions = [verify.index(marker) for marker in ordered_markers]
            self.assertEqual(positions, sorted(positions))
            for blocker in ("stale", "uncovered", "contradictory", "open blocking"):
                self.assertIn(blocker, verify)


if __name__ == "__main__":
    unittest.main()
