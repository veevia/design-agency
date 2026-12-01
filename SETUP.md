# Setup — any editor, any agent

**TL;DR:** Python 3.11+ and PyYAML run the whole harness; plug-ins and web apps add their own dependencies only when you add them.

## 1. Prerequisites

| Tool | Version | Why | Check |
|---|---|---|---|
| Git | 2.30+ | Repository, plug-in submodules, hooks | `git --version` |
| Python | 3.11+ | `06_Engine/` engine, harness and review | `python3 --version` |
| Node.js | 22.12+ for the complete workbench | Optional: web starters, PDG prototypes | `node --version` |
| ffmpeg | any recent | Optional: VPG smoke runs | `ffmpeg -version` |

## 2. Harness dependencies and the first review

```sh
python3 -m venv .venv
. .venv/bin/activate                         # Windows: .venv\Scripts\activate
python -m pip install -r 06_Engine/requirements.txt
python 00_Agentic-OS/agentic-os-review.py    # expect: VERDICT: PASS
```

The review recomputes every gate: contracts, decisions, skills, SOPs, catalog and discovery drift, plug-in
profiles, links, hygiene, evals and unit tests. `--fast` skips the evals and unit tests.

## 3. Install the git hooks (recommended)

```sh
bash 06_Engine/scripts/install-hooks.sh
```

`pre-commit` scans staged changes for credentials and runs the fast review, including the privacy gate;
`pre-push` runs the full review. List customer names, people and codenames you must never commit in
`.agency/denylist.txt` (ignored by git) so the gate catches them — see [RELEASING](00_README/RELEASING.md).
CI (`.github/workflows/agency-ci.yml`) runs the full review on every push and pull request.

## 4. Connect your agent

| Agent | How it picks up the OS |
|---|---|
| GitHub Copilot (VS Code, CLI, coding agent) | Reads `AGENTS.md` and `.github/copilot-instructions.md`; skills, agents and prompt files from `.github/skills`, `.github/agents`, `.github/prompts`. The workspace `.vscode/settings.json` turns off `.claude/*` discovery in VS Code so nothing is listed twice. |
| Claude Code | Reads `CLAUDE.md` (which imports `AGENTS.md`); skills, agents and slash commands from `.claude/skills`, `.claude/agents`, `.claude/commands`. |
| Codex | Reads `AGENTS.md` and generated `.agents/skills/`. Copilot/Claude agent and prompt formats are not installed as Codex agents. |
| Other agents | Point them at `AGENTS.md` and the [capability catalog](03_Agents-and-Skills/INDEX.md). |

Discovery folders hold generated symlinks. After adding or renaming a skill, agent or prompt, regenerate the
links and the capability catalog:

```sh
python3 06_Engine/scripts/agency.py sync
```

On Windows, symlinks need Developer Mode and `git config core.symlinks true`.

### Qualify host invocations

`sync --check` proves links exist, not that an editor invoked them. The
[host qualifier](06_Engine/workbench/qualify-hosts.py) prepares 20 independent cases outside the
checkout: seven each for Copilot in VS Code and CLI, four for Claude Code, and two for Codex.
They cover both sprint spellings on each host, the four Impeccable helpers on both Copilot hosts,
and an agent or prompt where advertised. Codex only advertises skills.
The default workbench exposes prompt files to VS Code under `.github/prompts/` and to Copilot CLI
through its Claude-compatible `.claude/commands/` loader.

```sh
run="$(mktemp -d)/host-check"
python3 -B 06_Engine/workbench/qualify-hosts.py prepare "$run"
python3 -B 06_Engine/workbench/qualify-hosts.py score "$run"
```

Open only the matching `copilot-vscode`, `copilot-cli`, `claude-code`, or `codex` subfolder in
that host. Use its native skill invocation, agent picker, or slash command for the name in the
case ID. Ask for the entry's exact response. Do not read the file, paste its instructions,
or let an agent use shell or file-reading tools to look up the answer. Each entry contains an
independent random token and no project data. Record only the host's actual response:

```sh
python3 -B 06_Engine/workbench/qualify-hosts.py record "$run" copilot-vscode.skill.design-sprint-toolkit --version '<editor and extension versions>'
# Paste the exact response on stdin, then send EOF.
python3 -B 06_Engine/workbench/qualify-hosts.py score "$run"
```

An unexpected response fails that case. An unavailable or skipped invocation stays in the denominator
as `unrun`. Scoring exits nonzero unless all 20 pass; preparation and file discovery alone earn no credit.
These operator-supplied responses test routing in the named host, not model quality or release approval.

### Optional Copilot CLI session guard

Nothing installs or enables this hook by default. To try it in **this checkout only**, review the
[hook](06_Engine/hooks/session_guard.py) and [template](06_Engine/hooks/copilot-session-guard.example.json).
From the repository root, copy the template only if the destination does not already exist:

```sh
mkdir -p .github/hooks
cp -n 06_Engine/hooks/copilot-session-guard.example.json .github/hooks/agency-session-guard.local.json
```

Start a new trusted Copilot CLI session and check `/env` for the hook. It observes by default:
it reports what it would ask or deny without changing permission decisions. For enforcement, start
an interactive session with `AGENCY_GUARD_MODE=enforce copilot`. It asks the **current host session**
to confirm each mutation; it never infers consent from prompt text, reuses another session's consent,
or returns `allow`. Built-in file reads and searches keep their normal host permissions.

Each participating session registers its starting folder. Direct edits overlapping another registered
folder are denied. Shell commands, patches, and other calls with unverifiable write targets are denied
while a second session is registered. This conservative rule also applies to sessions sharing a folder.
The local database under `.agency/session-guard/` stores only hashed session IDs and folder paths.
`sessionEnd` releases the registration. After an unclean exit, close all participating sessions before
removing the stale database. Remove the ignored local hook file and start a new session to opt out.

This is not a sandbox and does not protect against nonparticipating processes. Host trust, managed
policies, and [Copilot's timeout behavior](https://docs.github.com/en/copilot/reference/hooks-reference)
still apply; do not rely on it as the sole control for a release or destructive operation.

## 5. Start a project

```sh
python3 06_Engine/scripts/agency.py hub new <slug>
```

This copies `01_Project-Hubs/_template-project/` and switches `agency.yaml` to `mode: workspace`. Then set the
owner, goal and phase in the hub README and start [W1](02_Workflows/workflows/W1-understand.md).

## 6. Add plug-ins (optional)

```sh
python3 06_Engine/scripts/agency.py plugin list
python3 06_Engine/scripts/agency.py plugin add fde-design-toolkit             # or --edition full
python3 06_Engine/scripts/agency.py plugin add prototype-design --with-companions   # PDG + the skills it binds
python3 06_Engine/scripts/agency.py plugin add video-production --with-companions   # VPG + the skills it binds
```

`--with-companions` first adds the plug-ins that supply the skills an engine's graph binds, including the FDE
toolkit's full edition (it needs repository access).

Engines need their own Python packages; see [PLUGINS](00_README/PLUGINS.md#interpreters-for-engines).
When you clone a repository that already has plug-ins, run `plugin add <name>` (or
`git submodule update --init`) to check them out.

### Install or refresh the full public FDE workbench

Start with a clone made without `--recurse-submodules`. The installer initializes empty registered
mounts at their pinned commits using only the selected paths. It can reuse a matching sparse checkout;
it stops rather than replacing local files, a different pin, or a cached, deinitialized submodule.

To provision or refresh every pinned public plug-in (13 submodules), Python engine/MCP package (`.venv` + Playwright Chromium), and Node library/starter (`component-library`, `fde-resources`, `next-tailwind`, `fde-map-vite`, `local-map`) directly in a checkout:

```sh
python3 -m venv .venv
. .venv/bin/activate                         # Windows: .venv\Scripts\activate
python -m pip install -r 06_Engine/requirements.txt
python 06_Engine/scripts/install-workbench.py --install
python 06_Engine/scripts/agency.py status
```

Use Python 3.11+ and Node 22.12+; the film smoke also needs `ffmpeg`/`ffprobe` on `PATH`. The installer uses the active checkout's `.venv`, sparse public submodules at [exact commits](06_Engine/workbench/public-pins.json), locked Node packages, and a local Chromium install in `.agency/browsers`. It does not configure global hooks, connect tenant accounts, commit, or push. See the [white-label FDE workbench guide](00_README/FDE-WORKBENCH.md) for capability boundaries.

### Verify the synthetic starters and component library

After activating `.venv`:

```sh
npm --prefix 05_Library/component-library run verify:catalog
npm --prefix 05_Library/component-library run build
npm --prefix 05_Library/_starters/fde-map-vite run check
npm --prefix 05_Library/_starters/next-tailwind run lint
npm --prefix 05_Library/_starters/next-tailwind run build
```

To capture a live browser receipt against `next-tailwind`, run `npm --prefix 05_Library/_starters/next-tailwind run start -- --hostname 127.0.0.1 --port 3000` and in a second terminal run:

```sh
PLAYWRIGHT_BROWSERS_PATH="$PWD/.agency/browsers" .venv/bin/python 06_Engine/workbench/check-sample.py --port 3000
```

## 7. Web apps (optional)

```sh
rsync -a --exclude=node_modules --exclude=.next 05_Library/_starters/next-tailwind/ 01_Project-Hubs/<slug>/03_build/web/
cd 01_Project-Hubs/<slug>/03_build/web && npm ci && npm run dev
```

See the [starter guide](05_Library/_starters/README.md).

## You're ready

Read [AGENTS.md](AGENTS.md) and the [operating guide](00_Agentic-OS/README.md), then work through
[.github/SETUP-CHECKLIST.md](.github/SETUP-CHECKLIST.md) to confirm everything.
