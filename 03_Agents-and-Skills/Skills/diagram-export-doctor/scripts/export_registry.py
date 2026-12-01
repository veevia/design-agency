#!/usr/bin/env python3
"""Emit a deterministic <basename>.registry.json sidecar from data-block-* attributes in diagram HTML."""

from __future__ import annotations

import argparse
import json
import sys
from html.parser import HTMLParser
from pathlib import Path

sys.dont_write_bytecode = True

BLOCK_ATTR_ORDER = (
    ("data-block-id", "id"),
    ("data-block-parent", "parent"),
    ("data-block-name", "name"),
    ("data-block-input", "input"),
    ("data-block-output", "output"),
    ("data-block-constraint", "constraint"),
    ("data-block-assumption", "assumption"),
    ("data-block-impl", "impl"),
)


class _BlockRegistryParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.has_svg = False
        self.blocks: list[dict[str, str]] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag.lower() == "svg":
            self.has_svg = True
        attr_map = {k.lower(): (v.strip() if isinstance(v, str) else "") for k, v in attrs}
        if not attr_map.get("data-block-id"):
            return
        entry = {
            json_key: attr_map[html_key]
            for html_key, json_key in BLOCK_ATTR_ORDER
            if attr_map.get(html_key)
        }
        self.blocks.append(entry)


def extract_registry(src: Path) -> dict[str, object]:
    if not src.is_file():
        raise ValueError(f"source file not found: {src}")
    parser = _BlockRegistryParser()
    parser.feed(src.resolve().read_text(encoding="utf-8"))
    if not parser.has_svg:
        raise ValueError(f"no <svg> block found in {src}")
    if not parser.blocks:
        raise ValueError(f"no data-block-id attributes found in {src}")
    return {"source": src.name, "blocks": parser.blocks}


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("src", type=Path, help="Diagram HTML file containing data-block-* attributes")
    ap.add_argument("-o", "--output", type=Path, default=None)
    args = ap.parse_args(argv)
    try:
        payload = extract_registry(args.src)
    except ValueError as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 2
    out_path = args.output or args.src.with_suffix(".registry.json")
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"REGISTRY: {out_path} ({len(payload['blocks'])} blocks)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
