import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from helpers import ENGINE

SCRIPT = ENGINE / "hooks/session_guard.py"


class SessionGuardTests(unittest.TestCase):
    def setUp(self):
        self.root = Path(self.enterContext(tempfile.TemporaryDirectory())).resolve()
        self.a, self.b = self.root / "workspace-a", self.root / "workspace-b"
        self.a.mkdir()
        self.b.mkdir()

    def fire(self, event, session, cwd, mode="enforce", **fields):
        args = [sys.executable, "-B", str(SCRIPT), event, "--state-dir", str(self.root / "state")]
        if mode:
            args.extend(["--mode", mode])
        run = subprocess.run(args, input=json.dumps({"sessionId": session, "cwd": str(cwd), **fields}),
                             capture_output=True, text=True)
        self.assertEqual(run.returncode, 0, run.stderr)
        return json.loads(run.stdout), run.stderr

    def test_default_observes_and_enforcement_requests_fresh_host_consent(self):
        self.fire("sessionStart", "a", self.a)
        action = {"toolName": "bash", "toolArgs": {"command": "git push"}}
        observed, log = self.fire("preToolUse", "a", self.a, mode=None, **action)
        self.assertEqual(observed, {})
        self.assertIn("ask", log)
        self.assertEqual(self.fire("preToolUse", "a", self.a, **action)[0]["permissionDecision"], "ask")
        self.assertEqual(self.fire("preToolUse", "unregistered", self.a, **action)[0]["permissionDecision"], "deny")

    def test_foreign_active_folder_is_guarded_until_its_own_session_ends(self):
        self.fire("sessionStart", "a", self.a)
        self.fire("sessionStart", "b", self.b)
        edit = {"toolName": "edit", "toolArgs": json.dumps({"path": str(self.b / "draft.txt")})}
        self.assertEqual(self.fire("preToolUse", "a", self.a, **edit)[0]["permissionDecision"], "deny")
        self.assertEqual(self.fire("preToolUse", "a", self.a, toolName="view", toolArgs={})[0], {})
        self.assertEqual(self.fire("preToolUse", "a", self.a, toolName="bash",
                                   toolArgs={"command": "make"})[0]["permissionDecision"], "deny")
        self.fire("sessionEnd", "b", self.b)
        self.assertEqual(self.fire("preToolUse", "a", self.a, **edit)[0]["permissionDecision"], "ask")
