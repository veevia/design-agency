#!/usr/bin/env python3
"""Select and emit the matching 3D prompt-kit contract (`build`, `glb-force-measured`, `glb-animated-character`, `polish`, `vfx`)."""

from __future__ import annotations

import argparse
import json
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[4]
IMG2_MOUNT = REPO_ROOT / "03_Agents-and-Skills" / "Skills" / "img2threejs"

CONTRACTS = {
    "build": {
        "doc": "docs/standard-prompts/build.md",
        "use_when": "Creating a new procedural Three.js model from a reference image or spec.",
        "guardrail": "Validate coarse silhouette and attachment anchors before secondary detail passes.",
    },
    "glb-force-measured": {
        "doc": "docs/standard-prompts/glb-force-measured.md",
        "use_when": "Encoding a reference .glb into parity-checked Three.js TypeScript.",
        "guardrail": "Keep the .glb as a local measurement instrument; never mutate bind-space coordinates.",
    },
    "glb-animated-character": {
        "doc": "docs/GLB_ANIMATED_CHARACTER_PROMPT.md",
        "use_when": "Rigging or debugging Three.js SkinnedMesh skeletal animations.",
        "guardrail": "Freeze mesh parity first and bind in attached mode with identity Matrix4.",
    },
    "polish": {
        "doc": "docs/standard-prompts/polish.md",
        "use_when": "Fixing one attributed visual defect per bounded iteration on an existing 3D model.",
        "guardrail": "Fix at most one defect per cycle and revert any cycle that regresses prior angles.",
    },
    "vfx": {
        "doc": "docs/standard-prompts/vfx.md",
        "use_when": "Authoring pooled AnimationMixer-timed motion trails or impact VFX.",
        "guardrail": "Pre-allocate pools at init and measure clip contact frames via AnimationMixer.",
    },
}


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--contract", choices=sorted(CONTRACTS), required=True)
    args = ap.parse_args(argv)
    entry = CONTRACTS[args.contract]
    doc_path = IMG2_MOUNT / entry["doc"]
    print(json.dumps({
        "schema": "agency-3d-prompt-contract/v1",
        "contract": args.contract,
        "use_when": entry["use_when"],
        "guardrail": entry["guardrail"],
        "upstream_doc": str(doc_path.relative_to(REPO_ROOT)),
        "upstream_present": doc_path.is_file(),
    }, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
