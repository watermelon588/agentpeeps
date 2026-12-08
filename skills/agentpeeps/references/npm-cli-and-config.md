# Agent Peeps npm Package & Config Reference

Package: `agentpeeps` (MIT license, Node.js >= 18). Legacy binary alias `agent-presence` also works. Settings and event logs live in `~/.agent-presence/` (Windows: `%USERPROFILE%\.agent-presence\`), overridable via `AGENT_PRESENCE_HOME`.

## CLI Commands

- `agentpeeps init [agent...]` — Install non-blocking hooks for `claude`, `codex`, `copilot`, `antigravity` (defaults to every installed agent found). Backs up touched files as `*.bak-agent-presence`, installs a permanent copy in `~/.agent-presence/app` when run via `npx`, and starts the overlay.
- `agentpeeps uninstall [agent...]` — Remove only Agent Peeps hooks and the installed skill without disturbing user hooks.
- `agentpeeps overlay [--quit]` — Start the floating Electron sticker overlay, or quit it cleanly (`--quit` also pauses autostart until the next `SessionStart`).
- `agentpeeps control [target]` — Open the Control Room GUI (optionally directly on a target such as `claude`, `codex`, `helpers`). Aliases: `stickers`, `settings`.
- `agentpeeps packs [--json]` — List available sticker packs (user packs in `~/.agent-presence/stickers/` plus bundled packs).
- `agentpeeps set <target> <pack|image|default> [more...]` — Assign stickers to a target:
  - Agents: `claude`, `codex`, `copilot`, `antigravity`
  - Helpers: `helpers` (`subagent`), `claude-helpers` (`claude-subagent`), `codex-helpers`, or a helper type like `Explore`
  - Models: `model:opus`, `model:sonnet`, etc. (matches sessions whose model string contains that text; longest match wins)
  - Reset: `default` (or `none` / `reset`)
- `agentpeeps watch` — Live terminal dashboard with hopping/shaking pixel stickers and recently touched files.
- `agentpeeps show [pack|agent|all] [--once]` — Preview the 75 built-in 20x20 terminal pixel stickers (including official model logos).
- `agentpeeps emit <agent> [event]` — Internal command invoked by agent hooks; reads hook JSON on stdin and appends one line to `~/.agent-presence/events.jsonl`.
- `agentpeeps --version` — Print installed package version.

## Bundled Free Sticker Packs

15 free packs ship inside the `agentpeeps` npm package (`avatars/free/`), plus `claude` and `model-logos`:
`capybaras`, `cats`, `color-blobs`, `costume-cats`, `critters`, `flame-expressions`, `fruit-cats`, `gradient-icons`, `manga-faces`, `monster-icons`, `pixel-food`, `plush-blobs`, `retro-windows`, `seals-and-sea-lions`, `veggie-doodles`.

Custom packs: drop square PNG, animated GIF, SVG, WebP, or JPEG images (~256 px recommended) into `~/.agent-presence/stickers/<pack-name>/`.

## Config File (`~/.agent-presence/config.json`)

Changes apply live without restarting the overlay:

```json
{
  "avatars": {
    "claude": "pack:capybaras",
    "model:opus": ["pack:capybaras", "~/stickers/fox.png"],
    "codex": "pack:cats",
    "claude-subagent": "pack:fruit-cats",
    "subagent": "pack:pixel-food",
    "Explore": "~/stickers/detective.png"
  },
  "names": { "claude": "Foxy" },
  "size": "small",
  "show": "working",
  "details": "hover",
  "agents": { "copilot": false, "subagent": true },
  "autostart": true,
  "scope": "apps",
  "apps": ["Code", "Cursor", "WindowsTerminal"],
  "helpers": "line",
  "motion": "lively",
  "icon": true,
  "opacity": 80,
  "shortcuts": true,
  "bubble": {
    "on": true,
    "style": "card",
    "border": true,
    "theme": "auto",
    "text": "auto",
    "size": "medium",
    "auto": true,
    "stats": true
  }
}
```

### Key Values

- `size`: `"small"` (default) | `"medium"` | `"large"`
- `show`: `"working"` (default) | `"alerts"` | `"always"`
- `details`: `"hover"` (default) | `"always"`
- `agents`: map of agent key (or `"subagent"`) to `false` to hide
- `autostart`: `true` (default) | `false`
- `scope`: `"everywhere"` (default) | `"apps"` (only visible when a process/app in `apps` is focused)
- `helpers`: `"line"` (default) | `"pod"` | `"none"`
- `motion`: `"lively"` (default) | `"calm"` | `"off"`
- `icon`: `true` (default) | `false`
- `opacity`: `30` to `100` (default `100`)
- `shortcuts`: `true` (default) | `false` (global `Ctrl+Alt+Shift+A` stays enabled)
- `bubble`: `{ on, border, auto, stats }` booleans; `style` (`"card"` | `"text"`); `theme` (`"auto"` | `"dark"` | `"light"`); `text` (`"auto"` or hex color); `size` (`"small"` | `"medium"` | `"large"`)

## Global Keyboard Shortcuts

`Ctrl+Alt+Shift` (`Cmd+Option+Shift` on macOS) + key:
- `A`: Show / hide stickers
- `C`: Open Control Room
- `S`: Cycle size
- `W`: Cycle when to show (`working` / `alerts` / `always`)
- `F`: Toggle `everywhere` vs `apps`
- `L`: Cycle helper layout (`line` / `pod` / `none`)
- `B`: Toggle speech bubbles
- `M`: Cycle motion (`lively` / `calm` / `off`)
- `P`: Peek (open all bubbles)
- `H`: Hide for 30 minutes
- `T`: Cycle bubble theme (`auto` / `dark` / `light`)
- `R`: Reset sticker drag positions
- `D`: Toggle details (`hover` / `always`)

## Event Log (`~/.agent-presence/events.jsonl`)

Each hook event appends one JSON line (rotates to `events.jsonl.old` at 5 MB):
`{"t":1794788741918,"agent":"claude","session":"...","sub":null,"subType":null,"event":"PreToolUse","state":"writing","tool":"Edit","file":"/repo/src/login.ts","detail":null,"cwd":"/repo","model":"claude-opus-5-5"}`

States: `idle`, `thinking`, `reading`, `writing`, `running`, `delegating`, `browsing`, `waiting`, `done`, `gone`.
