"""Verify candidate checksums and contents before extracting a local source archive."""
import argparse
import hashlib
import json
from pathlib import Path, PurePosixPath
import re
import stat
import tarfile
import zipfile

LIMIT = 128 * 1024 * 1024


def digest(data):
    return hashlib.sha256(data).hexdigest()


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


def extract_verified(folder, kind, output, expected_commit=None):
    archives = list(folder.glob("*.zip" if kind == "zip" else "*.tar.gz"))
    if len(archives) != 1:
        raise ValueError("Expected exactly one candidate archive")
    archive = archives[0]
    if archive.stat().st_size > LIMIT:
        raise ValueError("Candidate archive exceeds size limit")
    sums = (folder / "SHA256SUMS.txt").read_text(encoding="ascii").splitlines()
    if digest(archive.read_bytes()) + "  " + archive.name not in sums:
        raise ValueError("Archive checksum mismatch")
    files = {}
    def add(name, mode, size, read):
        if not safe_name(name) or name.casefold() in {p.casefold() for p in files}:
            raise ValueError("Unsafe or duplicate archive path: " + name)
        if mode not in (0o644, 0o755) or size < 0 or size > LIMIT:
            raise ValueError("Unsupported entry: " + name)
        if sum(len(b) for _, b in files.values()) + size > LIMIT:
            raise ValueError("Candidate exceeds extraction limit")
        data = read()
        if len(data) != size:
            raise ValueError("Entry size mismatch")
        files[name] = (mode, data)
    if kind == "zip":
        with zipfile.ZipFile(archive) as z:
            for member in z.infolist():
                mode = member.external_attr >> 16
                if not stat.S_ISREG(mode):
                    raise ValueError("Nonregular ZIP entry")
                add(member.filename, stat.S_IMODE(mode), member.file_size, lambda: z.read(member))
    else:
        with tarfile.open(archive, "r:gz") as t:
            for member in t:
                if not member.isfile():
                    raise ValueError("Nonregular TAR entry")
                add(member.name, member.mode, member.size, lambda: t.extractfile(member).read())
    manifest = json.loads(files["keystoria/MANIFEST.json"][1])
    if manifest.get("format") != "keystoria.source-candidate.v1" or not re.fullmatch(r"[0-9a-f]{40}", manifest.get("commit", "")):
        raise ValueError("Unsupported manifest")
    if expected_commit is not None and manifest["commit"] != expected_commit:
        raise ValueError("Candidate does not match expected commit")
    if manifest["commit"][:12] not in archive.name:
        raise ValueError("Manifest commit does not match archive name")
    expected = {"keystoria/MANIFEST.json", "keystoria/START-HERE.txt"}
    for f in manifest["files"]:
        name = "keystoria/" + f["path"]
        if not safe_name(name) or name in expected or name not in files:
            raise ValueError("Invalid manifest path")
        expected.add(name)
        mode, data = files[name]
        if digest(data) != f["sha256"] or len(data) != f["size"] or oct(mode) != f["mode"]:
            raise ValueError("Manifest content mismatch: " + name)
    if expected != files.keys():
        raise ValueError("Unlisted archive entries")
    # A file must never also serve as another entry's directory (including on Windows).
    folded = {name.casefold() for name in files}
    for name in files:
        if any(parent.as_posix().casefold() in folded for parent in PurePosixPath(name).parents):
            raise ValueError("Archive file/directory collision")
    if output.exists():
        raise ValueError("Extraction destination must not already exist")
    output.mkdir(parents=True)
    for name, (mode, data) in files.items():
        path = output.joinpath(*PurePosixPath(name).parts)
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
        path.chmod(mode)
    return manifest


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--candidate", type=Path, required=True)
    parser.add_argument("--format", choices=["zip", "tar"], required=True)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--expected-commit", help="Require the full tested Git SHA")
    args = parser.parse_args()
    manifest = extract_verified(args.candidate, args.format, args.out, args.expected_commit)
    print(f"Verified and extracted {len(manifest['files'])} files from {manifest['commit']}")
