from __future__ import annotations

import copy
import importlib.util
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

import yaml


ROOT = Path(__file__).resolve().parents[1]
CHECKER = ROOT / "scripts" / "check_execute_conformance.py"
FIXTURES = ROOT / "evals" / "files"
SPEC = ROOT.parent / "spec-driven-development" / "evals" / "files" / "approved-change-request" / "v1.yaml"
PRD = ROOT.parent / "prd-author" / "evals" / "files" / "valid-projection.yaml"
IA_SKILL = ROOT / "SKILL.md"
UI_SKILL = ROOT.parent / "ui-creative-technologist" / "SKILL.md"
UI_EVALS = ROOT.parent / "ui-creative-technologist" / "evals" / "evals.json"
UI_QUERIES = ROOT.parent / "ui-creative-technologist" / "eval_queries.json"
BUILD = ROOT.parents[1] / "commands" / "build.md"
SPEC_CHECKER = ROOT.parent / "spec-driven-development" / "scripts" / "check_spec_contract.py"
MODULE_SPEC = importlib.util.spec_from_file_location("execute_test_spec_checker", SPEC_CHECKER)
assert MODULE_SPEC and MODULE_SPEC.loader
SPEC_MODULE = importlib.util.module_from_spec(MODULE_SPEC)
sys.modules[MODULE_SPEC.name] = SPEC_MODULE
MODULE_SPEC.loader.exec_module(SPEC_MODULE)


class ExecuteConformanceTests(unittest.TestCase):
    def run_checker(
        self,
        fixture: Path,
        spec: Path = SPEC,
        prd: Path = PRD,
    ) -> subprocess.CompletedProcess[str]:
        return subprocess.run(
            [
                sys.executable,
                str(CHECKER),
                "--spec",
                str(spec),
                "--prd",
                str(prd),
                "--manifest",
                str(fixture),
                "--json",
            ],
            capture_output=True,
            text=True,
        )

    def assert_rules(self, result: subprocess.CompletedProcess[str], expected: set[str]) -> None:
        self.assertEqual(result.stderr, "")
        findings = json.loads(result.stdout)
        self.assertEqual({row["rule"] for row in findings}, expected, findings)
        self.assertEqual(result.returncode, 0 if not expected else 1)

    def assert_has_rules(self, result: subprocess.CompletedProcess[str], expected: set[str]) -> None:
        self.assertEqual(result.stderr, "")
        findings = json.loads(result.stdout)
        self.assertTrue(expected.issubset({row["rule"] for row in findings}), findings)
        self.assertEqual(result.returncode, 1)

    def load_payload(self, path: Path) -> dict:
        payload = yaml.safe_load(path.read_text())
        self.assertIsInstance(payload, dict)
        return payload

    def write_payload(self, path: Path, payload: dict) -> None:
        path.write_text(json.dumps(payload, indent=2), encoding="utf-8")

    def run_payloads(
        self,
        manifest_payload: dict,
        spec_payload: dict | None = None,
        prd_payload: dict | None = None,
    ) -> subprocess.CompletedProcess[str]:
        with tempfile.TemporaryDirectory() as temporary_directory:
            temporary = Path(temporary_directory)
            manifest_path = temporary / "manifest.yaml"
            self.write_payload(manifest_path, manifest_payload)
            spec_path = SPEC
            if spec_payload is not None:
                spec_path = temporary / "spec.yaml"
                self.write_payload(spec_path, spec_payload)
            prd_path = PRD
            if prd_payload is not None:
                prd_path = temporary / "prd.yaml"
                self.write_payload(prd_path, prd_payload)
            return self.run_checker(manifest_path, spec_path, prd_path)

    def mutate(self, mutation) -> subprocess.CompletedProcess[str]:
        payload = self.load_payload(FIXTURES / "valid-conformance.yaml")
        mutation(payload["execute_conformance"])
        return self.run_payloads(payload)

    def refresh_refs(self, spec_payload: dict, prd_payload: dict, manifest_payload: dict) -> None:
        content_hash = SPEC_MODULE.canonical_content_hash(spec_payload)
        spec_payload["spec"]["metadata"]["content_hash"] = content_hash
        spec_ref = {
            "id": spec_payload["spec"]["metadata"]["id"],
            "version": spec_payload["spec"]["metadata"]["version"],
            "content_hash": content_hash,
        }
        prd_payload["prd"]["spec_ref"] = copy.deepcopy(spec_ref)
        manifest_payload["execute_conformance"]["spec_ref"] = copy.deepcopy(spec_ref)

    def two_chain_payloads(self) -> tuple[dict, dict, dict]:
        spec_payload = self.load_payload(SPEC)
        prd_payload = self.load_payload(PRD)
        manifest_payload = self.load_payload(FIXTURES / "valid-conformance.yaml")
        spec = spec_payload["spec"]

        journey = copy.deepcopy(spec["journeys"][0])
        journey.update({"id": "JNY-031", "steps": ["Inspect", "Resolve"]})
        spec["journeys"].append(journey)
        spec["serves"]["journeys"].append("JNY-031")

        decision = copy.deepcopy(spec["design_decisions"][0])
        decision.update({"id": "DD-031", "traces": ["EVID-030", "JNY-031"]})
        spec["design_decisions"].append(decision)

        requirement = copy.deepcopy(spec["requirements"][0])
        requirement.update(
            {
                "id": "REQ-031",
                "priority": "P1",
                "traces": ["DD-031"],
                "acceptance": ["AC-031"],
                "metrics": [],
            }
        )
        spec["requirements"].append(requirement)

        interaction = copy.deepcopy(spec["experience"]["interactions"][0])
        interaction.update(
            {
                "id": "UX-031",
                "requirement": "REQ-031",
                "journey": "JNY-031",
                "journey_step": "Resolve",
            }
        )
        spec["experience"]["interactions"].append(interaction)

        state = copy.deepcopy(spec["experience"]["states"][0])
        state.update(
            {
                "id": "STATE-031",
                "requirement": "REQ-031",
                "kind": "initial",
                "terminal": True,
            }
        )
        spec["experience"]["states"].append(state)
        initial = next(
            row for row in spec["experience"]["state_disposition"] if row["kind"] == "initial"
        )
        initial.update({"disposition": "specified", "rationale": "STATE-031"})

        acceptance = copy.deepcopy(spec["acceptance_scenarios"][0])
        acceptance.update(
            {
                "id": "AC-031",
                "requirement": "REQ-031",
                "state_refs": ["STATE-031"],
                "interaction_refs": ["UX-031"],
                "verifier": {
                    "disposition": "blocked",
                    "reason": "A P1 verifier is pending.",
                    "owner": "Product Lead",
                },
            }
        )
        spec["acceptance_scenarios"].append(acceptance)
        for stage_id, output_ids in (
            ("01-understand", ["JNY-031"]),
            ("02-identify", ["DD-031", "REQ-031", "AC-031"]),
            ("03-execute", ["UX-031", "STATE-031"]),
        ):
            stage = next(row for row in spec["stages"] if row["id"] == stage_id)
            stage["outputs"].extend(output_ids)
            stage["gate"]["requires"].extend(output_ids)

        manifest = manifest_payload["execute_conformance"]
        manifest["interaction_model"]["journeys"].append("JNY-031")
        manifest["ia"]["nodes"].append(
            {
                "id": "IA-002",
                "label": "Secondary review",
                "journeys": ["JNY-031"],
                "journey_step": "Resolve",
                "requirements": ["REQ-031"],
                "state_destinations": ["STATE-031"],
            }
        )
        manifest["ia"]["actions"].append(
            {
                "id": "ACTION-002",
                "node": "IA-002",
                "requirement": "REQ-031",
                "acceptance": ["AC-031"],
                "destination": "STATE-031",
            }
        )
        manifest["prototype"]["routes"].append(
            {
                "id": "ROUTE-002",
                "node": "IA-002",
                "requirements": ["REQ-031"],
                "interactions": ["UX-031"],
                "states": ["STATE-031"],
            }
        )
        self.refresh_refs(spec_payload, prd_payload, manifest_payload)
        return spec_payload, prd_payload, manifest_payload

    def recovery_payloads(self) -> tuple[dict, dict, dict]:
        spec_payload = self.load_payload(SPEC)
        prd_payload = self.load_payload(PRD)
        manifest_payload = self.load_payload(FIXTURES / "valid-conformance.yaml")
        spec = spec_payload["spec"]
        state = copy.deepcopy(spec["experience"]["states"][0])
        state.update(
            {
                "id": "STATE-031",
                "kind": "initial",
                "recovery": ["STATE-030"],
                "terminal": False,
            }
        )
        spec["experience"]["states"].append(state)
        initial = next(
            row for row in spec["experience"]["state_disposition"] if row["kind"] == "initial"
        )
        initial.update({"disposition": "specified", "rationale": "STATE-031"})
        spec["acceptance_scenarios"][0]["state_refs"].append("STATE-031")
        execute_stage = next(row for row in spec["stages"] if row["id"] == "03-execute")
        execute_stage["outputs"].append("STATE-031")
        execute_stage["gate"]["requires"].append("STATE-031")

        manifest = manifest_payload["execute_conformance"]
        manifest["ia"]["nodes"][0]["state_destinations"].append("STATE-031")
        manifest["ia"]["recovery_paths"] = [{"from": "STATE-031", "to": "STATE-030"}]
        manifest["prototype"]["routes"][0]["states"].append("STATE-031")
        self.refresh_refs(spec_payload, prd_payload, manifest_payload)
        return spec_payload, prd_payload, manifest_payload

    def test_valid_execute_manifest_passes(self) -> None:
        self.assert_rules(self.run_checker(FIXTURES / "valid-conformance.yaml"), set())

    def test_orphan_fixture_reports_all_missing_coverage(self) -> None:
        self.assert_rules(
            self.run_checker(FIXTURES / "planted-defects" / "orphan-node.yaml"),
            {"EXEC_IA_REF", "EXEC_ORPHAN_NODE", "EXEC_P0_COVERAGE", "EXEC_STATE_COVERAGE"},
        )

    def test_stale_spec_hash_blocks(self) -> None:
        self.assert_rules(
            self.mutate(lambda manifest: manifest["spec_ref"].__setitem__("content_hash", "sha256:stale")),
            {"EXEC_SPEC_REF"},
        )

    def test_manifest_schema_is_exact_and_fails_closed_as_json(self) -> None:
        cases = (
            ("missing-actions", lambda manifest: manifest["ia"].pop("actions")),
            ("missing-recovery-paths", lambda manifest: manifest["ia"].pop("recovery_paths")),
            ("missing-deferred", lambda manifest: manifest["prototype"].pop("deferred")),
            ("missing-activity-summary", lambda manifest: manifest["prototype"].pop("activity_summary")),
            ("missing-orphan-report", lambda manifest: manifest.pop("orphan_report")),
            ("wrong-nodes-type", lambda manifest: manifest["ia"].__setitem__("nodes", "IA-001")),
            ("wrong-actions-type", lambda manifest: manifest["ia"].__setitem__("actions", {})),
            ("wrong-routes-type", lambda manifest: manifest["prototype"].__setitem__("routes", None)),
            ("extra-manifest-behavior", lambda manifest: manifest.__setitem__("behavior", "invented")),
            ("extra-node-behavior", lambda manifest: manifest["ia"]["nodes"][0].__setitem__("behavior", "invented")),
            ("extra-action-behavior", lambda manifest: manifest["ia"]["actions"][0].__setitem__("behavior", "invented")),
            ("extra-route-behavior", lambda manifest: manifest["prototype"]["routes"][0].__setitem__("behavior", "invented")),
            ("extra-interaction-field", lambda manifest: manifest["interaction_model"].__setitem__("shell", "universal")),
            ("extra-ia-field", lambda manifest: manifest["ia"].__setitem__("behavior", "invented")),
            ("extra-prototype-field", lambda manifest: manifest["prototype"].__setitem__("behavior", "invented")),
            ("extra-recovery-field", lambda manifest: manifest["ia"]["recovery_paths"].append({"from": "STATE-030", "to": "STATE-030", "behavior": "invented"})),
            ("extra-deferred-field", lambda manifest: manifest["prototype"]["deferred"].append({"id": "REQ-030", "rationale": "Later.", "owner": "Nobody"})),
            ("private-reasoning", lambda manifest: manifest["prototype"]["activity_summary"].__setitem__("private_reasoning", "hidden")),
            ("activity-behavior", lambda manifest: manifest["prototype"]["activity_summary"].__setitem__("behavior", "invented")),
        )
        for name, mutation in cases:
            with self.subTest(name=name):
                self.assert_rules(self.mutate(mutation), {"EXEC_SCHEMA"})

        payload = self.load_payload(FIXTURES / "valid-conformance.yaml")
        payload["execute_conformance"] = copy.deepcopy(payload["execute_conformance"]["ia"]["nodes"])
        self.assert_rules(self.run_payloads(payload), {"EXEC_SCHEMA"})

    def test_node_action_route_ids_and_reference_lists_are_unique(self) -> None:
        cases = (
            ("node-id", "EXEC_DUPLICATE_ID", lambda manifest: manifest["ia"]["nodes"].append(copy.deepcopy(manifest["ia"]["nodes"][0]))),
            ("action-id", "EXEC_DUPLICATE_ID", lambda manifest: manifest["ia"]["actions"].append(copy.deepcopy(manifest["ia"]["actions"][0]))),
            ("route-id", "EXEC_DUPLICATE_ID", lambda manifest: manifest["prototype"]["routes"].append(copy.deepcopy(manifest["prototype"]["routes"][0]))),
            ("cross-kind-id", "EXEC_DUPLICATE_ID", lambda manifest: manifest["ia"]["actions"][0].__setitem__("id", "IA-001")),
            ("model-journeys", "EXEC_DUPLICATE_REF", lambda manifest: manifest["interaction_model"]["journeys"].append("JNY-030")),
            ("node-journeys", "EXEC_DUPLICATE_REF", lambda manifest: manifest["ia"]["nodes"][0]["journeys"].append("JNY-030")),
            ("node-requirements", "EXEC_DUPLICATE_REF", lambda manifest: manifest["ia"]["nodes"][0]["requirements"].append("REQ-030")),
            ("node-states", "EXEC_DUPLICATE_REF", lambda manifest: manifest["ia"]["nodes"][0]["state_destinations"].append("STATE-030")),
            ("action-acceptance", "EXEC_DUPLICATE_REF", lambda manifest: manifest["ia"]["actions"][0]["acceptance"].append("AC-030")),
            ("route-requirements", "EXEC_DUPLICATE_REF", lambda manifest: manifest["prototype"]["routes"][0]["requirements"].append("REQ-030")),
            ("route-interactions", "EXEC_DUPLICATE_REF", lambda manifest: manifest["prototype"]["routes"][0]["interactions"].append("UX-030")),
            ("route-states", "EXEC_DUPLICATE_REF", lambda manifest: manifest["prototype"]["routes"][0]["states"].append("STATE-030")),
            ("activity-evidence", "EXEC_DUPLICATE_REF", lambda manifest: manifest["prototype"]["activity_summary"]["evidence"].append("EVID-030")),
        )
        for name, rule, mutation in cases:
            with self.subTest(name=name):
                self.assert_has_rules(self.mutate(mutation), {rule})

    def test_canonical_relationship_ownership_rejects_global_membership_swaps(self) -> None:
        cases = (
            ("journey-step", "EXEC_IA_REF", lambda manifest: manifest["ia"]["nodes"][0].__setitem__("journey_step", "Resolve")),
            ("requirement-journey", "EXEC_IA_REF", lambda manifest: manifest["ia"]["nodes"][0].update({"journeys": ["JNY-031"], "journey_step": "Resolve"})),
            ("state-requirement", "EXEC_IA_REF", lambda manifest: manifest["ia"]["nodes"][0].__setitem__("state_destinations", ["STATE-031"])),
            ("action-acceptance", "EXEC_ACTION_REF", lambda manifest: manifest["ia"]["actions"][0].__setitem__("acceptance", ["AC-031"])),
            ("action-state", "EXEC_ACTION_REF", lambda manifest: manifest["ia"]["actions"][0].__setitem__("destination", "STATE-031")),
            ("action-node", "EXEC_ACTION_REF", lambda manifest: manifest["ia"]["actions"][0].__setitem__("node", "IA-002")),
            ("route-node", "EXEC_PROTOTYPE_REF", lambda manifest: manifest["prototype"]["routes"][0].__setitem__("node", "IA-002")),
            ("route-interaction", "EXEC_PROTOTYPE_REF", lambda manifest: manifest["prototype"]["routes"][0].__setitem__("interactions", ["UX-031"])),
            ("route-state", "EXEC_PROTOTYPE_REF", lambda manifest: manifest["prototype"]["routes"][0].__setitem__("states", ["STATE-031"])),
        )
        for name, rule, mutation in cases:
            with self.subTest(name=name):
                spec_payload, prd_payload, manifest_payload = self.two_chain_payloads()
                mutation(manifest_payload["execute_conformance"])
                self.assert_has_rules(
                    self.run_payloads(manifest_payload, spec_payload, prd_payload),
                    {rule},
                )

    def test_ia_must_represent_active_p0_even_when_route_claims_it(self) -> None:
        def remove_ia_implementation(manifest: dict) -> None:
            manifest["ia"]["nodes"] = []
            manifest["ia"]["actions"] = []

        self.assert_has_rules(self.mutate(remove_ia_implementation), {"EXEC_P0_COVERAGE"})

    def test_recovery_paths_exactly_match_canonical_spec_edges(self) -> None:
        spec_payload, prd_payload, manifest_payload = self.recovery_payloads()
        self.assert_rules(
            self.run_payloads(manifest_payload, spec_payload, prd_payload),
            set(),
        )
        cases = (
            ("missing", lambda manifest: manifest["ia"].__setitem__("recovery_paths", [])),
            ("invented", lambda manifest: manifest["ia"]["recovery_paths"].append({"from": "STATE-030", "to": "STATE-031"})),
            ("undeclared", lambda manifest: manifest["ia"]["recovery_paths"].append({"from": "STATE-999", "to": "STATE-030"})),
            ("duplicate", lambda manifest: manifest["ia"]["recovery_paths"].append({"from": "STATE-031", "to": "STATE-030"})),
        )
        for name, mutation in cases:
            with self.subTest(name=name):
                spec_payload, prd_payload, manifest_payload = self.recovery_payloads()
                mutation(manifest_payload["execute_conformance"])
                self.assert_has_rules(
                    self.run_payloads(manifest_payload, spec_payload, prd_payload),
                    {"EXEC_RECOVERY_PATH"},
                )

    def test_deferrals_require_exact_prd_authority_and_valid_ids(self) -> None:
        def set_deferrals(manifest_payload: dict, prd_payload: dict, manifest_rows: list[dict], prd_rows: list[dict] | None = None) -> None:
            manifest_payload["execute_conformance"]["prototype"]["deferred"] = copy.deepcopy(manifest_rows)
            if prd_rows is not None:
                prd_payload["prd"]["deferred"] = copy.deepcopy(prd_rows)

        cases = (
            ("missing-prd-authority", [{"id": "REQ-030", "rationale": "Later."}], None),
            ("unknown", [{"id": "REQ-999", "rationale": "Later."}], [{"id": "REQ-999", "rationale": "Later."}]),
            ("blank-id", [{"id": "", "rationale": "Later."}], [{"id": "", "rationale": "Later."}]),
            ("blank-rationale", [{"id": "REQ-030", "rationale": " "}], [{"id": "REQ-030", "rationale": " "}]),
            ("duplicate", [{"id": "REQ-030", "rationale": "Later."}, {"id": "REQ-030", "rationale": "Later."}], [{"id": "REQ-030", "rationale": "Later."}, {"id": "REQ-030", "rationale": "Later."}]),
            ("rationale-mismatch", [{"id": "REQ-030", "rationale": "Manifest reason."}], [{"id": "REQ-030", "rationale": "PRD reason."}]),
            ("implemented-and-deferred", [{"id": "REQ-030", "rationale": "Later."}], [{"id": "REQ-030", "rationale": "Later."}]),
            ("malformed-prd-row", [{"id": "REQ-030", "rationale": "Later."}], [{"id": "REQ-030", "rationale": "Later.", "owner": "Nobody"}]),
        )
        for name, manifest_rows, prd_rows in cases:
            with self.subTest(name=name):
                manifest_payload = self.load_payload(FIXTURES / "valid-conformance.yaml")
                prd_payload = self.load_payload(PRD)
                set_deferrals(manifest_payload, prd_payload, manifest_rows, prd_rows)
                self.assert_has_rules(
                    self.run_payloads(manifest_payload, prd_payload=prd_payload),
                    {"EXEC_DEFERRAL"},
                )

        spec_payload, prd_payload, manifest_payload = self.two_chain_payloads()
        manifest = manifest_payload["execute_conformance"]
        manifest["ia"]["nodes"] = manifest["ia"]["nodes"][:1]
        manifest["ia"]["actions"] = manifest["ia"]["actions"][:1]
        manifest["prototype"]["routes"] = manifest["prototype"]["routes"][:1]
        rows = [{"id": "REQ-031", "rationale": "P1 is not deferrable by this contract."}]
        set_deferrals(manifest_payload, prd_payload, rows, rows)
        self.assert_has_rules(
            self.run_payloads(manifest_payload, spec_payload, prd_payload),
            {"EXEC_DEFERRAL"},
        )

    def test_valid_prd_deferrals_can_satisfy_p0_and_state_coverage(self) -> None:
        manifest_payload = self.load_payload(FIXTURES / "valid-conformance.yaml")
        prd_payload = self.load_payload(PRD)
        manifest = manifest_payload["execute_conformance"]
        manifest["ia"]["nodes"] = []
        manifest["ia"]["actions"] = []
        manifest["prototype"]["routes"] = []
        deferred = [
            {"id": "REQ-030", "rationale": "PRD release boundary defers the P0 behavior."},
            {"id": "STATE-030", "rationale": "The required state moves with the deferred behavior."},
        ]
        manifest["prototype"]["deferred"] = copy.deepcopy(deferred)
        prd_payload["prd"]["deferred"] = copy.deepcopy(deferred)
        self.assert_rules(
            self.run_payloads(manifest_payload, prd_payload=prd_payload),
            set(),
        )

    def test_orphan_report_must_equal_computed_sets_and_be_empty_for_handoff(self) -> None:
        def remove_routes(manifest: dict) -> None:
            manifest["prototype"]["routes"] = []

        lying = self.mutate(remove_routes)
        self.assert_has_rules(
            lying,
            {"EXEC_ORPHAN_REPORT", "EXEC_ORPHAN_NODE", "EXEC_P0_COVERAGE", "EXEC_STATE_COVERAGE"},
        )

        def report_missing(manifest: dict) -> None:
            remove_routes(manifest)
            manifest["orphan_report"] = {
                "nodes": ["IA-001"],
                "p0_requirements": ["REQ-030"],
                "required_states": ["STATE-030"],
            }

        truthful = self.mutate(report_missing)
        self.assert_has_rules(
            truthful,
            {"EXEC_ORPHAN_NODE", "EXEC_P0_COVERAGE", "EXEC_STATE_COVERAGE"},
        )
        self.assertNotIn(
            "EXEC_ORPHAN_REPORT",
            {row["rule"] for row in json.loads(truthful.stdout)},
        )

        self.assert_has_rules(
            self.mutate(lambda manifest: manifest["orphan_report"].__setitem__("nodes", ["IA-999"])),
            {"EXEC_ORPHAN_REPORT", "EXEC_ORPHAN_NODE"},
        )

    def test_activity_summary_is_user_facing_nonempty_and_evidence_backed(self) -> None:
        cases = (
            ("rationale", lambda summary: summary.__setitem__("rationale", " ")),
            ("evidence-empty", lambda summary: summary.__setitem__("evidence", [])),
            ("evidence-unknown", lambda summary: summary.__setitem__("evidence", ["EVID-999"])),
            ("confidence", lambda summary: summary.__setitem__("confidence", "")),
            ("uncertainty", lambda summary: summary.__setitem__("uncertainty", " ")),
        )
        for name, mutation in cases:
            with self.subTest(name=name):
                self.assert_has_rules(
                    self.mutate(lambda manifest, change=mutation: change(manifest["prototype"]["activity_summary"])),
                    {"EXEC_ACTIVITY_SUMMARY"},
                )

    def test_execute_requires_approved_source_and_current_refs(self) -> None:
        for status in ("draft", "superseded"):
            with self.subTest(status=status):
                spec_payload = self.load_payload(SPEC)
                spec_payload["spec"]["metadata"]["status"] = status
                self.assert_rules(
                    self.run_payloads(
                        self.load_payload(FIXTURES / "valid-conformance.yaml"),
                        spec_payload=spec_payload,
                    ),
                    {"EXEC_SPEC_STATUS"},
                )

        for field, value in (
            ("id", "SPEC-wrong"),
            ("version", 99),
            ("content_hash", "sha256:stale"),
        ):
            with self.subTest(ref=field):
                self.assert_rules(
                    self.mutate(lambda manifest, key=field, replacement=value: manifest["spec_ref"].__setitem__(key, replacement)),
                    {"EXEC_SPEC_REF"},
                )

        prd_payload = self.load_payload(PRD)
        prd_payload["prd"]["stories"][0]["requirement"] = "REQ-999"
        self.assert_rules(
            self.run_payloads(
                self.load_payload(FIXTURES / "valid-conformance.yaml"),
                prd_payload=prd_payload,
            ),
            {"EXEC_PRD_INVALID"},
        )

        spec_payload = self.load_payload(SPEC)
        spec_payload["spec"]["metadata"]["content_hash"] = "sha256:invalid"
        self.assert_rules(
            self.run_payloads(
                self.load_payload(FIXTURES / "valid-conformance.yaml"),
                spec_payload=spec_payload,
            ),
            {"EXEC_SPEC_INVALID"},
        )

    def test_required_state_and_p0_coverage_cannot_be_silent(self) -> None:
        cases = (
            ("p0", lambda manifest: manifest["prototype"].__setitem__("routes", []), "EXEC_P0_COVERAGE"),
            ("state", lambda manifest: manifest["prototype"]["routes"][0].__setitem__("states", []), "EXEC_STATE_COVERAGE"),
        )
        for name, mutation, rule in cases:
            with self.subTest(name=name):
                findings = json.loads(self.mutate(mutation).stdout)
                self.assertIn(rule, {row["rule"] for row in findings})

    def test_interaction_model_is_selected_not_prescribed(self) -> None:
        for kind in ("task-focused-card", "queue", "form", "monitor", "direct-manipulation", "conversational"):
            with self.subTest(kind=kind):
                self.assert_rules(
                    self.mutate(lambda manifest, value=kind: manifest["interaction_model"].__setitem__("kind", value)),
                    set(),
                )
        self.assert_rules(
            self.mutate(
                lambda manifest: manifest["interaction_model"].__setitem__(
                    "kind", "universal-copilot-shell"
                )
            ),
            {"EXEC_INTERACTION_MODEL"},
        )

    def test_owner_documents_share_spec_conformance_contract(self) -> None:
        ia = IA_SKILL.read_text()
        ui = UI_SKILL.read_text()
        for marker in ("REQ-*", "UX-*", "STATE-*", "orphan report"):
            self.assertIn(marker, ia)
        self.assertIn("interaction model", ui)
        self.assertIn("user-facing activity summary", ui)
        self.assertNotIn("chain-of-thought", ui.lower())
        self.assertNotIn("conversational copilot app-shell", ui.lower())
        if BUILD.is_file():
            build = BUILD.read_text()
            workflow = build[build.index("1. Validate"):]
            ordered = [
                workflow.index("approved content hash"),
                workflow.index("information-architecture-designer"),
                workflow.index("ui-creative-technologist"),
                workflow.index("conformance manifest"),
                workflow.index("/verify"),
            ]
            self.assertEqual(ordered, sorted(ordered))

    def test_ui_evals_select_models_from_journeys_without_private_reasoning(self) -> None:
        evals = json.loads(UI_EVALS.read_text())
        queries = json.loads(UI_QUERIES.read_text())
        combined = json.dumps({"evals": evals, "queries": queries}).lower()
        self.assertNotIn("chain-of-thought", combined)
        self.assertNotIn("copilot app-shell", combined)

        expected_outputs = " ".join(
            row["expected_output"] for row in evals["evals"] if not row.get("near_miss")
        )
        for marker in (
            "approved journey",
            "IA-*",
            "REQ-*",
            "UX-*",
            "STATE-*",
            "activity summary",
            "rationale",
            "EVID-*",
            "confidence",
            "uncertainty",
        ):
            self.assertIn(marker, expected_outputs)

        positive_queries = [row["query"] for row in queries if row["should_trigger"]]
        negative_queries = [row for row in queries if not row["should_trigger"]]
        self.assertEqual(sum("conversational" in query.lower() for query in positive_queries), 1)
        self.assertGreaterEqual(len(negative_queries), 8)
        self.assertTrue(
            all(
                isinstance(row.get("rationale"), str) and bool(row["rationale"].strip())
                for row in negative_queries
            )
        )


if __name__ == "__main__":
    unittest.main()