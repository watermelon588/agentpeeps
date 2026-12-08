---
name: agentpeeps
description: Set up, start, stop, customize, or check Agent Peeps — the free, local floating sticker overlay, CLI/terminal viewer (agentpeeps npm package), and VS Code/Cursor/Windsurf/Antigravity extension (agentpeepsx.agentpeeps) showing what AI coding agents and subagents are doing live. Use when the user says "set up agentpeeps", "start/stop agentpeeps", "stickers on/off", "pause the stickers", "change agent sticker", "install agentpeeps vscode extension", "is agentpeeps running", or "remove agentpeeps".
---

# Agent Peeps

Agent Peeps puts a small live sticker on screen for every AI coding agent session (Claude Code, Codex, GitHub Copilot, and Antigravity) and smaller stickers for their subagents. Everything runs 100% locally via the agents' own hooks writing to `~/.agent-presence/events.jsonl` — no account, no server, no telemetry.

It consists of two free, MIT-licensed parts that share `~/.agent-presence/`:
1. **npm package (`agentpeeps`)**: Hook installer, Electron floating sticker overlay + Control Room UI, sticker packs, and live terminal viewer (`watch` / `show`). Needs Node.js 18+.
2. **IDE extension (`agentpeepsx.agentpeeps`)**: Shows live Explorer file badges (`🅒`, `🅧`, `🅟`, `🅐`, `🅔`) and an **Agents** sidebar view inside VS Code, Cursor, Windsurf, and Antigravity.

Setup is **one time**. After `init`, the floating stickers start automatically whenever the user opens a session or sends a prompt. Never re-run `init` just to "start" the overlay.

## 1. Set up the npm package & hooks (only if not already set up)

1. **Check first.** It's already set up if `~/.claude/settings.json`, `~/.codex/hooks.json`, `~/.copilot/hooks/agent-presence.json`, or `~/.gemini/config/hooks.json` (`"agent-presence"` key) already invokes `agentpeeps ... emit`. If so, skip to step 3.
2. **Install hooks and the permanent local copy:**
   ```bash
   npx -y agentpeeps init
   ```
   - Automatically detects installed agents (Claude Code, Codex, Copilot, Antigravity), backs up modified files as `*.bak-agent-presence`, writes non-blocking hooks, and installs a permanent copy in `~/.agent-presence/app` so hooks keep working after `npx` clears its cache.
   - To target specific agents only: `npx -y agentpeeps init claude codex`
   - Prefer a global install? Run `npm i -g agentpeeps` then `agentpeeps init`.
3. **Make sure the floating stickers are running.** `init` starts the overlay and downloads Electron once (can take a minute on first run). If it isn't running afterward, run `overlay` (see "Running the CLI" below).
4. **Save this skill for future sessions** (if missing for your agent): `init` installs this file to `~/.claude/skills/agentpeeps/SKILL.md` (Claude Code) and `~/.agents/skills/agentpeeps/SKILL.md` (Codex). If missing for the active agent, save this file there.
5. **Offer / set up the VS Code / IDE extension** (optional, if the user uses VS Code, Cursor, Windsurf, or Antigravity): see Section 2 below.
6. **Tell the user** in two or three concise lines: which agents got hooks, that the stickers (and/or extension) are ready, and any manual step still required:
   - **Codex:** open `/hooks` in Codex once and trust the Agent Peeps hooks.
   - **Copilot / Antigravity:** restart them so they load the new hook files.
   - From now on they can say "stop agentpeeps", "start agentpeeps", or "change Claude's sticker" directly in chat.

## 2. Set up the VS Code / Cursor / Windsurf / Antigravity extension

The extension (`agentpeepsx.agentpeeps`) reads the same `~/.agent-presence/events.jsonl` log written by the hooks (and `~/.agent-presence/config.json` for custom stickers/names), so `agentpeeps init` must be run for events to appear.

- **VS Code (CLI):** `code --install-extension agentpeepsx.agentpeeps`
- **Cursor (CLI):** `cursor --install-extension agentpeepsx.agentpeeps`
- **Windsurf / Antigravity / UI:** Open the Extensions view (`Ctrl+Shift+X` / `Cmd+Shift+X`), search **Agent Peeps** (`agentpeepsx.agentpeeps`, published on VS Code Marketplace and Open VSX), and click Install.
- **What it adds:** Colored Explorer file badges per agent/subagent and an **Agents** tree view in the Explorer sidebar showing active agents, subagents, and recently touched files.
- **Settings** (in editor `settings.json`):
  - `agentPresence.badges`: map of badge strings (1–2 chars or emoji), e.g. `{"claude": "🅒", "codex": "🅧", "Explore": "🔍"}`
  - `agentPresence.recentSeconds`: seconds a file badge stays after an agent stops touching it (default `90`)

For theme color IDs and details, see `references/vscode-extension.md`.

## 3. Running the CLI (`agentpeeps` npm package)

Use the first form that works on the user's machine:
1. `agentpeeps <command>` (if installed globally via `npm i -g agentpeeps`)
2. `node "$HOME/.agent-presence/app/node_modules/agentpeeps/cli.js" <command>`
   - PowerShell: `node "$env:USERPROFILE\.agent-presence\app\node_modules\agentpeeps\cli.js" <command>`
3. `npx -y agentpeeps <command>`

## 4. Day-to-day commands

| User wants | Action |
|---|---|
| Start / show floating stickers | `overlay` |
| Stop for now (restarts on next new session) | `overlay --quit` |
| Stop until turned back on | Set `"autostart": false` in `~/.agent-presence/config.json`, then `overlay --quit` |
| Turn automatic start back on | Set `"autostart": true` in `~/.agent-presence/config.json`, then `overlay` |
| Check if overlay is running | Read PID in `~/.agent-presence/overlay.pid` and verify the process is alive. Never run `overlay` just to check, because that starts it. |
| Open Control Room UI (no token cost) | `control` (or `control claude` / `control helpers` — or press `Ctrl+Alt+Shift+C` / click tray icon) |
| List or assign sticker packs | `packs` to list packs; `set <target> <pack\|image\|default>` (e.g. `set claude capybaras`, `set helpers robots`, `set model:opus cats`) |
| Preview terminal pixel stickers | `show [pack\|agent\|all] [--once]` |
| Live terminal dashboard | `watch` |
| Remove hooks and skill completely | `uninstall` (restores or keeps original hooks; backups saved as `*.bak-agent-presence`) |

For the full CLI reference, all 15+ bundled free sticker packs, `config.json` keys, global keyboard shortcuts, and `events.jsonl` schema, see `references/npm-cli-and-config.md`.

## 5. Rules

- Edit `~/.agent-presence/config.json` by parsing existing JSON, merging changes, and rewriting it cleanly; keep all existing keys. Overlay and VS Code apply edits live without restarting.
- Sticker image paths in `config.json` must point inside `~/.agent-presence/` (e.g. `stickers/` or `app`) or a permanent user folder — never inside a temporary `_npx` cache path.
- Never edit agent hook files (`~/.claude/settings.json`, `~/.codex/hooks.json`, etc.) by hand; always use `agentpeeps init` and `agentpeeps uninstall`.
- After performing an action, report the outcome in one clear line (started / stopped / already running / set up / updated).

Docs: https://www.agentpeeps.space/docs.html · Source: https://github.com/watermelon588/agentpeeps
