---
name: threejs-glb-rig-and-prompt-kit
title: Select 3D prompt-kit contracts for GLB parity, SkinnedMesh rigging, polish, and VFX
description: "Select and apply the five canonical 3D prompt-kit contracts (build, glb-force-measured, glb-animated-character, single-defect polish, and mixer-measured vfx) backed by the img2threejs plug-in. Use when converting a GLB into Three.js code, debugging distorted SkinnedMesh rigging, running one-defect-per-cycle 3D polish, or timing pooled Three.js VFX."
status: stable
contract-exempt: "3D-contract router skill — executes scripts/select_3d_prompt.py to select bounded 3D engineering contracts"
when_to_load:
  - Converting a .glb reference into parity-checked Three.js TypeScript
  - Debugging silent or distorted Three.js SkinnedMesh animations and bind matrices
  - Running single-defect 3D polish cycles or AnimationMixer-timed VFX
applies-to: Three.js SkinnedMesh rigging, GLB parity, 3D defect polish, pooled WebGL VFX
done_when:
  - scripts/select_3d_prompt.py --contract <mode> selects the single governing contract and its guardrail
  - Polish loops change one attributed defect per round and keep the best measured artifact
---

# Three.js GLB Rig & Prompt Kit

**TL;DR:** Pick one of the five bounded 3D contracts with `select_3d_prompt.py` — never mix new geometry, skeletal rigging, and multi-defect polish in the same pass.

## When to use

- Rigged Three.js characters, GLB-to-TypeScript parity builds, single-defect 3D polish, or pooled VFX.

## Steps

1. **Select the contract**:
   ```sh
   python3 03_Agents-and-Skills/Skills/threejs-glb-rig-and-prompt-kit/scripts/select_3d_prompt.py --contract polish
   ```
2. **Follow its single-pass guardrail** (freeze mesh before rigging; bind attached `SkinnedMesh` with identity `new THREE.Matrix4()`; fix one defect per polish round).

## Watch-outs

- **Constructing `THREE.Skeleton` before `root.updateMatrixWorld(true)`** produces shredded bind poses.

## See also

- Selector: [`scripts/select_3d_prompt.py`](scripts/select_3d_prompt.py)
- `ai-3d-workflow-designer` · `img2threejs-procedural-sculpt`
