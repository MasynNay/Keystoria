"""Build review-only, reproducible local-edition archives from a committed tree."""
import argparse
import gzip
import hashlib
import io
import json
from pathlib import Path, PurePosixPath
import re
import subprocess
import tarfile
import zipfile

ROOT = Path(__file__).resolve().parents[1]
TOP = {"README.md", "LICENSE", "CHANGELOG.md", "Dockerfile", "requirements.txt",
       "run_linux.sh", "run_mac.command", "run_windows.bat"}
REQUIRED = {"app/" + p for p in TOP} | {"app/server/app.py", "app/web/index.html",
                                      "app/web/ui/missions.js", "app/web/player-backup.html"}
EXCLUDED = {".env", ".git", ".venv", "__pycache__", "node_modules", ".DS_Store"}
DOCS = {"docs/COOP-HOSTING-DECISION.md", "docs/RELEASE-EVIDENCE.md",
        "docs/MANUAL-ACCEPTANCE.md", "docs/RELEASE-CANDIDATE.md"}


def safe_name(name):
    if not isinstance(name, str):
        return False
    p = PurePosixPath(name)
    if p.is_absolute() or len(p.parts) < 2 or p.parts[0] != "keystoria" or name != p.as_posix():
        return False
    reserved = {"CON", "PRN", "AUX", "NUL", "CONIN$", "CONOUT$"} | {
        prefix + str(i) for prefix in ("COM", "LPT") for i in range(1, 10)}
    for part in p.parts:
        if part in (".", "..") or part.endswith((" ", ".")) or re.search(r'[<>:"/\\|?*\x00-\x1f]', part):
            return False
        if part.split(".")[0].upper() in reserved:
            return False
    return True



def allowed(path):
    p = PurePosixPath(path)
    if p.is_absolute() or ".." in p.parts or "\\" in path or any(x in EXCLUDED for x in p.parts):
        return False
    if any(x.startswith(".") or x.endswith((".pyc", ".pyo", ".pem", ".key")) for x in p.parts):
        return False
    return path in DOCS or (len(p.parts) >= 2 and p.parts[0] == "app" and
                           (path[4:] in TOP or p.parts[1] in {"server", "web", "docs"}))


def git(repo, *args):
    return subprocess.check_output(["git", "-C", str(repo), *args])


def digest(data):
    return hashlib.sha256(data).hexdigest()


def build(repo, ref, output):
    commit = git(repo, "rev-parse", "--verify", ref + "^{commit}").decode().strip()
    if not re.fullmatch(r"[0-9a-f]{40}", commit):
        raise ValueError("Invalid commit")
    files = {}
    for item in git(repo, "ls-tree", "-r", "-z", commit, "--", "app", "docs").split(b"\0"):
        if not item:
            continue
        meta, raw = item.split(b"\t", 1)
        path = raw.decode("utf-8")
        if not allowed(path):
            continue
        if not safe_name('keystoria/' + path):
            raise ValueError('Nonportable tracked path: ' + path)
        mode, kind, sha = meta.decode().split()
        if kind != "blob" or mode not in ("100644", "100755"):
            raise ValueError("Unsupported tracked entry: " + path)
        files[path] = (int(mode[-3:], 8), git(repo, "cat-file", "blob", sha))
    if not REQUIRED <= files.keys():
        raise ValueError("Missing runtime files: " + ", ".join(sorted(REQUIRED - files.keys())))
    if len({p.casefold() for p in files}) != len(files):
        raise ValueError("Case-insensitive path collision")
    for launcher in ("app/run_linux.sh", "app/run_mac.command"):
        if files[launcher][0] != 0o755:
            raise ValueError("Nonexecutable launcher: " + launcher)
    manifest = {"format": "keystoria.source-candidate.v1", "commit": commit,
                "files": [{"path": p, "sha256": digest(b), "size": len(b), "mode": oct(m)}
                          for p, (m, b) in sorted(files.items())]}
    files["MANIFEST.json"] = (0o644, (json.dumps(manifest, sort_keys=True, indent=2) + "\n").encode())
    files["START-HERE.txt"] = (0o644, b"Keystoria local source candidate (not a stable 1.0 release).\nPython 3.12 recommended; see app/README.md.\nOpen app/ and use the platform launcher. Local server defaults to loopback.\nReview docs/RELEASE-CANDIDATE.md and docs/MANUAL-ACCEPTANCE.md before distribution.\nDependencies are installed on first launch; this is not a standalone or offline installer.\n")
    output.mkdir(parents=True, exist_ok=True)
    stem = "keystoria-local-candidate-" + commit[:12]
    zpath, tpath = output / (stem + ".zip"), output / (stem + ".tar.gz")
    with zipfile.ZipFile(zpath, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for p, (m, b) in sorted(files.items()):
            info = zipfile.ZipInfo("keystoria/" + p, (2020, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = (0o100000 | m) << 16
            z.writestr(info, b, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
    with tpath.open("wb") as raw, gzip.GzipFile(filename="", mode="wb", fileobj=raw, mtime=0) as gz:
        with tarfile.open(fileobj=gz, mode="w", format=tarfile.PAX_FORMAT) as t:
            for p, (m, b) in sorted(files.items()):
                info = tarfile.TarInfo("keystoria/" + p)
                info.mode, info.size, info.mtime = m, len(b), 0
                t.addfile(info, io.BytesIO(b))
    sums = output / "SHA256SUMS.txt"
    sums.write_text("".join(digest(p.read_bytes()) + "  " + p.name + "\n" for p in (zpath, tpath)), encoding="ascii", newline="\n")
    return manifest, zpath, tpath


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo", type=Path, default=ROOT)
    parser.add_argument("--ref", default="HEAD")
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    manifest, *paths = build(args.repo, args.ref, args.out)
    print(f"Candidate {manifest['commit']}: {len(manifest['files'])} tracked runtime/docs files")
    for p in paths:
        print(p)
