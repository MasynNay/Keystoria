"""Verify the archives, reproducibility and exclusion policy; extract ZIP for runtime smoke."""
import hashlib
import importlib.util
import json
from pathlib import Path
import subprocess
import sys
import tarfile
import tempfile
import unittest
import zipfile

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("pack", ROOT / "scripts/package-release.py")
pack = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pack)
verify_spec = importlib.util.spec_from_file_location('verify', ROOT / 'scripts/check-release-candidate.py')
verify = importlib.util.module_from_spec(verify_spec)
verify_spec.loader.exec_module(verify)


class PackageTests(unittest.TestCase):
    def test_allowlist(self):
        for p in ("app/.venv/bin/python", "app/web/.env", "app/web/__pycache__/x.pyc",
                  "app/server/secret.pem", "app/web/../../outside", "app/tests/test_engine.py",
                  "site/play/index.html", "app/web/a\\b", "/app/server/app.py"):
            self.assertFalse(pack.allowed(p), p)
        for p in pack.REQUIRED | pack.DOCS:
            self.assertTrue(pack.allowed(p), p)

    def test_exact_tree_reproducibility_and_contents(self):
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp)
            a, z, t = pack.build(ROOT, "HEAD", out / "first")
            b, z2, t2 = pack.build(ROOT, "HEAD", out / "second")
            self.assertEqual(a, b)
            self.assertTrue(pack.DOCS <= {entry["path"] for entry in a["files"]})
            self.assertEqual(z.read_bytes(), z2.read_bytes())
            self.assertEqual(t.read_bytes(), t2.read_bytes())
            expected = {"keystoria/" + f["path"]: f for f in a["files"]}
            names = set(expected) | {"keystoria/MANIFEST.json", "keystoria/START-HERE.txt"}
            with zipfile.ZipFile(z) as zz, tarfile.open(t, "r:gz") as tt:
                self.assertEqual(set(zz.namelist()), names)
                self.assertEqual(set(tt.getnames()), names)
                self.assertEqual(len(zz.namelist()), len(names))
                self.assertEqual(len(tt.getnames()), len(names))
                self.assertEqual(json.loads(zz.read("keystoria/MANIFEST.json")), a)
                for name in names:
                    member = tt.getmember(name)
                    self.assertTrue(member.isfile())
                    data = zz.read(name)
                    self.assertEqual(data, tt.extractfile(member).read(), name)
                    if name in expected:
                        entry = expected[name]
                        self.assertEqual(hashlib.sha256(data).hexdigest(), entry["sha256"], name)
                        self.assertEqual(len(data), entry["size"], name)
                        self.assertEqual(member.mode, int(entry["mode"], 8), name)
                        self.assertEqual((zz.getinfo(name).external_attr >> 16) & 0o777, member.mode, name)
            for path in (z, t):
                self.assertIn(pack.digest(path.read_bytes()) + "  " + path.name,
                              (out / "first/SHA256SUMS.txt").read_text())
            self.assertEqual(a["commit"], subprocess.check_output(["git", "-C", str(ROOT), "rev-parse", "HEAD"]).decode().strip())

    def test_fixture_dirty_tree_exclusion_and_fail_closed(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp)
            repo = folder / "repo"
            repo.mkdir()
            def git(*args):
                return subprocess.check_output(["git", "-C", str(repo), *args])
            git("init", "-q")
            git("config", "user.name", "QA")
            git("config", "user.email", "qa@example.invalid")
            expected = pack.REQUIRED | pack.DOCS | {"app/web/ui/scene.js"}
            for name in expected | {"app/web/.env", "app/server/private.key", "app/tests/test_engine.py"}:
                p = repo / name
                p.parent.mkdir(parents=True, exist_ok=True)
                p.write_text(name)
            for name in ("app/run_linux.sh", "app/run_mac.command"):
                (repo / name).chmod(0o755)
            git("add", ".")
            git("commit", "-qm", "fixture")
            commit = git("rev-parse", "HEAD").decode().strip()
            (repo / "app/web/untracked.js").write_text("not committed")
            (repo / "app/web/index.html").write_text("dirty")
            out = folder / "candidate"
            manifest, z, t = pack.build(repo, "HEAD", out)
            self.assertEqual({f["path"] for f in manifest["files"]}, expected)
            for kind in ("zip", "tar"):
                target = folder / kind
                self.assertEqual(verify.extract_verified(out, kind, target, commit), manifest)
                self.assertEqual((target / "keystoria/app/web/index.html").read_text(), "app/web/index.html")
                self.assertFalse((target / "keystoria/app/web/untracked.js").exists())
                self.assertEqual((target / "keystoria/app/run_linux.sh").stat().st_mode & 0o777, 0o755)
                with self.assertRaisesRegex(ValueError, "destination"):
                    verify.extract_verified(out, kind, target)
            with self.assertRaisesRegex(ValueError, "expected commit"):
                verify.extract_verified(out, "zip", folder / "wrong-commit", "0" * 40)
            self.assertFalse((folder / "wrong-commit").exists())
            z.write_bytes(z.read_bytes() + b"corruption")
            with self.assertRaisesRegex(ValueError, "checksum"):
                verify.extract_verified(out, "zip", folder / "corrupt")
            self.assertFalse((folder / "corrupt").exists())
            (repo / "app/web/index.html").unlink()
            git("add", "-u")
            git("commit", "-qm", "missing runtime")
            with self.assertRaisesRegex(ValueError, "Missing runtime"):
                pack.build(repo, "HEAD", folder / "bad")
            git("reset", "--hard", commit)
            (repo / "app/run_linux.sh").chmod(0o644)
            git("add", "-u")
            git("commit", "-qm", "wrong mode")
            with self.assertRaisesRegex(ValueError, "Nonexecutable"):
                pack.build(repo, "HEAD", folder / "bad")
            git("reset", "--hard", commit)
            (repo / "app/web/link.js").symlink_to("ui/scene.js")
            git("add", "app/web/link.js")
            git("commit", "-qm", "symlink")
            with self.assertRaisesRegex(ValueError, "Unsupported tracked"):
                pack.build(repo, "HEAD", folder / "bad")
            git("reset", "--hard", commit)
            (repo / "app/web/INDEX.html").write_text("collision")
            git("add", "app/web/INDEX.html")
            git("commit", "-qm", "collision")
            with self.assertRaisesRegex(ValueError, "Case-insensitive"):
                pack.build(repo, "HEAD", folder / "bad")

    def test_extractor_path_checks(self):
        for name in ("../outside", "/keystoria/file", "keystoria/../outside",
                     "keystoria/app/a\\b", "keystoria/app/C:drive", "keystoria//app/file",
                     "keystoria/app/./file", "keystoria", "keystoria/app/CON.txt",
                     "keystoria/app/NUL", "keystoria/app/LPT1.txt", "keystoria/app/COM9",
                     "keystoria/app/folder./file", "keystoria/app/trailing ", "keystoria/app/a?b",
                     "keystoria/app/a*b", "keystoria/app/a|b"):
            self.assertFalse(verify.safe_name(name), name)
            self.assertFalse(pack.safe_name(name), name)
        self.assertTrue(verify.safe_name("keystoria/app/web/index.html"))
        self.assertTrue(pack.safe_name("keystoria/app/web/index.html"))

    def test_missing_runtime_fails_closed(self):
        with tempfile.TemporaryDirectory() as tmp:
            repo = Path(tmp)
            subprocess.run(["git", "init", "-q", str(repo)], check=True)
            (repo / "README.md").write_text("not a runtime")
            subprocess.run(["git", "-C", str(repo), "add", "."], check=True)
            subprocess.run(["git", "-C", str(repo), "-c", "user.name=QA", "-c", "user.email=qa@example.invalid", "commit", "-qm", "fixture"], check=True)
            with self.assertRaisesRegex(ValueError, "Missing runtime"):
                pack.build(repo, "HEAD", repo / "out")


if __name__ == "__main__":
    unittest.main()
