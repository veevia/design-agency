---
name: team
title: Route multi-seat FDE work by work type with reviewer lockout
description: "Classify an FDE request into solo, review, insight, change, prototype, or film, dispatch the minimal specialist agent wave, log dispatches and verdicts with reviewer lockout, and stop at human gates. Use when the team agent coordinates multiple specialists, when a request spans research, design, build, and QA, or when auditing a team run board."
status: stable
contract-exempt: "orchestration-runner skill — manages multi-seat run boards via scripts/team_run.py rather than static hub regex lints"
when_to_load:
  - The team lead agent receives a multi-discipline FDE request
  - Coordinating authoring seats alongside an independent critic and qa-engineer gate
  - Checking or resuming a multi-seat run board in _runs/team/
applies-to: multi-agent orchestration, Squad waves, reviewer lockout, FDE delivery routing
done_when:
  - Request is classified into one work type (solo, review, insight, change, prototype, or film) with minimal seats
  - Authoring seats never self-approve their own review verdict (enforced by scripts/team_run.py verdict)
  - scripts/team_run.py check <run-dir> reports GREEN with zero open rejections and human gates respected
loads: [evidence-tagging]
---

# Team (Squad Orchestration)

**TL;DR:** Classify the request into one work type, dispatch only the seats that type needs, enforce reviewer lockout with `team_run.py`, and return one merged evidence verdict.

## When to use

- Multi-discipline FDE work spanning synthesis, UX/design systems, prototype/map/diagram/3D build, and browser QA.
- Independent review waves where authoring and critique must stay separated.

## Steps

1. **Classify the work type** using [`references/REFERENCE.md`](references/REFERENCE.md): `solo`, `review`, `insight`, `change`, `prototype`, or `film`. If one specialist handles it cleanly, choose `solo` and skip multi-seat overhead.
2. **Initialize the run board** for multi-seat runs:
   ```sh
   python3 03_Agents-and-Skills/Skills/team/scripts/team_run.py init \
     <hub>/_runs/team/<run-id> --work-type prototype --goal "<outcome>" \
     --seats experience-designer design-system-lead prototype-engineer qa-engineer critic
   ```
3. **Brief & dispatch each seat**: give each seat its bounded input paths, governing `DESIGN.md` / PRD, and required proof skill; log with `team_run.py dispatch`.
4. **Enforce independent review lockout**: record `critic` and `qa-engineer` verdicts via `team_run.py verdict` (`--reviewer` must never equal `--author`).
5. **Verify completion**: run `python3 03_Agents-and-Skills/Skills/team/scripts/team_run.py check <run-dir>` and stop at any human approval gate.

## Watch-outs

- **Over-dispatching:** spinning up 6 agents for a 20-line fix wastes context; use `solo`.
- **Self-certification:** letting `prototype-engineer` certify its own UX/accessibility gate without `qa-engineer` / `critic`.

## See also

- Reference: [`references/REFERENCE.md`](references/REFERENCE.md) · Ledger CLI: [`scripts/team_run.py`](scripts/team_run.py)
- Agent: [`team`](../../../03_Agents-and-Skills/Agents/team.agent.md) · Fleet guide: [`03_Agents-and-Skills/README.md`](../../../03_Agents-and-Skills/README.md)
