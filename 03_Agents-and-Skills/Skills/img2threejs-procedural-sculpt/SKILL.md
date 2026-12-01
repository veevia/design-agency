---
name: img2threejs-procedural-sculpt
title: Reconstruct reference images into staged procedural Three.js models
description: "Turn a reference image of an object, industrial module, or prop into a staged, quality-gated procedural Three.js TypeScript model with zero runtime mesh fetches, backed by the img2threejs plug-in. Use when rebuilding a 2D reference shot or concept plate into code-only Three.js geometry, or when ai-3d-workflow-designer selects direct-threejs."
status: stable
contract-exempt: "3D-sculpting recipe skill — coordinates staged procedural Three.js passes with the img2threejs plug-in"
when_to_load:
  - Reconstructing an object, hardware unit, or prop from a reference image into procedural Three.js TypeScript
  - Running silhouette, proportion, anchor-attachment, and off-axis turntable gates on procedural 3D code
applies-to: procedural Three.js, image-to-3D code generation, zero-asset WebGL components
done_when:
  - Silhouette, primary proportions, and attachment anchors are verified across front, side, and 3/4 turntable angles
  - Generated TypeScript module disposes geometries/materials cleanly and requires zero external runtime mesh downloads
---

# Procedural Three.js Sculpt (`img2threejs`)

**TL;DR:** Decompose a reference object into named sub-assemblies, build procedural Three.js geometry in locked coarse-to-fine passes, and verify off-axis turntable silhouettes before adding surface detail.

## When to use

- Code-only 3D props, hardware twins, or interactive web objects when shipping binary `.glb` files is undesirable.
- Pair with the `img2threejs` plug-in (`03_Agents-and-Skills/Skills/img2threejs/`).

## Steps

1. **Decompose proportions first**: list primary bounding volumes, symmetry axes, and parent-child attachment anchors before writing geometry code.
2. **Build coarse-to-fine**: block primary silhouette → secondary sub-assemblies → bevels/fasteners → PBR material roughness/metalness tokens.
3. **Render a 4-angle turntable** (front, right, back, 3/4) to catch flat Z-depth illusions that look right from one camera only.

## Watch-outs

- **Floating sub-parts** caused by world-space offsets instead of local parent-group pivots.

## See also

- `ai-3d-workflow-designer` · `threejs-glb-rig-and-prompt-kit`
