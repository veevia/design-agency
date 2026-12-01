---
source-kind: doc
captured: 2026-10-02
project: synthetic-field-ops
tenant: internal
synthetic-reference: true
evidence-default: reported
---

# Synthetic Queue Telemetry Extract — 14-Shift Sample

**TL;DR:** Fourteen synthetic shifts show a 42-minute median triage time, 71% score override rate, and 64% parts-related reassignments.

*Synthetic AI-output reference. Invented dataset for demonstrating quantitative evidence-tagging.*

| Metric (14 synthetic morning shifts) | Median | P90 | Notes |
|---|---|---|---|
| Overnight requests awaiting 06:30 triage | 38 | 49 | 21% lack confirmed contract tier |
| Triage completion time (all overnight items) | 42 min | 58 min | Measured from first ticket open to last crew assignment |
| Reassigned dispatches per week | 5.5 | 9.0 | 64% caused by parts-stock mismatch between ledger and depot shelf |
| Existing legacy urgency-score override rate | 71% | 82% | Dispatchers override or re-verify opaque numeric scores |
