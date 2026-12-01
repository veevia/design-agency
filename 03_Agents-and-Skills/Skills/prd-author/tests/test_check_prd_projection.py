from __future__ import annotations

import json
import copy
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

import yaml


ROOT = Path(__file__).resolve().parents[1]
CHECKER = ROOT / "scripts" / "check_prd_projection.py"
FIXTURES = ROOT / "evals" / "files"
SPEC = ROOT.parent / "spec-driven-development" / "evals" / "files" / "approved-change-request" / "v1.yaml"
COMMAND = ROOT.parents[1] / "commands" / "identify.md"
SKILL = ROOT / "SKILL.md"


class PrdProjectionCheckerTests(unittest.TestCase):
    def run_checker(
        self, prd: Path, spec: Path = SPEC, previous_spec: Path | None = None
    ) -> subprocess.CompletedProcess[str]:
        command = [sys.executable, str(CHECKER), "--spec", str(spec), "--prd", str(prd), "--json"]
        if previous_spec is not None:
            command.extend(["--previous-spec", str(previous_spec)])
        return subprocess.run(
            command,
            capture_output=True,
            text=True,
        )

    def assert_rules(self, result: subprocess.CompletedProcess[str], expected: set[str]) -> None:
        self.assertEqual(result.stderr, "")
        findings = json.loads(result.stdout)
        self.assertEqual({row["rule"] for row in findings}, expected, findings)
        self.assertEqual(result.returncode, 0 if not expected else 1)

    def run_mutation(self, mutate) -> subprocess.CompletedProcess[str]:
        payload = yaml.safe_load((FIXTURES / "valid-projection.yaml").read_text())
        mutate(payload)
        with tempfile.TemporaryDirectory() as temporary_directory:
            path = Path(temporary_directory) / "prd.yaml"
            path.write_text(yaml.safe_dump(payload, sort_keys=False), encoding="utf-8")
            return self.run_checker(path)

    def test_valid_prd_is_a_projection_of_the_approved_spec(self) -> None:
        self.assert_rules(self.run_checker(FIXTURES / "valid-projection.yaml"), set())

    def test_orphan_requirement_is_rejected(self) -> None:
        self.assert_rules(
            self.run_checker(FIXTURES / "planted-defects" / "orphan-requirement.yaml"),
            {"PRD_REQUIREMENT_REF", "PRD_STORY_REF", "PRD_ROLLOUT_REF"},
        )

    def test_behavior_redefinition_is_rejected(self) -> None:
        self.assert_rules(
            self.run_checker(FIXTURES / "planted-defects" / "behavior-redefinition.yaml"),
            {"PRD_BEHAVIOR_REDEFINITION"},
        )

    def test_spec_identity_and_hash_must_match(self) -> None:
        cases = (
            ("id", "SPEC-other"),
            ("version", 99),
            ("content_hash", "sha256:stale"),
        )
        for field, value in cases:
            with self.subTest(field=field):
                self.assert_rules(
                    self.run_mutation(lambda payload, f=field, v=value: payload["prd"]["spec_ref"].__setitem__(f, v)),
                    {"PRD_SPEC_REF"},
                )

    def test_new_behavior_requires_an_explicit_change_proposal(self) -> None:
        def add_valid_proposal(payload: dict) -> None:
            payload["prd"]["change_proposals"] = [
                {
                    "id": "CHANGE-001",
                    "proposed_behavior": "Add a confidence explanation.",
                    "affected_ids": ["REQ-030", "AC-030"],
                    "owner": "Product Lead",
                    "status": "proposed",
                }
            ]

        self.assert_rules(self.run_mutation(add_valid_proposal), set())

    def test_required_prd_sections_fail_closed(self) -> None:
        sections = (
            "metadata", "spec_ref", "background", "problem", "users", "goals",
            "non_goals", "requirement_refs", "stories", "metrics", "nfr", "rollout",
            "change_proposals", "risks",
        )
        for section in sections:
            with self.subTest(section=section):
                result = self.run_mutation(lambda payload, key=section: payload["prd"].pop(key))
                findings = json.loads(result.stdout)
                self.assertIn("PRD_SCHEMA", {row["rule"] for row in findings})
                self.assertEqual(result.stderr, "")

        result = self.run_mutation(lambda payload: payload["prd"].__setitem__("metadata", []))
        self.assert_rules(result, {"PRD_SCHEMA"})

    def test_projection_rows_require_exact_unique_shapes(self) -> None:
        cases = (
            lambda payload: payload["prd"]["stories"].append(copy.deepcopy(payload["prd"]["stories"][0])),
            lambda payload: payload["prd"]["rollout"]["items"].append(copy.deepcopy(payload["prd"]["rollout"]["items"][0])),
            lambda payload: payload["prd"]["requirement_refs"][0]["acceptance"].append("AC-030"),
            lambda payload: payload["prd"]["stories"][0].__setitem__("story", "Invented behavior"),
            lambda payload: payload["prd"]["rollout"]["items"][0].__setitem__("behavior", "Invented behavior"),
        )
        for index, mutate in enumerate(cases):
            with self.subTest(case=index):
                findings = json.loads(self.run_mutation(mutate).stdout)
                self.assertTrue(
                    {"PRD_DUPLICATE_ID", "PRD_DUPLICATE_REF", "PRD_BEHAVIOR_REDEFINITION"}
                    & {row["rule"] for row in findings},
                    findings,
                )

    def test_acceptance_must_belong_to_its_requirement(self) -> None:
        def add_second_requirement(spec_payload: dict) -> None:
            spec = spec_payload["spec"]
            second = copy.deepcopy(spec["requirements"][0])
            second.update({"id": "REQ-031", "priority": "P1", "acceptance": ["AC-031"]})
            spec["requirements"].append(second)
            acceptance = copy.deepcopy(spec["acceptance_scenarios"][0])
            acceptance.update(
                {
                    "id": "AC-031",
                    "requirement": "REQ-031",
                    "state_refs": [],
                    "interaction_refs": [],
                    "verifier": {
                        "disposition": "blocked",
                        "reason": "A dedicated verifier is pending.",
                        "owner": "Product Lead",
                    },
                }
            )
            spec["acceptance_scenarios"].append(acceptance)
            spec["metadata"]["status"] = "draft"
            spec["metadata"]["approved_by"] = None
            spec["metadata"]["approved_at"] = None
            spec["metadata"]["content_hash"] = None

        spec_payload = yaml.safe_load(SPEC.read_text())
        add_second_requirement(spec_payload)
        with tempfile.TemporaryDirectory() as temporary_directory:
            temporary = Path(temporary_directory)
            spec_path = temporary / "spec.yaml"
            spec_path.write_text(yaml.safe_dump(spec_payload, sort_keys=False), encoding="utf-8")
            prd_payload = yaml.safe_load((FIXTURES / "valid-projection.yaml").read_text())
            prd_payload["prd"]["spec_ref"] = {
                "id": "SPEC-approved-change-request", "version": 1, "content_hash": None
            }
            prd_payload["prd"]["stories"][0]["acceptance"] = ["AC-031"]
            prd_path = temporary / "prd.yaml"
            prd_path.write_text(yaml.safe_dump(prd_payload, sort_keys=False), encoding="utf-8")
            findings = json.loads(self.run_checker(prd_path, spec_path).stdout)
            self.assertIn("PRD_STORY_REF", {row["rule"] for row in findings})

    def test_versioned_spec_requires_canonical_previous_validation(self) -> None:
        version_dir = SPEC.parent
        v2 = version_dir / "v2.yaml"
        self.assert_rules(
            self.run_checker(FIXTURES / "valid-projection.yaml", v2),
            {"PRD_SPEC_HISTORY", "PRD_SPEC_REF"},
        )

    def test_superseded_spec_cannot_source_a_prd(self) -> None:
        def supersede(payload: dict) -> None:
            payload["spec"]["metadata"]["status"] = "superseded"

        spec_payload = yaml.safe_load(SPEC.read_text())
        supersede(spec_payload)
        with tempfile.TemporaryDirectory() as temporary_directory:
            spec_path = Path(temporary_directory) / "spec.yaml"
            spec_path.write_text(yaml.safe_dump(spec_payload, sort_keys=False), encoding="utf-8")
            findings = json.loads(self.run_checker(FIXTURES / "valid-projection.yaml", spec_path).stdout)
            self.assertIn("PRD_SPEC_STATUS", {row["rule"] for row in findings})

    def test_identify_sequence_has_one_behavior_authority(self) -> None:
        skill = SKILL.read_text()
        if COMMAND.is_file():
            command = COMMAND.read_text()
            ordered = [
                command.index("problem-statement-builder"),
                command.index("design-pov-author"),
                command.index("spec-driven-development"),
                command.index("prd-author"),
                command.index("approved content hash"),
            ]
            self.assertEqual(ordered, sorted(ordered))
        self.assertIn("PRD is a release projection", skill)
        self.assertIn("Any new behavior is a change proposal", skill)
        for forbidden_handoff in (
            "handoff_to: agent-skills-creator",
            "Hand off to `agent-skills-creator`",
            "Handed to `agent-skills-creator`",
            "agent-skills-creator — builds from the PRD",
        ):
            self.assertNotIn(forbidden_handoff, skill)


if __name__ == "__main__":
    unittest.main()