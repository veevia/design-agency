#!/usr/bin/env python3
"""Inspect a binary glTF 2.0 (.glb) container with stdlib-only checks."""

from __future__ import annotations

import argparse
import json
import struct
from pathlib import Path
from typing import Any

MAGIC = b"glTF"
JSON_CHUNK = 0x4E4F534A
TRIANGLES = 4


class GlbError(ValueError):
    pass


def accessor_count(doc: dict[str, Any], index: Any) -> int | None:
    accessors = doc.get("accessors") or []
    if not isinstance(index, int) or index < 0 or index >= len(accessors):
        return None
    count = accessors[index].get("count")
    return count if isinstance(count, int) else None


def parse_glb(path: Path) -> dict[str, Any]:
    data = path.read_bytes()
    if len(data) < 12:
        raise GlbError("file is shorter than 12-byte GLB header")
    magic, version, length = struct.unpack_from("<4sII", data, 0)
    if magic != MAGIC or version != 2 or length != len(data):
        raise GlbError("invalid GLB v2 container header or byte length")
    offset = 12
    json_bytes = None
    chunks = []
    while offset < len(data):
        if offset + 8 > len(data):
            raise GlbError("truncated chunk header")
        chunk_len, chunk_type = struct.unpack_from("<II", data, offset)
        offset += 8
        if offset + chunk_len > len(data):
            raise GlbError("chunk exceeds file length")
        if chunk_type == JSON_CHUNK and json_bytes is None:
            json_bytes = data[offset:offset + chunk_len]
        chunks.append({"type": f"0x{chunk_type:08X}", "bytes": chunk_len})
        offset += chunk_len
    if json_bytes is None:
        raise GlbError("missing JSON chunk")
    doc = json.loads(json_bytes.rstrip(b" \t\r\n\x00").decode("utf-8"))
    tris = 0
    for mesh in doc.get("meshes") or []:
        for prim in mesh.get("primitives") or []:
            if prim.get("mode", TRIANGLES) == TRIANGLES:
                cnt = accessor_count(doc, prim.get("indices")) or accessor_count(
                    doc, (prim.get("attributes") or {}).get("POSITION")
                )
                if cnt:
                    tris += cnt // 3
    return {
        "schema": "ai-3d-glb-inspection/v1",
        "path": str(path),
        "valid_container": True,
        "bytes": len(data),
        "triangles_estimate": tris,
        "meshes": len(doc.get("meshes") or []),
        "materials": len(doc.get("materials") or []),
        "textures": len(doc.get("textures") or []),
        "animations": len(doc.get("animations") or []),
        "skins": len(doc.get("skins") or []),
        "chunks": chunks,
    }


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("glb", type=Path)
    p.add_argument("--pretty", action="store_true")
    args = p.parse_args(argv)
    try:
        report = parse_glb(args.glb)
    except (OSError, GlbError, UnicodeDecodeError, json.JSONDecodeError) as exc:
        print(json.dumps({"valid_container": False, "path": str(args.glb), "error": str(exc)}))
        return 2
    print(json.dumps(report, indent=2 if args.pretty else None, sort_keys=True))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
