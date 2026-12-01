---
name: ai-3d-workflow-designer
title: Route and validate 3D deliverables across Three.js, glTF/GLB, and Blender
description: "Select, orchestrate, and validate a deterministic 3D workflow across direct procedural Three.js, img2threejs image-to-code sculpting, headless Blender bpy, live Blender MCP, and glTF/GLB web delivery. Use when building a Three.js or WebGL spatial twin, product viewer, 3D prototype, or 3D film shot, or when inspecting .glb container budgets."
status: stable
contract-exempt: "workflow-router recipe skill — executes scripts/route_workflow.py and scripts/inspect_glb.py over 3D assets"
when_to_load:
  - Choosing among procedural Three.js, Blender MCP, headless bpy, and glTF/GLB hybrid pipelines
  - Inspecting .glb byte size, triangle count, materials, textures, and animations before web delivery
applies-to: Three.js, WebGL spatial twins, glTF/GLB assets, Blender-to-web pipelines
done_when:
  - scripts/route_workflow.py records the chosen 3D route and companion skills
  - Binary .glb deliverables pass scripts/inspect_glb.py within declared byte and triangle budgets
  - Browser 3D views include reduced-motion support and a non-WebGL fallback
---

# AI 3D Workflow Designer

**TL;DR:** Score the 3D route before modeling (`route_workflow.py`), validate binary `.glb` containers deterministically (`inspect_glb.py`), and pair WebGL scenes with accessible fallbacks.

## When to use

- Starting any Three.js spatial prototype, product viewer, GLB asset conversion, or 3D video scene.

## Steps

1. **Score the route**:
   ```sh
   python3 03_Agents-and-Skills/Skills/ai-3d-workflow-designer/scripts/route_workflow.py \
     --target prototype --complexity moderate --interaction basic --animation simple \
     --authored-asset no --blender yes --node yes --pretty
   ```
2. **Load the matched companion**: `img2threejs-procedural-sculpt` (code-only reference sculpt), `threejs-glb-rig-and-prompt-kit` (GLB parity/rigging/polish), or `blender-film-blocking` (camera & shot pre-viz).
3. **Inspect `.glb` deliverables**:
   ```sh
   python3 03_Agents-and-Skills/Skills/ai-3d-workflow-designer/scripts/inspect_glb.py <asset.glb> --pretty
   ```

## Watch-outs

- **Using live interactive Blender MCP when reproducibility is required:** prefer scripted headless `bpy` so builds replay identically.

## See also

- Scripts: [`scripts/route_workflow.py`](scripts/route_workflow.py) · [`scripts/inspect_glb.py`](scripts/inspect_glb.py)
- `img2threejs-procedural-sculpt` · `threejs-glb-rig-and-prompt-kit` · `blender-film-blocking`
