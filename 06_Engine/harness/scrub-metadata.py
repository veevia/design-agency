#!/usr/bin/env python3
"""scrub-metadata.py — losslessly strip embedded author/EXIF/XMP/C2PA/editor metadata in one step.

Strips the binary and SVG metadata fields flagged by `06_Engine/harness/check-privacy.py` without
re-encoding pixels or shifting PDF xref byte offsets, then re-runs the privacy metadata detector on
every output buffer to prove zero metadata remains (failing closed when a file needs manual cleanup,
for example Office review comments or compressed PDF XMP streams).

    python3 06_Engine/harness/scrub-metadata.py [--dry-run] <file-or-folder> [...]
    python3 06_Engine/scripts/agency.py scrub [--dry-run] <file-or-folder> [...]
"""

from __future__ import annotations

import argparse
import importlib.util
import io
import re
import struct
import sys
import zipfile
from dataclasses import dataclass
from pathlib import Path

HARNESS_DIR = Path(__file__).resolve().parent
ENGINE_DIR = HARNESS_DIR.parent
sys.path.insert(0, str(ENGINE_DIR))

from agency.catalog import plugin_mount_paths  # noqa: E402

_PNG_DROP = {b"tEXt", b"zTXt", b"iTXt", b"eXIf", b"caBX", b"tIME"}
_JPEG_DROP = {0xFE, 0xE1, 0xEB, 0xED}  # COM, APP1 (EXIF/XMP), APP11 (C2PA/JUMBF), APP13 (IPTC)
_OFFICE_EXT = {".docx", ".xlsx", ".pptx", ".docm", ".xlsm", ".pptm"}
_SCRUBBABLE_EXT = {".png", ".jpg", ".jpeg", ".webp", ".svg", ".pdf", *_OFFICE_EXT}
_SKIP_PARTS = {".git", "node_modules", ".venv", "__pycache__"}


def _privacy():
    spec = importlib.util.spec_from_file_location("agency_check_privacy", HARNESS_DIR / "check-privacy.py")
    assert spec and spec.loader
    mod = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = mod
    spec.loader.exec_module(mod)
    return mod


PRIVACY = _privacy()


@dataclass(frozen=True)
class ScrubResult:
    path: Path
    changed: bool
    clean: bool
    remaining: tuple[str, ...] = ()


def _scrub_png(data: bytes) -> bytes:
    if not data.startswith(b"\x89PNG\r\n\x1a\n"):
        return data
    out = bytearray(b"\x89PNG\r\n\x1a\n")
    offset = 8
    saw_iend = False
    while offset + 8 <= len(data):
        length = int.from_bytes(data[offset:offset + 4], "big")
        end = offset + 12 + length
        if end > len(data):
            return data
        kind = data[offset + 4:offset + 8]
        if kind not in _PNG_DROP:
            out.extend(data[offset:end])
        offset = end
        if kind == b"IEND":
            saw_iend = True
            break
    return bytes(out) if saw_iend else data


def _scrub_jpeg(data: bytes) -> bytes:
    if len(data) < 4 or data[:2] != b"\xff\xd8":
        return data
    out = bytearray(b"\xff\xd8")
    pos = 2
    while pos < len(data):
        if data[pos] != 0xFF:
            return data
        marker_start = pos
        while pos < len(data) and data[pos] == 0xFF:
            pos += 1
        if pos >= len(data):
            break
        marker = data[pos]
        pos += 1
        if marker == 0xD9:  # EOI
            out.extend(b"\xff\xd9")
            break
        if marker == 0xDA:  # SOS: header + entropy-coded scan run to EOI
            out.extend(data[marker_start:])
            break
        if marker in {0x01, *range(0xD0, 0xD8)}:
            out.extend(b"\xff" + bytes([marker]))
            continue
        if pos + 2 > len(data):
            return data
        seg_len = int.from_bytes(data[pos:pos + 2], "big")
        if seg_len < 2 or pos + seg_len > len(data):
            return data
        if marker not in _JPEG_DROP:
            out.extend(b"\xff" + bytes([marker]) + data[pos:pos + seg_len])
        pos += seg_len
    return bytes(out)


def _scrub_webp(data: bytes) -> bytes:
    if len(data) < 12 or data[:4] != b"RIFF" or data[8:12] != b"WEBP":
        return data
    chunks = bytearray()
    pos = 12
    while pos + 8 <= len(data):
        fourcc = data[pos:pos + 4]
        size = int.from_bytes(data[pos + 4:pos + 8], "little")
        padded = size + (size & 1)
        if pos + 8 + padded > len(data):
            return data
        payload = bytearray(data[pos + 8:pos + 8 + padded])
        if fourcc not in {b"EXIF", b"XMP "}:
            if fourcc == b"VP8X" and size >= 4:
                payload[0] &= ~(0x08 | 0x04)  # clear EXIF and XMP presence flags
            chunks.extend(fourcc + struct.pack("<I", size) + payload)
        pos += 8 + padded
    return b"RIFF" + struct.pack("<I", len(chunks) + 4) + b"WEBP" + bytes(chunks)


def _scrub_svg(data: bytes) -> bytes:
    try:
        text = data.decode("utf-8")
    except UnicodeDecodeError:
        return data
    cleaned = text
    for tag in ("metadata", "rdf:RDF", "dc:creator"):
        cleaned = re.sub(rf"<{tag}\b[^>]*>.*?</{tag}>\s*", "", cleaned, flags=re.I | re.S)
        cleaned = re.sub(rf"<{tag}\b[^>]*/\s*>", "", cleaned, flags=re.I)
    cleaned = re.sub(
        r"""\s+(?:sodipodi:docname|inkscape:export-filename)\s*=\s*(?:"[^"]*"|'[^']*')""",
        "",
        cleaned,
        flags=re.I,
    )
    return cleaned.encode("utf-8") if cleaned != text else data


def _scrub_office(data: bytes) -> bytes:
    if data[:4] != b"PK\x03\x04":
        return data
    try:
        src = zipfile.ZipFile(io.BytesIO(data), "r")
    except zipfile.BadZipFile:
        return data
    changed = False
    buf = io.BytesIO()
    with src, zipfile.ZipFile(buf, "w") as dst:
        for info in src.infolist():
            body = src.read(info.filename)
            new_body = body
            if info.filename == "docProps/core.xml":
                xml = body.decode("utf-8", "ignore")
                upd = re.sub(r"<((?:\w+:)?(?:creator|lastModifiedBy))>[^<]+</\1>", r"<\1></\1>", xml)
                if upd != xml:
                    new_body = upd.encode("utf-8")
            elif info.filename == "docProps/app.xml":
                xml = body.decode("utf-8", "ignore")
                upd = re.sub(r"<((?:\w+:)?(?:Company|Manager))>[^<]+</\1>", r"<\1></\1>", xml)
                if upd != xml:
                    new_body = upd.encode("utf-8")
            elif Path(info.filename).suffix.lower() in _SCRUBBABLE_EXT:
                new_body = scrub_bytes(info.filename, body)
            if new_body != body:
                changed = True
            clone = zipfile.ZipInfo(info.filename, date_time=info.date_time)
            clone.compress_type = info.compress_type
            clone.external_attr = info.external_attr
            dst.writestr(clone, new_body)
    return buf.getvalue() if changed else data


def _scrub_pdf(data: bytes) -> bytes:
    if not data.startswith(b"%PDF"):
        return data

    def _blank_author(match: re.Match[bytes]) -> bytes:
        raw = match.group(0)
        replacement = b"/Author ()"
        if len(replacement) <= len(raw):
            return replacement + b" " * (len(raw) - len(replacement))
        return raw

    return re.sub(rb"/Author\s*(?:\((?:\\.|[^\\)])*\)|<[0-9A-Fa-f\s]*>)", _blank_author, data)


def scrub_bytes(name: str, data: bytes) -> bytes:
    ext = Path(name).suffix.lower()
    if ext == ".png":
        return _scrub_png(data)
    if ext in {".jpg", ".jpeg"}:
        return _scrub_jpeg(data)
    if ext == ".webp":
        return _scrub_webp(data)
    if ext == ".svg":
        return _scrub_svg(data)
    if ext in _OFFICE_EXT:
        return _scrub_office(data)
    if ext == ".pdf":
        return _scrub_pdf(data)
    return data


def metadata_findings(name: str, data: bytes) -> list[str]:
    return [f.detail for f in PRIVACY.scan_blob(name, data, []) if f.kind in {"metadata", "unscanned"}]


def scrub_file(path: Path, *, dry_run: bool = False) -> ScrubResult:
    original = path.read_bytes()
    before = metadata_findings(path.name, original)
    if not before:
        return ScrubResult(path=path, changed=False, clean=True)
    updated = scrub_bytes(path.name, original)
    after = metadata_findings(path.name, updated)
    changed = updated != original
    if changed and not after and not dry_run:
        path.write_bytes(updated)
    return ScrubResult(path=path, changed=changed and not after, clean=not after, remaining=tuple(after))


def iter_targets(targets: list[Path], root: Path) -> list[Path]:
    mounts = plugin_mount_paths(root) if (root / "agency.yaml").is_file() else set()
    files: list[Path] = []
    for raw in targets:
        candidate = raw if raw.is_absolute() else (Path.cwd() / raw)
        if candidate.is_symlink():
            raise ValueError(f"refusing symlink target: {raw}")
        resolved = candidate.resolve(strict=True)
        if any(resolved == m or m in resolved.parents for m in mounts):
            raise ValueError(f"refusing to modify mounted plug-in path: {raw}")
        if resolved.is_file():
            files.append(resolved)
        elif resolved.is_dir():
            for child in sorted(resolved.rglob("*")):
                rel_parts = set(child.relative_to(resolved).parts)
                if child.is_symlink() or not child.is_file() or (rel_parts & _SKIP_PARTS):
                    continue
                if any(child.resolve() == m or m in child.resolve().parents for m in mounts):
                    continue
                if child.suffix.lower() in _SCRUBBABLE_EXT:
                    files.append(child.resolve())
    return files


def run_scrub(targets: list[Path], *, root: Path, dry_run: bool = False) -> int:
    files = iter_targets(targets, root)
    scrubbed = blocked = 0
    for path in files:
        rel = path.relative_to(root) if path.is_relative_to(root) else path
        result = scrub_file(path, dry_run=dry_run)
        if not result.clean:
            blocked += 1
            print(f"FAIL  {rel}: metadata could not be safely stripped automatically")
            for detail in result.remaining:
                print(f"        {detail}")
            print("        hint: remove Office comments in the editor or strip compressed PDF XMP via qpdf/exiftool")
        elif result.changed:
            scrubbed += 1
            verb = "WOULD SCRUB" if dry_run else "SCRUBBED"
            print(f"{verb}  {rel}")
    mode = "dry-run" if dry_run else "scrub"
    outcome = "flagged" if dry_run else "cleaned"
    print(f"{mode}: {len(files)} file(s) inspected, {scrubbed} {outcome}, {blocked} blocked")
    return 1 if blocked else 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("paths", nargs="+", type=Path, help="file(s) or folder(s) to scrub")
    parser.add_argument("--dry-run", action="store_true", help="report files that would be scrubbed without writing")
    parser.add_argument("--root", type=Path, default=ENGINE_DIR.parent)
    args = parser.parse_args(argv)
    try:
        return run_scrub(args.paths, root=args.root.resolve(), dry_run=args.dry_run)
    except (OSError, ValueError) as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
