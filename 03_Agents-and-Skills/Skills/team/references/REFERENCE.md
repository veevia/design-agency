# Team Routing Reference

**TL;DR:** Match each multi-seat FDE request to one of six work types, keep seat rosters minimal, and require an independent `critic` or `qa-engineer` verdict before closing.

| Work type | Seats in order | Primary workflows | Required verification |
|---|---|---|---|
| `solo` | One matching specialist | Direct task procedure | Targeted lint, test, or script check |
| `review` | Domain lead (`design-system-lead` or `qa-engineer`) + `critic` | W2 / W3 gates | `resolve_design_authority.py`, `finding-proof`, `evidence-tagging` |
| `insight` | `design-synthesist` → `critic` → `knowledge-steward` | W1, W4 | `evidence-tagging`, `canonical-artifacts`, `build-wiki-index.py --check` |
| `change` | `prototype-engineer` or `skill-agent-smith` → `qa-engineer` + `critic` | W3, OS maintenance | Suite tests + matching proof skill (`safety-fact`, `change-proof`, `measurement-checklist`, `choice-rationale`) |
| `prototype` | `experience-designer` + `design-system-lead` → `prototype-engineer` / `interactive-map-designer` / `diagram-designer` / `spatial-3d-developer` → `qa-engineer` + `critic` | W2 → W3 (or PDG when mounted) | `resolve_design_authority.py`, component reuse check, Playwright + WCAG 2.2 AA receipt |
| `film` | `film-director` → `design-system-lead` + `motion-3d-artist` → `qa-engineer` + `critic` | VPG (when mounted) or `demo-master` / `remotion` | Source-grounded claims, media/frame check, human gate approval |
