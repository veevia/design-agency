---
title: What Ships MCP
description: Read-only launch-video reference research for agent hosts via the public What Ships MCP endpoint
tags: [type/reference, purpose/reference, status/canonical]
---

# What Ships MCP

**TL;DR:** Search curated product launch films, motion studios, and production toolchains read-only over Streamable HTTP before storyboarding — zero API key, account, or local install required.

## What it is

[What Ships](https://whatships.com/mcp/) is a curated catalog of startup and product launch videos. Agents call it
during narrative and storyboard discovery (`film-director`, `demo-deck-producer`, `/video-production`) to study
real pacing, typography, and motion craft before writing a beat sheet. It is a reference catalog, never a renderer.

## What grounding it provides

- `search_videos` — search launch films by keyword or category (`ai`, `developer-tools`, `design`, `motion`, `productivity`)
- `get_video` — retrieve metadata and original citation for one published launch film
- `list_studios` — list motion studios and independent launch-film designers
- `list_tools` — list editors, motion frameworks, mockup tools, and agent skills

## How it's wired

Streamable HTTP endpoint: `<https://whatships.com/mcp/>` (read-only, no credentials).

VS Code ([`.vscode/mcp.json`](../../.vscode/mcp.json)):

```json
{
  "servers": {
    "whatships": {
      "type": "http",
      "url": "https://whatships.com/mcp/"
    }
  }
}
```

Claude Code ([`.mcp.json`](../../.mcp.json)):

```json
{
  "mcpServers": {
    "whatships": {
      "type": "http",
      "url": "https://whatships.com/mcp/"
    }
  }
}
```

## Safety and limits

- **Read-only public catalog:** send only generic search terms (for example `"developer tools cli launch"`), never confidential client names or unannounced product briefs.
- **Optional:** every workflow degrades gracefully when offline.

## Related

- [`../README.md`](../README.md) — MCP integration rules
- Agent: [`film-director`](../../03_Agents-and-Skills/Agents/film-director.agent.md)
