---
name: measurement-checklist
title: Verify seven benchmark items before reporting a non-Web-Vital number
description: "Validate any non-Web-Vital duration, latency, throughput, memory footprint, bundle size, or build-time delta against a seven-item checklist before calling it a speedup or regression. Use before reporting CLI, Python, build, query, or artifact performance numbers."
status: stable
contract-exempt: "measurement-discipline recipe skill — audits benchmark execution and reporting rather than static hub files"
when_to_load:
  - Reporting a build time, CLI latency, throughput, memory figure, bundle size, or speedup delta
  - Evaluating whether an optimization loop actually improved performance versus hitting warm caches or fast errors
applies-to: performance claims, benchmark deltas, bundle/artifact budgets, optimization loops
done_when:
  - All seven checklist items (limiter, config parity, physical ceiling, error count, >=5 alternating trials, end-to-end share, and proof real work ran) are recorded, or the number is labeled unproven
  - Single-sample timings are never reported as verified speedups
---

# Measurement Checklist

**TL;DR:** Before calling any non-Web-Vital number a speedup, regression, or budget pass, record seven facts — including error count and at least 5 alternating runs — or label the number `unproven`.

## When to use

- Reporting script, API, query, test-suite, or build timing improvements.
- Recording artifact/bundle size or memory deltas in an optimization loop (`goal-harness`).
- (For browser LCP/INP/CLS, use Lighthouse / browser performance traces instead.)

## Steps

Record all seven items alongside the number:

1. **Limiter:** CPU, disk I/O, network, lock contention, or external process startup?
2. **Configuration parity:** Same flags, input size, Python/Node version, and optimization mode on baseline and candidate?
3. **Physical ceiling:** What is the theoretical minimum work (bytes read, files parsed)?
4. **Error count:** Confirm `0` silent errors — failing fast in 2 ms is not a 100x speedup.
5. **Alternating trials:** Run `baseline, candidate` alternating at least 5 times (`n >= 5`) and report median + range to defeat thermal/cache drift.
6. **End-to-end share:** What fraction of the user's total workflow does this step represent?
7. **Proof work ran:** Quote one output count (rows processed, files checked, bytes emitted) proving both arms did identical work.

If any item cannot be collected, report the raw observation with `result: unproven`.

## Output format

```yaml
measurement_checklist:
  metric: "<what was timed or sized>"
  result: proven              # or unproven
  trials: 5
  baseline_median: "<value + unit>"
  candidate_median: "<value + unit>"
  error_count: 0
  work_proof: "<exact count output>"
  limiter: "<cpu|io|startup|network>"
  end_to_end_share: "<% or context>"
```

## Watch-outs

- **Warm-cache illusion:** running baseline once (cold) and candidate once (warm OS file cache). Alternate runs.
- **Adjectives without numbers** violate `extreme-clarity`.

## See also

- `extreme-clarity` · `goal-harness` · `change-proof` · `safety-fact`
