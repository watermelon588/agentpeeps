# Agent Peeps VS Code / Editor Extension Reference

Extension ID: `agentpeepsx.agentpeeps` (free, MIT license).
Supported editors: **VS Code** (`^1.90.0`, via VS Code Marketplace) and **Cursor**, **Windsurf**, **Antigravity** (via Open VSX Registry).

## What It Provides

1. **Explorer File Badges & Folder Highlighting**
   - Shows a solid-circle initial badge next to files actively being read or edited by an agent, and propagates the color up parent folders:
     - `🅒` Claude Code
     - `🅧` Codex
     - `🅟` GitHub Copilot
     - `🅐` Antigravity
     - Subagents default to the first letter of their type (e.g., `🅔` for `Explore`, `🅣` for `test-writer`)
   - Hovering the file badge shows which agent/subagent is active, its current state (`reading`, `writing`, `running`, etc.), and how recently it touched the file.

2. **Agents View (Explorer Sidebar)**
   - Adds an **Agents** panel in the Explorer listing every active session, its custom sticker from `~/.agent-presence/config.json` (or colored dot fallback), its subagents, and the 5 most recent files it touched (click any file to open it).

## Installation

- **VS Code CLI:**
  ```bash
  code --install-extension agentpeepsx.agentpeeps
  ```
- **Cursor CLI:**
  ```bash
  cursor --install-extension agentpeepsx.agentpeeps
  ```
- **From inside VS Code / Cursor / Windsurf / Antigravity:**
  Open Extensions (`Ctrl+Shift+X` / `Cmd+Shift+X`), search `Agent Peeps` (or `agentpeepsx.agentpeeps`), and click **Install**.

**Prerequisite:** The extension reads `~/.agent-presence/events.jsonl` and `~/.agent-presence/config.json`, so run `npx -y agentpeeps init` (or `npm i -g agentpeeps && agentpeeps init`) to install the agent hooks that feed it.

## Extension Settings (`settings.json`)

- `agentPresence.badges` (object): Override the 1–2 character or emoji badge per agent (`claude`, `codex`, `copilot`, `antigravity`), `subagent`, or specific helper type (e.g. `Explore`):
  ```json
  {
    "agentPresence.badges": {
      "claude": "🅒",
      "codex": "🅧",
      "copilot": "🅟",
      "antigravity": "🅐",
      "Explore": "🔍"
    }
  }
  ```
- `agentPresence.recentSeconds` (number, default `90`): How many seconds a file retains its badge after an agent finishes touching it.

## Theme Colors (`workbench.colorCustomizations`)

Customize the badge and folder colors per agent in `settings.json`:
- `agentPresence.claude` (default dark `#F6A983`, light `#B8541F`)
- `agentPresence.codex` (default dark `#8FDCC6`, light `#16795E`)
- `agentPresence.copilot` (default dark `#8CC8F5`, light `#1F5F99`)
- `agentPresence.antigravity` (default dark `#F7A8C8`, light `#B02F66`)
- `agentPresence.subagent` (default dark `#C9B8F4`, light `#6447C2`)
- `agentPresence.other` (default dark `#E8DCCF`, light `#6F5E4E`)
