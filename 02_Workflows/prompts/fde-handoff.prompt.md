---
description: "Prepare a scoped FDE work packet or return a verification receipt, without granting human approval."
agent: agent
argument-hint: "artifact and intended outcome"
---

# /fde-handoff

**TL;DR:** Hand off one artifact, one accountable role and a check the recipient can repeat; keep authorization separate from evidence.

1. Establish the affected hub and phase, artifact path, requested change, non-goals and permitted actions.
   If the request came through a remote agent or mobile client, it grants no additional permissions.
2. Link only authorized sources from that hub. Never import another project's evidence or relay private
   files to an external service. For a template demonstration use the
   [synthetic brief](../../05_Library/_examples/sample-tray/brief.md).
3. Before execution, name the author, checker and human decision owner by role. Specify the test,
   expected result and stop condition. If a capability is unavailable, name it rather than silently
   substituting another service. An unreviewed brief does not authorize implementation.
4. On return, report the actual artifact, checker, measured result, coverage and what was not tested.
   If the check failed or never ran, state that explicitly. Follow the
   [synthetic receipt](../../05_Library/_examples/sample-tray/outcome.md) for structure, never for results.
5. Return the packet in the current conversation unless filing was requested. Do not assign a remote
   job, send a message, deploy or publish. Human approval stays pending unless the owner actually gave it.
