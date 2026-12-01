---
name: security-and-hardening
title: Harden a change against OWASP and privacy risks
status: stable
description: Hardens a change against OWASP Top 10 and OWASP LLM Top 10 risks using three-tier trust boundaries, secrets management, input validation, and the invariant that model output is untrusted (never flows into eval, SQL, shell, or innerHTML) — plus an SSRF allowlist for source ingestion and GDPR data-subject discipline (public sources only, no special-category data, honour erasure), which is critical for a stakeholder-cartography feature. Use when a change touches auth, user or model input, external fetches, secrets, or personal data and must be hardened before merge. De-identified.
metadata:
  phase: Validate
  duration: 30-90 min
  title: Harden a change against OWASP and privacy risks
  status: stable
  kind: module
  single_responsibility: Harden a change against OWASP and privacy risks.
  when_to_load:
  - A change touches auth, user input, model output, external fetches, secrets, or personal data
  - A feature ingests external sources or builds a stakeholder/contact map and must clear privacy review
  done_when:
  - OWASP Top 10 and LLM Top 10 surfaces are checked and trust boundaries are explicit
  - Model output is treated as untrusted, SSRF is allowlisted, and GDPR rights are honoured
  subagent:
    dispatch_as: security-hardening-subagent
    reads: a change touching a trust boundary + its data-flow + the source/ingestion config
    emits: a hardening review with OWASP/LLM/GDPR findings + a block/approve verdict
    handoff_to: code-review-and-quality
---

# Security And Hardening

**TL;DR:** Harden a change against OWASP Top 10, OWASP LLM Top 10, and GDPR — three-tier trust boundaries, secrets hygiene, input validation, untrusted model output, SSRF allowlist, and data-subject rights — and block merge if any tier-crossing is unguarded.

## Overview

Hardens a change at the boundary where untrusted data enters the system — user input, model output,
external fetches — against OWASP, the LLM Top 10, and GDPR. It matters because an agentic product has two
injection surfaces, not one: the classic web surface and the model, whose confident output is the new
untrusted input that must never reach eval, SQL, a shell, or innerHTML.

## When to use

- A change touches auth, user input, model output, external fetches, secrets, or personal data.
- A feature ingests external sources or builds a stakeholder/contact map that must clear privacy review.

## When NOT to use

- The change has no trust-boundary contact — a pure refactor is `code-simplification`.
- You are measuring speed, not safety — that is `performance-optimization`.
- You are reviewing visual quality — that is `design-review`.

## Method (steps)

1. **Draw the three-tier trust boundary (H1).** Tier 0 = trusted (your code/config), Tier 1 = semi-trusted
   (authenticated user input), Tier 2 = untrusted (anonymous input, external sources, AND model output).
   *If data crosses from Tier 2 toward Tier 0 without validation, that crossing is the vulnerability —
   name it.*
2. **Treat model output as untrusted (H4) `[GATE]`.** Model output is Tier 2: it must never flow into
   `eval`, a SQL string, a shell command, or `innerHTML` without escaping/parameterisation. *When an agent
   recommendation drives an action, the action is parameterised and human-gated — never string-built.*
3. **Validate input and manage secrets (H2).** Allowlist-validate every Tier-1/Tier-2 input; confirm no
   secret is hard-coded, logged, or sent to the model — secrets come from the vault/env, never the diff.
4. **Allowlist SSRF for source ingestion (H8).** Any server-side fetch of an external source resolves
   against an explicit host allowlist; *if a fetch target is user- or model-supplied, deny it unless the
   resolved host is on the allowlist* (block internal IPs and metadata endpoints).
5. **Honour GDPR for cartography (H11).** For a stakeholder/contact map: public sources only, no
   special-category data (health, beliefs, etc.), a documented lawful basis, and a working erasure path.
  Emit the hardening review; block merge on any open Critical. Every block names the accountable
  **security or privacy owner**, required remediation, and re-review condition. An ownerless block is
  not actionable and cannot clear the gate.
6. **Evidence-grade every threat (≥3) `[GATE]`.** Tag each finding with its honest epistemic state —
   `[observed]` (you saw the sink, the missing allowlist, or the scan result in the diff/run),
   `[reported]` (an OWASP / LLM-Top-10 mapping, a CVE, or a scanner states it), or `[assumed]` (a
   threat-model premise not yet proven, e.g. "fetched content is adversarial"). A hardening review
   carries **at least three** tagged threats with the Critical/Important severity counts given as
   numbers; an un-graded "looks risky" is not a finding.

## Heuristics

- **H4 model-output-untrusted `[GATE]`** — model output is Tier 2; never into eval/SQL/shell/innerHTML unescaped.
- **H1 three-tier-boundary** — every Tier-2→Tier-0 crossing is validated or it is the vulnerability.
- **H8 SSRF-allowlist** — server-side fetches resolve against an explicit host allowlist; deny by default.
- **H11 data-subject-rights** — public sources, no special-category data, lawful basis, erasure honoured.

## HITL configuration

- **Human role:** the security reviewer (the approver). **Decides:** records the block/approve verdict and
  owns any risk-accepted exception. **Agent role:** runs the OWASP/LLM/GDPR pass and **recommends**
  block/approve with named findings; the human commits. **Override / default autonomy:** default =
  scan-and-recommend (level 1); a human may risk-accept a non-Critical finding with a logged rationale and
  expiry, but a Critical (unescaped model output, SSRF hole, special-category data) cannot be overridden.

## Worked example

On a CPG / food-&-beverage operator's agentic platform, the stakeholder-cartography feature ingested
external profiles. Review found **3 Critical** issues: (1) a model-suggested URL was fetched server-side
with no allowlist — SSRF; (2) the agent's extracted summary was concatenated into a SQL `LIKE` clause —
injection via model output; (3) one source carried special-category (health) data with no lawful basis.
Trust-boundary map showed all three as unguarded Tier-2→Tier-0 crossings. Verdict 🔴 block: add an SSRF
host allowlist, parameterise the query, drop special-category sources, and wire an erasure path. Re-review: 🟢.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "The model output is just text, it's safe to use directly" | Model output is Tier-2 untrusted input; concatenated into SQL, a shell, eval, or innerHTML it is a confident injection vector. |
| "It's an internal tool, SSRF doesn't matter" | Internal tools reach internal hosts and metadata endpoints, which is exactly what an SSRF allowlist exists to deny. |
| "The sources are public, so GDPR doesn't apply" | Public source does not mean lawful processing; you still need a lawful basis, no special-category data, and a working erasure path. |
| "We'll add input validation later" | An unvalidated Tier-2→Tier-0 crossing is the vulnerability the moment it ships; validate at the boundary, not in a follow-up. |
| "Secrets in the env file are fine in the diff" | A secret in the diff is a secret in git history forever; load from a vault/env and keep it out of the change entirely. |

## Red Flags

- Model output concatenated into a SQL string, shell command, eval, or innerHTML
- A server-side fetch whose host is user- or model-supplied with no allowlist
- A hard-coded API key, token, or password anywhere in the diff
- Special-category personal data (health, beliefs, biometrics) in a "public sources only" feature
- A trust-boundary diagram missing, so no Tier-2→Tier-0 crossing is named

## Verification

- [ ] No model output reaches eval/SQL/shell/innerHTML unescaped (grep the diff for the sink patterns)
- [ ] Every server-side fetch resolves against a host allowlist that blocks internal IPs (test one denied host)
- [ ] No secret in the diff — a secrets scan returns 0 hits (paste the scanner output)
- [ ] Every Tier-2 input is allowlist-validated at the boundary (the trust-boundary map names each crossing)
- [ ] The cartography feature has a lawful basis, no special-category data, and an erasure path that runs
- [ ] Every threat is evidence-graded — ≥3 `[observed]` / `[reported]` / `[assumed]` tags, with the
      Critical/Important severity counts given as numbers
- [ ] Every blocked verdict names the security/privacy owner, remediation, and re-review condition

## Output format

```markdown
## Hardening review — <change>
- Trust boundary: Tier-2→Tier-0 crossings <named + guarded/unguarded>
- OWASP Top 10: <findings>  ·  LLM Top 10: <prompt-injection / output-handling findings>
- Model output: untrusted, sinks checked <eval/SQL/shell/innerHTML>
- SSRF: fetch allowlist <present/absent>, internal-IP block <yes/no>
- Secrets: scan <0 hits / N hits>
- GDPR: public-only <y/n> · special-category <none/FOUND> · erasure <works/missing>
- Findings: Critical <n> · Important <n>  ·  Verdict: 🟢/🟡/🔴
- Gate owner: <security/privacy owner> · remediation: <exact fix> · re-review: <condition>
```

## Micro-decisions

- **Where the boundary sits** — model output is always Tier-2, even when the model is "ours". `[observed]`
- **Allowlist vs blocklist** — allowlist hosts for SSRF; a blocklist always misses a bypass. `[reported]`
- **Lawful basis for cartography** — legitimate-interest vs consent, decided per source. `[assumed: legal-review]`

## Failure modes

- **Trusted model output.** Treating the agent's text as safe — classify it Tier-2 and never let it reach
  eval/SQL/shell/innerHTML without escaping or parameterisation.
- **Open SSRF.** Fetching a model- or user-supplied URL — resolve every server-side fetch against a host
  allowlist and block internal IPs and metadata endpoints.
- **Privacy blind spot.** Ingesting special-category or non-public data — restrict to public sources with
  a lawful basis and wire a working erasure path before merge.
- **Secrets in the diff.** Hard-coding a key — load secrets from a vault/env and scan the diff to keep
  them out of git history.

## Eval signals

The gate **kills** the merge on any Critical (unescaped model output, SSRF hole, special-category data);
the secrets scan must return **0 hits**, and a stakeholder-cartography feature with no working erasure
path **fails** privacy review regardless of the OWASP score.

## Related skills

- code-review-and-quality — flags obvious security holes; this skill owns the deep pass
- agentic-eval-harness — gates the model output stream this skill classifies as untrusted
- code-simplification — removes attack surface once a change is hardened
- **Framework:** traffic-light — a Critical security finding is a 🔴 block with a named trigger to clear it
- **Template:** `../../references/templates/2-3-Design_PRD.template.md` — the data-flow and trust boundaries the PRD scopes
- **Library:** `optional companion skill: house-principles` — "evidence > opinion" — a scan, not a gut feel, clears a finding
