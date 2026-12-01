---
type: entity
title: "Relay Triage Console (Synthetic Entity)"
slug: triage-console
evidence-default: observed
sources: [../sources/2026-10-02-queue-telemetry-doc.md, ../sources/2026-10-03-ops-handoff-channel.md]
---

# Relay Triage Console

**TL;DR:** Existing dispatch queue interface whose opaque urgency score suffers a 71% manual override rate due to 4-hour depot inventory lag.

## System constraints

- Displays ticket text and a bare 0–100 urgency integer without citing matching contract or inventory records [observed | 2026-10-01-dispatch-interview-call]
- Upstream depot parts inventory syncs on a 4-hour batch window, creating stale counts after night-shift repairs [reported | 2026-10-03-ops-handoff-channel]
- 71% of scored tickets are manually re-verified or overridden before crew assignment [observed | 2026-10-02-queue-telemetry-doc]
