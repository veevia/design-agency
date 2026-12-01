---
name: briefing-dashboard
title: Render a Markdown status or briefing into an offline single-file HTML dashboard
description: "Render any Markdown weekly status, synthesis digest, or executive briefing into a deterministic, zero-dependency, offline HTML tabbed dashboard that preserves Traffic-Light counts and observed/reported/assumed evidence tags. Use when turning a hub status update, evidence brief, or synthesis into a shareable local HTML readout with zero network requests."
status: stable
contract-exempt: "tooling-runner skill — wraps scripts/render_briefing.py stdlib HTML generator"
when_to_load:
  - Rendering a weekly status, hub _digest.md, or executive briefing into a single-file offline HTML view
  - Sharing a local readout where Traffic Lights and evidence tags must remain visible without a web server
applies-to: status dashboards, offline executive readouts, digest rendering
done_when:
  - Output is a single self-contained HTML file with zero external scripts, fonts, or network requests
  - Traffic Light (🟢🟡🔴) and evidence-tag counts match the source Markdown exactly
  - Tabs are ARIA-compliant and keyboard operable
---

# Briefing Dashboard

**TL;DR:** Convert any Markdown briefing or hub digest into one offline, accessible HTML file (`render_briefing.py`) with exact Traffic-Light and evidence-tag tallies and zero external requests.

## When to use

- Turning `<hub>/weekly-status/*.md`, `_wiki/_digest.md`, or an evidence brief into a local review dashboard.

## Steps

1. **Author or verify** the Markdown source with `extreme-clarity`, `evidence-tagging`, and `traffic-light-decisions`.
2. **Render offline HTML**:
   ```sh
   python3 03_Agents-and-Skills/Skills/briefing-dashboard/scripts/render_briefing.py <briefing.md> -o <briefing.html>
   ```
3. **Open locally** and confirm tab switching, Traffic-Light counts, and zero external requests.

## Watch-outs

- **CDN script/font links** break air-gapped reviews and leak viewing metadata; keep CSS and JS inline.

## See also

- Renderer: [`scripts/render_briefing.py`](scripts/render_briefing.py)
- `extreme-clarity` · `evidence-tagging` · `traffic-light-decisions` · `demo-master`
