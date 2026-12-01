#!/usr/bin/env python3
"""Render a Markdown briefing or status digest into a single-file offline HTML dashboard."""

from __future__ import annotations

import argparse
import html
import re
from pathlib import Path

TAG_RE = re.compile(r"\[(observed|reported|assumed)(?:\s*\|\s*([^\]]+))?\]")


def render_html(md_text: str, title: str) -> str:
    sections: list[tuple[str, list[str]]] = []
    current_title = "Overview"
    current_lines: list[str] = []
    for raw in md_text.splitlines():
        if raw.startswith("## "):
            if current_lines:
                sections.append((current_title, current_lines))
            current_title = raw[3:].strip()
            current_lines = []
        elif raw.startswith("# ") and title == "Briefing":
            title = raw[2:].strip()
        else:
            current_lines.append(raw)
    if current_lines:
        sections.append((current_title, current_lines))

    greens = md_text.count("🟢")
    yellows = md_text.count("🟡")
    reds = md_text.count("🔴")
    tags = TAG_RE.findall(md_text)

    tabs_html = []
    panels_html = []
    for idx, (sec_title, lines) in enumerate(sections):
        sec_id = f"tab-{idx}"
        active = "true" if idx == 0 else "false"
        hidden = "" if idx == 0 else " hidden"
        tabs_html.append(
            f'<button role="tab" id="btn-{sec_id}" aria-controls="{sec_id}" aria-selected="{active}" '
            f'onclick="selectTab(\'{sec_id}\')">{html.escape(sec_title)}</button>'
        )
        items = []
        for ln in lines:
            stripped = ln.strip()
            if not stripped:
                continue
            escaped = html.escape(stripped.lstrip("-* "))
            escaped = TAG_RE.sub(r'<span class="etag etag-\1">\1</span>', escaped)
            items.append(f"<p>{escaped}</p>")
        panels_html.append(
            f'<section role="tabpanel" id="{sec_id}" aria-labelledby="btn-{sec_id}"{hidden}>'
            f"<h2>{html.escape(sec_title)}</h2>{''.join(items) or '<p>No items recorded.</p>'}</section>"
        )

    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}</title>
<style>
  :root {{ --bg:#f8f9fa; --surface:#ffffff; --ink:#161a1d; --muted:#5c6770; --border:#d8dee4; font-family:system-ui,sans-serif; }}
  body {{ margin:0; background:var(--bg); color:var(--ink); line-height:1.5; }}
  main {{ max-width:60rem; margin:0 auto; padding:1.5rem; }}
  .summary {{ display:flex; gap:1rem; flex-wrap:wrap; margin:1rem 0; }}
  .pill {{ background:var(--surface); border:1px solid var(--border); border-radius:0.5rem; padding:0.5rem 0.75rem; font-size:0.9rem; }}
  [role="tablist"] {{ display:flex; gap:0.5rem; flex-wrap:wrap; border-bottom:1px solid var(--border); padding-bottom:0.5rem; }}
  [role="tab"] {{ background:var(--surface); border:1px solid var(--border); border-radius:0.375rem; padding:0.4rem 0.8rem; cursor:pointer; font:inherit; }}
  [role="tab"][aria-selected="true"] {{ background:var(--ink); color:var(--surface); border-color:var(--ink); }}
  [role="tabpanel"] {{ background:var(--surface); border:1px solid var(--border); border-radius:0.5rem; padding:1.25rem; margin-top:1rem; }}
  .etag {{ display:inline-block; padding:0.1rem 0.45rem; border-radius:0.25rem; font-size:0.78rem; font-weight:600; border:1px solid var(--border); }}
</style>
</head>
<body>
<main>
  <header>
    <h1>{html.escape(title)}</h1>
    <div class="summary" role="region" aria-label="Decision and evidence counts">
      <span class="pill">🟢 Green: {greens}</span>
      <span class="pill">🟡 Yellow: {yellows}</span>
      <span class="pill">🔴 Red: {reds}</span>
      <span class="pill">Evidence tags: {len(tags)}</span>
    </div>
  </header>
  <div role="tablist" aria-label="Briefing sections">{''.join(tabs_html)}</div>
  {''.join(panels_html)}
</main>
<script>
function selectTab(id) {{
  for (const btn of document.querySelectorAll('[role="tab"]')) {{
    btn.setAttribute('aria-selected', btn.id === 'btn-' + id ? 'true' : 'false');
  }}
  for (const panel of document.querySelectorAll('[role="tabpanel"]')) {{
    panel.hidden = panel.id !== id;
  }}
}}
</script>
</body>
</html>
"""


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("source", type=Path, help="Input Markdown briefing or status file")
    ap.add_argument("-o", "--output", type=Path, help="Output self-contained HTML path")
    args = ap.parse_args(argv)
    md_text = args.source.read_text(encoding="utf-8")
    out = args.output or args.source.with_suffix(".html")
    out.write_text(render_html(md_text, "Briefing"), encoding="utf-8")
    print(f"rendered {out} ({out.stat().st_size} bytes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
