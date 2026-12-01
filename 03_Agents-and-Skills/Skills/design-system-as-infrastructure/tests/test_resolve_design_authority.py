#!/usr/bin/env python3
"""Unit tests for white-label visual authority resolution."""

from __future__ import annotations

import importlib.util
import json
import tempfile
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[1] / "scripts" / "resolve_design_authority.py"
SPEC = importlib.util.spec_from_file_location("resolve_design_authority", SCRIPT)
assert SPEC and SPEC.loader
MOD = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MOD)


class ResolveDesignAuthorityTests(unittest.TestCase):
    def test_workspace_fallback_when_no_project_design_md_exists(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            fallback = root / "05_Library/design-system/master-present-DESIGN.md"
            fallback.parent.mkdir(parents=True)
            fallback.write_text("# Master Present\n\n## Diagrams\n", encoding="utf-8")
            target = root / "01_Project-Hubs/example-hub/03_build/web/src/App.tsx"
            res = MOD.resolve(target, root)
            self.assertEqual(res["rule"], "workspace-fallback")
            self.assertEqual(res["authority"], "05_Library/design-system/master-present-DESIGN.md")
            self.assertEqual(res["component_package"], "@design-agency/component-library")
            self.assertTrue(res["exists"])

    def test_hub_design_md_overrides_workspace_fallback(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            hub_design = root / "01_Project-Hubs/example-ops/02_design/DESIGN.md"
            hub_design.parent.mkdir(parents=True)
            hub_design.write_text("# Client Design Authority\n", encoding="utf-8")
            target = root / "01_Project-Hubs/example-ops/03_build/slice/index.html"
            res = MOD.resolve(target, root)
            self.assertEqual(res["rule"], "hub-design-authority")
            self.assertEqual(res["authority"], "01_Project-Hubs/example-ops/02_design/DESIGN.md")
            self.assertEqual(res["profile"], "project")

    def test_component_library_system_binds_registry_authority(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            lib = root / "05_Library/component-library"
            (lib / "src/systems/field-ops").mkdir(parents=True)
            auth = root / "01_Project-Hubs/synthetic-field-ops/03_build/DESIGN.md"
            auth.parent.mkdir(parents=True)
            auth.write_text("# Field Ops System\n", encoding="utf-8")
            (lib / "component-registry.json").write_text(
                json.dumps({
                    "systems": [{
                        "id": "field-ops",
                        "designAuthority": "../../01_Project-Hubs/synthetic-field-ops/03_build/DESIGN.md",
                    }]
                }),
                encoding="utf-8",
            )
            res = MOD.resolve(lib / "src/systems/field-ops/Button.tsx", root)
            self.assertEqual(res["rule"], "library-system")
            self.assertEqual(res["component_system"], "field-ops")
            self.assertEqual(res["component_package"], "@design-agency/component-library/field-ops")


if __name__ == "__main__":
    unittest.main()
