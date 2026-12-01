---
name: work-journal
title: Offload multi-step task state to a resumable on-disk journal
description: "Maintain bounded, runtime-neutral task state on disk (context, plan, notes, append-only step receipts, and SHA-256 resume JSON) so any agent runtime can resume after interruption without replaying chat transcripts. Use when a task has five or more steps, spans sessions or runtimes, or is research-heavy."
status: stable
narrative: 00_Agentic-OS/decisions/l1-knowledge-and-context.md
contract-exempt: "tooling-runner skill — validated by scripts/journal_init.py --check over run directories rather than static hub regex lints"
when_to_load:
  - A task has five or more steps, is research-heavy, or risks filling the context window
  - Resuming interrupted work across Copilot, Claude Code, Codex, or a human handoff
  - Recording step-by-step verification receipts inside a hub or 00_Agentic-OS/_runs/
applies-to: long-horizon tasks, cross-runtime handoff, L1 checkpointing, crash recovery
done_when:
  - scripts/journal_init.py --check <run-dir> exits 0 (GREEN)
  - Every completed step in _state.json has a matching verification block in 04_CHANGES.md
  - --resume-json emits a valid bounded checkpoint reconciled against current files on disk
---

# Work Journal

**TL;DR:** Offload 5+ step task state to five small files on disk so any runtime resumes from verified file hashes and step receipts instead of replaying a long chat.

## When to use

- Tasks with 5+ steps, multi-hub audits, or interrupted sessions ([L1 contract](../../../00_Agentic-OS/decisions/l1-knowledge-and-context.md)).
- Handing active work between GitHub Copilot, Claude Code, Codex, and human reviewers.

## Steps

1. **Initialize** the run folder (inside `<hub>/_runs/<date>-<slug>/` or `00_Agentic-OS/_runs/<date>-<slug>/`):
   ```sh
   python3 03_Agents-and-Skills/Skills/work-journal/scripts/journal_init.py \
     --dir 00_Agentic-OS/_runs/2026-11-30-example --goal "Deliver verified slice X"
   ```
2. **Keep each file single-purpose**:
   - `01_CONTEXT.md` — scope, permissions, and protected files.
   - `02_PLAN.md` — `## Status` resume block + ordered checklist.
   - `03_NOTES.md` — evidence-tagged working notes.
   - `04_CHANGES.md` — append-only proof (command + output) for each completed step.
   - `_state.json` — machine-readable step pointer, changed files, and blockers.
3. **Verify before handoff or pause**:
   ```sh
   python3 03_Agents-and-Skills/Skills/work-journal/scripts/journal_init.py --check <run-dir>
   python3 03_Agents-and-Skills/Skills/work-journal/scripts/journal_init.py --resume-json <run-dir>
   ```
4. **Reconcile on resume**: compare `_state.json` against `git status` and actual files on disk before continuing; never redo a step whose receipt already holds.

## Watch-outs

- **Scaffolding journals for 1–2 step tasks** wastes tokens; L1 reserves checkpoints for substantial work.
- **Marking a step complete without an entry in `04_CHANGES.md`** fails `--check`.

## See also

- Validator: [`scripts/journal_init.py`](scripts/journal_init.py)
- `goal-harness` · `evidence-tagging` · Prompt: [`/session-snapshot`](../../../02_Workflows/prompts/session-snapshot.prompt.md)
