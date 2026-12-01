# AGENTS.md — FDE Map Starter Rules

**TL;DR:** Resolve workspace `DESIGN.md` visual authority before modifying tokens, keep `src/lib/map-engine/` 100% framework-agnostic (`maplibre-gl` + `pmtiles` only), and run `audit-ui-libraries.mjs` before handoff.

## 1. Workspace Design System & UI Library Audit

1. Resolve the governing `DESIGN.md` from the repository root before changing visual tokens:
   ```bash
   python3 03_Agents-and-Skills/Skills/design-system-as-infrastructure/scripts/resolve_design_authority.py <target-app-dir>
   ```
   Follow [`../../DESIGN-SYSTEM-AI-INSTRUCTIONS.md`](../../DESIGN-SYSTEM-AI-INSTRUCTIONS.md). Client System work inherits from `01_Project-Hubs/<hub>/02_design/DESIGN.md`; other projects use their own `DESIGN.md`; otherwise keep Master Present 1.2.0 tokens in `src/index.css`.
2. Icons use `@fluentui/react-icons` (never re-introduce `lucide-react` or competing icon packs). Core map runtime uses **only** `maplibre-gl` and `pmtiles` (never Mapbox GL JS or opaque map wrappers).
3. Run the shared UI library audit from the workspace root:
   ```bash
   node 05_Library/tools/audit-ui-libraries.mjs --project 05_Library/_starters/fde-map-vite
   ```

## 2. MapLibre & `mapcn` Agent Skills

Workspace agents load [`fde-map-architect`](../../../03_Agents-and-Skills/Skills/fde-map-architect/SKILL.md) plus its companion skills (`maplibre-pmtiles-sources`, `maplibre-cartography-layers`, `mapcn-shadcn-ui`), backed by pinned plug-in mounts at `03_Agents-and-Skills/Skills/maplibre-skills/` and `03_Agents-and-Skills/Skills/mapcn-kit/`.

For standalone client clones outside `design-agency`, install the upstream skills locally with:

```bash
npx skills add maplibre/maplibre-agent-skills
npx skills add AnmolSaini16/mapcn
```

## 3. Non-Negotiable FDE Guardrails

- **Layer 1 isolation:** `src/lib/map-engine/` must have zero React imports and zero `any` types.
- **WebGL & GPU safety:** Cap `pixelRatio` at `2`, enforce singleton cleanup on `destroy()`, bundle `maplibre-gl-worker.mjs` locally (no `unpkg.com` runtime worker fetch), and auto-enable `cooperativeGestures` in `embedded` mode.
- **Mobile-first UX:** Maintain `100dvh` (`h-dvh`), `env(safe-area-inset-bottom)`, `min-h-11 min-w-11` (`>= 44x44px`) touch targets on every control, and render `< 768px` feature inspection inside the ShadCN `vaul` `Drawer` bottom sheet rather than floating map popups.
- **Production verification gate (`npm run check`):** Run `npm run check` inside the app directory before handoff — it runs strict Vite `tsc`, standalone non-Vite `MapEngine` `tsc`, `vitest`, production bundle-budget verification (`< 145 KB` gzipped initial shell JS with lazy `maplibre-engine` loading), and hardware-GPU Playwright + `axe-core` WCAG 2.1 AA checks across desktop, mobile (`DPR<=2`), offline zero-egress startup, and embedded theme isolation.
