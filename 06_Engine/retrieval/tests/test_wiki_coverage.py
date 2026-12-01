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
        self.assertEqual(before, {p: p.read_bytes() for p in hub.rglob("*") if p.is_file()})
