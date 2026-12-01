"""Read wiki metadata without treating body text or code examples as front matter."""
from __future__ import annotations

import re
import sys
from pathlib import Path

try:
    import yaml
except ImportError:
    sys.exit("ERROR: PyYAML not installed. Run: pip install pyyaml")


class WikiIndexError(ValueError):
    """Invalid source metadata must not produce a successful projection."""


def parse_front_matter(text: str, path: Path | None = None) -> tuple[dict, str]:
    source = str(path) if path is not None else "<text>"
    opening = re.match(r"^---[ \t]*\r?(?:\n|$)", text)
    if not opening:
        return {}, text
    remainder = text[opening.end():]
    closing = re.search(r"^---[ \t]*\r?$", remainder, re.MULTILINE)
    if not closing:
        raise WikiIndexError(f"{source}: unterminated YAML frontmatter")
    try:
        data = yaml.safe_load(remainder[:closing.start()])
    except yaml.YAMLError as exc:
        mark = getattr(exc, "problem_mark", None)
        location = f":{mark.line + 2}" if mark is not None else ""
        problem = getattr(exc, "problem", str(exc))
        raise WikiIndexError(f"{source}{location}: invalid YAML frontmatter: {problem}") from exc
    if data is not None and not isinstance(data, dict):
        raise WikiIndexError(f"{source}: YAML frontmatter must be a mapping")
    return data or {}, remainder[closing.end():].lstrip("\r\n")
