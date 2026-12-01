---
name: office-hours
title: Interrogate a plan or product direction before committing build hours
description: "Run a structured seven-question office-hours interrogation of a proposed direction, PRD, or build plan — Why this? Why now? Who specifically hurts? What has to be true? What kills it? What is the cheapest test? What are we NOT building? — closing with a Traffic Light verdict. Use before committing engineering or sprint hours to a direction, kicking off a /goal loop, or stress-testing a stakeholder solution request."
status: stable
narrative: 00_README/_frameworks/design-thinking-loop.md
contract-exempt: "design-method knowledge skill — a structured pre-build interrogation ritual, not a file-linting contract"
when_to_load:
  - About to commit engineering or design hours to a build approach and want it pressure-tested first
  - Choosing among plausible product directions before locking a PRD or /goal rubric
  - A stakeholder asks for a feature/agent/dashboard before the underlying bet is tested
applies-to: direction review, pre-build go/no-go, PRD stress-testing, /goal kickoff
done_when:
  - The proposed direction is stated in one repeat-back sentence (<=25 words)
  - All seven office-hours questions are answered on the record with observed, reported, or assumed tags
  - The single riskiest assumption is named alongside its cheapest falsifying test
  - A specific kill-condition and a Traffic Light (🟢, 🟡 with trigger + expiry, or 🔴 with unblock owner) close the session
---

# Office Hours

**TL;DR:** Spend 15 minutes grilling a direction across seven unforgiving questions before spending days building the wrong cathedral — close with the riskiest assumption, its kill condition, and a Traffic Light.

## When to use

- Between `problem-framing` (Understand) and locking a PRD/build slice (Design → Build).
- Before launching an unattended `/optimize-loop` or multi-seat prototype build.
- Whenever a pitch sounds fluent but nobody has named what would prove it wrong.

## Steps

Answer all seven questions plainly, tagging every factual claim (`evidence-tagging`):

1. **One-sentence bet:** What exact change are we making, and what measurable user behavior proves it worked? (`extreme-clarity`)
2. **Why this, not the status quo?** What concrete workaround do people use today, and why isn't a 10% fix to that workaround enough?
3. **Who hurts first and how often?** Name the specific role, workflow moment, and quantified frequency (`observed` vs `assumed`).
4. **Why now?** What changed in data, constraints, or capability that makes this viable today?
5. **What has to be true?** List the load-bearing assumptions and circle the **single riskiest one** (`assumption-mapping`).
6. **What kills it?** State the exact metric or user reaction in testing that will make us stop or pivot.
7. **Cheapest test + scope-out:** What is the smallest slice that tests #5 this week, and what three tempting features are explicitly out of scope?

Close with one **Traffic Light** (`traffic-light-decisions`):
- 🟢 **Proceed** — evidence grounds #3 and the slice tests #5 directly.
- 🟡 **Proceed on condition** — names the trigger test and expiry date.
- 🔴 **Hold / Go wider** — names the missing evidence and unblock owner (`go-wider`).

## Output format

```markdown
# Office Hours — <Direction Name>

**TL;DR:** <Verdict + one-sentence bet and its gating condition>.

| # | Question | Grounded answer |
|---|---|---|
| 1 | Bet | … |
| … | … | … |
| 6 | Kill condition | … |
| 7 | Cheapest test & non-goals | … |

**Verdict:** 🟡 — Trigger: <test> · Expiry: YYYY-MM-DD · Owner: <name>
```

## Watch-outs

- **Polite softballs.** Office hours fail if the agent flatters a weak bet instead of naming the hole.
- **Solution nouns masquerading as user pain** ("users need an AI orchestrator").

## See also

- `problem-framing` · `assumption-mapping` · `house-principles` · `drift-check` · `traffic-light-decisions`
- Framework: [`00_README/_frameworks/design-thinking-loop.md`](../../../00_README/_frameworks/design-thinking-loop.md)
