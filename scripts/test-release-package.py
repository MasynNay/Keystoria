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
