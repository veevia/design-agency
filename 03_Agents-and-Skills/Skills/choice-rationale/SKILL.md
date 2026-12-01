---
name: choice-rationale
title: Recover why a rule or code path exists from git history before writing ADRs
description: "Recover historical rationale for an undocumented rule, constraint, or code path from git log, git blame, and pull-request reviews without writing filler ADRs. Use when a constraint or behavior has no decision record and someone asks why it was built this way, or before drafting a W5 decision proposal."
status: stable
contract-exempt: "read-only git archaeology skill — inspects repository history and emits cited provenance blocks rather than mutating hub files"
when_to_load:
  - A rule, guard, or code path has no ADR and someone asks why it exists
  - Recovering commit history, git blame, and PR discussion before proposing a W5 change
  - Distinguishing intentional load-bearing constraints from accidental legacy code
applies-to: git blame archaeology, legacy constraints, pre-ADR discovery, W5 preparation
done_when:
  - Existing decision records in 00_Agentic-OS/decisions/ and the hub's decisions/ folders were checked first
  - Every recovered fact cites a commit SHA or PR review comment with observed or reported tagging
  - Unanswered history is reported plainly as not-found or assumed rather than papered over with an unrequested ADR
---

# Choice Rationale

**TL;DR:** Check existing decision records first, trace git blame and commit/PR messages for primary provenance, tag inferences `assumed`, and report silent history as `not-found` instead of inventing rationale.

## When to use

- Before removing or refactoring an unfamiliar guard ("Chesterton's fence").
- When someone asks "why does this check or configuration work this way?"
- As the read-only discovery step before [W5 — Decide](../../../02_Workflows/workflows/W5-decide.md).

## Steps

1. **Search existing decisions**: check [`AUTHORITIES.md`](../../../AUTHORITIES.md), `00_Agentic-OS/decisions/`, and the hub's `decisions/` folders so documented rationale is reused.
2. **Trace primary history**: run `git --no-pager log -S "<symbol>" -p` or `git --no-pager blame -L <start>,<end> <path>` to find the introducing commit SHA, date, and message.
3. **Separate fact from inference**: commit messages and review comments by the author are `observed` or `reported` (with SHA citation); your hypothesis about unstated trade-offs is `assumed`.
4. **Stop read-only**: return the archaeology block; author a new typed decision record only when W5 requires one.

## Output format

```yaml
choice_rationale:
  result: found               # or not-found
  citations:
    - sha: "<commit-sha>"
      summary: "<what the commit/PR stated> [observed | git:<sha>]"
  inferences:
    - "<unstated trade-off> [assumed]"
  unanswered:
    - "<what history does not record>"
```

## Watch-outs

- **Inventing consensus** ("the team decided X for performance") when the commit message only says `fix lint`.
- **Writing filler ADRs** to document old code nobody is changing (`decision-capture`).

## See also

- `decision-capture` · `traffic-light-decisions` · `evidence-tagging`
- Workflow: [W5 — Decide](../../../02_Workflows/workflows/W5-decide.md)
