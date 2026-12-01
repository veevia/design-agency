import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[1] / "wiki-coverage-gap.py"


class CoverageTests(unittest.TestCase):
    def test_cited_and_uncited_sources_are_reported_without_reading_or_writing_them(self):
        root = Path(self.enterContext(tempfile.TemporaryDirectory())).resolve()
        hub = root / "01_Project-Hubs/synthetic"
        inbox, wiki = hub / "00_context_intake", hub / "_wiki/sources"
        inbox.mkdir(parents=True)
        wiki.mkdir(parents=True)
        subprocess.run(["git", "init", "-q", str(root)], check=True)
        (root / ".gitignore").write_text("ignored.pdf\n", encoding="utf-8")
        for name in ("source a.pdf", "second.csv", "uncited.md", "ignored.pdf", "secret_TENANT.md"):
            (inbox / name).write_bytes(b"\xff")
        (inbox / "outside.md").symlink_to(root / ".gitignore")
        page = wiki / "evidence.md"
        page.write_text("---\nraw-path: ../../00_context_intake/source a.pdf\n---\n"
                        "[Row](../../00_context_intake/second.csv#row)\n"
                        "`[example](../../00_context_intake/uncited.md)`\n", encoding="utf-8")
        before = {p: p.read_bytes() for p in hub.rglob("*") if p.is_file()}

        run = subprocess.run([sys.executable, "-B", str(SCRIPT), str(hub)], capture_output=True, text=True)
        self.assertEqual(run.returncode, 0, run.stderr)
        report = json.loads(run.stdout)
        self.assertEqual(report["cited"], ["00_context_intake/second.csv", "00_context_intake/source a.pdf"])
        self.assertEqual(report["uncited"], ["00_context_intake/uncited.md"])
        self.assertEqual(report["intake_uncited"], ["00_context_intake/uncited.md"])
        self.assertEqual(report["downstream_uncited"], [])
        self.assertEqual(before, {p: p.read_bytes() for p in hub.rglob("*") if p.is_file()})

    def test_separates_intake_debt_from_downstream_artifacts_and_supports_intake_only(self):
        root = Path(self.enterContext(tempfile.TemporaryDirectory())).resolve()
        hub = root / "01_Project-Hubs/synthetic"
        (hub / "00_context_intake").mkdir(parents=True)
        (hub / "01_understand").mkdir(parents=True)
        (hub / "_wiki/sources").mkdir(parents=True)
        subprocess.run(["git", "init", "-q", str(root)], check=True)
        (hub / "00_context_intake/raw.md").write_text("# Raw\n", encoding="utf-8")
        (hub / "01_understand/1-0-frame.md").write_text("# Frame\n", encoding="utf-8")
        (hub / "_wiki/sources/s1.md").write_text("---\n---\n# S1\n", encoding="utf-8")

        full = json.loads(subprocess.check_output([sys.executable, "-B", str(SCRIPT), str(hub)], text=True))
        self.assertEqual(full["intake_uncited"], ["00_context_intake/raw.md"])
        self.assertEqual(full["downstream_uncited"], ["01_understand/1-0-frame.md"])

        only = json.loads(subprocess.check_output(
            [sys.executable, "-B", str(SCRIPT), "--intake-only", str(hub)], text=True
        ))
        self.assertEqual(only["eligible"], 1)
        self.assertEqual(only["uncited"], ["00_context_intake/raw.md"])
        self.assertEqual(only["downstream_uncited"], [])
