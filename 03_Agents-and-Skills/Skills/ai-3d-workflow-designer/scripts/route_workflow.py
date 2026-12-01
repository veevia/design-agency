#!/usr/bin/env python3
"""Score and recommend the production route for AI-assisted 3D deliverables."""

from __future__ import annotations

import argparse
import json
from dataclasses import dataclass, field


@dataclass
class Route:
    score: int = 0
    reasons: list[str] = field(default_factory=list)

    def add(self, points: int, reason: str) -> None:
        self.score += points
        self.reasons.append(f"{points:+d}: {reason}")


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--target", choices=["website", "game", "video", "asset", "prototype"], required=True)
    p.add_argument("--complexity", choices=["simple", "moderate", "complex"], required=True)
    p.add_argument("--interaction", choices=["none", "basic", "advanced"], required=True)
    p.add_argument("--animation", choices=["none", "simple", "rigged"], required=True)
    p.add_argument("--authored-asset", choices=["yes", "no"], required=True)
    p.add_argument("--existing-blend", choices=["yes", "no"], default="no")
    p.add_argument("--blender", choices=["yes", "no"], required=True)
    p.add_argument("--mcp", choices=["yes", "no"], default="no")
    p.add_argument("--node", choices=["yes", "no"], required=True)
    p.add_argument("--deterministic", choices=["yes", "no"], default="yes")
    p.add_argument("--reference-image", choices=["yes", "no"], default="no")
    p.add_argument("--code-only", choices=["yes", "no"], default="no")
    p.add_argument("--pretty", action="store_true")
    a = p.parse_args(argv)

    routes = {k: Route() for k in ("blender-export", "ai-assisted-blender", "direct-threejs", "hybrid")}
    if a.reference_image == "yes" and a.code_only == "yes":
        routes["direct-threejs"].add(4, "code-only reference reconstruction via img2threejs")
    if a.authored_asset == "yes" or a.complexity == "complex":
        for k in ("blender-export", "ai-assisted-blender", "hybrid"):
            routes[k].add(3, "authored or complex asset geometry")
        routes["direct-threejs"].add(-2, "complex authored mesh favors DCC pipeline")
    else:
        routes["direct-threejs"].add(3, "procedural Three.js geometry")
    if a.interaction in {"basic", "advanced"} or a.target in {"website", "game", "prototype"}:
        routes["direct-threejs"].add(2, "interactive web runtime target")
        routes["hybrid"].add(2, "authored asset + web runtime interaction")
    if a.animation == "rigged":
        for k in ("blender-export", "ai-assisted-blender", "hybrid"):
            routes[k].add(3, "rigged animation")
    if a.existing_blend == "yes":
        routes["blender-export"].add(3, "existing .blend source")
        routes["ai-assisted-blender"].add(3, "existing .blend source")
    if a.blender == "no":
        for k in ("blender-export", "ai-assisted-blender", "hybrid"):
            routes[k].add(-6, "Blender unavailable locally")
    if a.node == "no":
        for k in ("direct-threejs", "hybrid"):
            routes[k].add(-6, "Node.js unavailable locally")

    ranked = sorted(routes.items(), key=lambda item: (-item[1].score, item[0]))
    selected = ranked[0][0]
    companions = []
    if (a.reference_image == "yes" or a.code_only == "yes") and selected == "direct-threejs":
        companions.append("img2threejs-procedural-sculpt")
    if a.animation == "rigged" or selected == "hybrid":
        companions.append("threejs-glb-rig-and-prompt-kit")
    if a.target == "video":
        companions.append("blender-film-blocking")

    out = {
        "schema": "ai-3d-route/v1",
        "selected": selected,
        "blender_execution": ("live-mcp" if a.mcp == "yes" and a.deterministic == "no" else "headless-bpy")
        if selected == "ai-assisted-blender" else None,
        "companion_skills": companions,
        "ranking": [{"route": n, "score": r.score, "reasons": r.reasons} for n, r in ranked],
    }
    print(json.dumps(out, indent=2 if a.pretty else None, sort_keys=True))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
