import json
import re
import runpy
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from helpers import ENGINE, write

SCRIPT = ENGINE / "workbench/qualify-hosts.py"


class HostQualificationTests(unittest.TestCase):
    def test_unrun_wrong_and_cross_host_responses_do_not_reduce_the_denominator(self):
        root = Path(self.enterContext(tempfile.TemporaryDirectory()))
        run = root / "probe"

        def cli(*args, answer=None):
            return subprocess.run([sys.executable, "-B", str(SCRIPT), *args],
                                  input=answer, text=True, capture_output=True)

        spec = runpy.run_path(str(SCRIPT))
        # A clone with no optional submodules still runs the qualification protocol tests.
        source = root / "agency"
        for case in spec["CASES"]:
            layout = case.entry
            if not (source / layout).exists():
                target = write(source / "sources" / layout, "Synthetic fixture only.\n")
                (source / layout).parent.mkdir(parents=True, exist_ok=True)
                (source / layout).symlink_to(target)
        spec["prepare"](run, source)

        case_id = "copilot-cli.skill.design-sprint-toolkit"
        skill = run / "copilot-cli/.github/skills/design-sprint-toolkit/SKILL.md"
        answer = re.search(r"AGENCY-PROBE-[a-f0-9]{32}", skill.read_text()).group()
        empty = cli("score", str(run))
        self.assertEqual(empty.returncode, 1)
        self.assertEqual(json.loads(empty.stdout)["unrun"], 20)
        right = cli("record", str(run), case_id, "--version", "synthetic-test", answer=answer)
        self.assertEqual(right.returncode, 0, right.stderr)
        wrong = cli("record", str(run), "copilot-vscode.skill.design-sprint-toolkit",
                    "--version", "synthetic-test", answer=answer)
        self.assertEqual(wrong.returncode, 1, wrong.stderr)
        result = json.loads(cli("score", str(run)).stdout)
        self.assertEqual((result["total"], result["passed"], result["failed"], result["unrun"]), (20, 1, 1, 18))
        self.assertNotIn(answer, json.dumps(result))
