"""Verify sparse installation and safe re-entry using a local fixture, without network access."""

import importlib.util
import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from helpers import ENGINE, git, write

spec = importlib.util.spec_from_file_location("workbench", ENGINE / "scripts/install-workbench.py")
assert spec and spec.loader
workbench = importlib.util.module_from_spec(spec)
spec.loader.exec_module(workbench)


class PublicPinTests(unittest.TestCase):
    def public_pin(self) -> tuple[Path, Path, str, str]:
        root = Path(self.enterContext(tempfile.TemporaryDirectory())).resolve()
        source, host = root / "upstream", root / "agency"
        write(source / "skills/demo/SKILL.md", "Synthetic skill.\n")
        write(source / "projects/private.md", "Not an installed capability.\n")
        write(source / "LICENSE", "Synthetic license fixture.\n")
        git(source, "init", "-q")
        git(source, "add", ".")
        git(source, "commit", "-qm", "seed fixture")
        pin = git(source, "rev-parse", "HEAD").strip()
        (host / ".agency").mkdir(parents=True)
        git(host, "init", "-q")
        url = "https://github.com/example/workbench-fixture.git"
        self.enterContext(patch.dict(os.environ, {
            "GIT_ALLOW_PROTOCOL": "file", "GIT_CONFIG_COUNT": "1",
            "GIT_CONFIG_KEY_0": f"url.{source.as_uri()}.insteadOf", "GIT_CONFIG_VALUE_0": url,
        }))
        return host, Path("packs/demo"), url, pin

    def test_only_selected_files_are_installed_and_dirty_mount_is_preserved(self):
        host, mount, url, pin = self.public_pin()
        workbench.install_pin(host, mount, url, pin, ["skills/demo"])
        workbench.install_pin(host, mount, url, pin, ["skills/demo"])
        self.assertEqual(git(host, "ls-files", "-s", "--", str(mount)).split()[:2], ["160000", pin])
        self.assertFalse((host / mount / "projects").exists())
        self.assertTrue((host / mount / "LICENSE").is_file())
        edited = write(host / mount / "skills/demo/SKILL.md", "Changed locally.\n")
        with self.assertRaisesRegex(ValueError, "left untouched"):
            workbench.install_pin(host, mount, url, pin, ["skills/demo"])
        self.assertEqual(edited.read_text(), "Changed locally.\n")

    def test_given_a_fresh_clone_when_installing_then_only_pinned_files_appear(self):
        host, mount, url, pin = self.public_pin()
        git(host, "submodule", "add", "--", url, str(mount))
        git(host, "commit", "-qm", "register fixture")
        clone = host.parent / "fresh"
        git(host.parent, "clone", "--no-recurse-submodules", str(host), str(clone))
        (clone / ".agency").mkdir()

        with self.assertRaisesRegex(ValueError, "left untouched"):
            workbench.install_pin(clone, mount, url, "0" * 40, ["skills/demo"])
        note = write(clone / mount / "note.txt", "Locally owned.\n")
        with self.assertRaisesRegex(ValueError, "left untouched"):
            workbench.install_pin(clone, mount, url, pin, ["skills/demo"])
        self.assertEqual(note.read_text(), "Locally owned.\n")
        note.unlink()

        workbench.install_pin(clone, mount, url, pin, ["skills/demo"])
        self.assertTrue(git(clone, "submodule", "status").startswith(f" {pin} "))
        self.assertTrue((clone / mount / "skills/demo/SKILL.md").is_file())
        self.assertFalse((clone / mount / "projects").exists())
        self.assertEqual(git(clone, "status", "--porcelain"), "")

    def test_symlink_mount_parent_does_not_redirect_installation(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp).resolve()
            host = root / "host"
            host.mkdir()
            (host / "packs").symlink_to(root, target_is_directory=True)
            with self.assertRaisesRegex(ValueError, "inside the worktree"):
                workbench.install_pin(host, Path("packs/demo"), "https://github.com/example/kit.git", "a" * 40, [])
