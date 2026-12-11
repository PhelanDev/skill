---
name: agent-desktop
description: Use when automating native desktop applications on Windows, macOS, or Linux via OS accessibility trees with the agent-desktop CLI (observe controls, click, type, manage windows, launch apps, or read notifications without pixel matching)
---

# agent-desktop

Operate desktop applications through native OS accessibility trees (`UI Automation` on Windows, AX on macOS, AT-SPI on Linux) using JSON snapshots and semantic element refs (`@<snapshot_id>:e<N>`), rather than brittle screenshots or pixel coordinates. Source: `vercel-labs/agent-desktop`.

## Install & First Run

```bash
npm install -g agent-desktop
agent-desktop status                 # verify platform, permissions, supported_surfaces
agent-desktop version                # match binary version
```

- On Windows, read `references/windows.md` for PowerShell quoting, UIPI integrity rules, and troubleshooting.
- If `state_root_privacy.ok` is false in `status`, report the path and fix to the user; never alter folder permissions or delete saved state unprompted.
- Never install or open interactive permission prompts without user consent.

## Critical Safety Rules

1. **Headless only by default:** Every command runs headless unless the user explicitly asks for a visible, foreground, or physical interaction. When an operation returns `POLICY_DENIED` requiring `--headed`, stop and inform the user — **never** add `--headed` on your own or switch to headed mode to recover from a headless failure.
2. **Protect unsaved work:** `close-app --force` discards unsaved work. Use it only with explicit user consent.
3. **Protect secrets & clipboard:** Pass secrets via separate `--stdin` calls rather than `batch` JSON args (which expose process arguments). Never read values through an app's Copy command (overwrites user clipboard). Treat snapshots, notifications, clipboard reads, and traces as private data — keep them out of public logs.
4. **Never close attached instances as your own:** By default `launch` attaches to an already-running instance; use `--no-attach` when a fresh isolated process is required.

## Core Loop: Observe -> Act -> Verify

1. **Observe:** `agent-desktop snapshot -i --app "<app>"` (interactive elements with refs). On large windows, take `snapshot --skeleton` first and drill a specific container via `--root`. Omit `-i` when static labels are needed to distinguish rows.
2. **Act:** Target a qualified ref (`'@s8f3k2p9:e12'`). Prefer semantic ref actions over coordinates, and prefer `check`/`uncheck` over `toggle`/`click` because they verify end state.
3. **Verify:** Confirm the outcome with an independent live read (a fresh `snapshot` or condition-based `wait`, never a fixed sleep). `get` and `is` may fall back to saved state; only `get` bounds report `live`. A field value change alone does not prove the app saved/committed.
4. **Recover safely:** Branch on `error.code` and `error.disposition`. Retry ONLY when `disposition.retry` is `safe` (`not_delivered`). Never blindly repeat actions when `disposition` is `delivered_unverified`, `delivery_uncertain`, or `unknown` — inspect live state first.

## Essential Commands

```bash
# Launch & window discovery
agent-desktop launch <program>
agent-desktop list-windows
agent-desktop list-surfaces --app "<app>"

# Observe & locate
agent-desktop snapshot -i --app "<app>"
agent-desktop snapshot --skeleton --app "<app>"
agent-desktop find --app "<app>" --role button --name "<label>"

# Semantic actions (quote '@ref' in PowerShell!)
agent-desktop click '@s8f3k2p9:e12' --wait-for "<role>:<text>"
agent-desktop set-value '@s8f3k2p9:e4' "<text>"      # replaces entire value (headless)
agent-desktop type '@s8f3k2p9:e4' "<text>"           # inserts at caret
agent-desktop check '@s8f3k2p9:e7'
agent-desktop select '@s8f3k2p9:e9' "<item>"
agent-desktop get '@s8f3k2p9:e4' --property value
agent-desktop close-app "<app>"

# Window-relative headless click (no focus steal; refuses dialogs/menus headless)
agent-desktop mouse-click --window-id <id> --window-xy X,Y

# Condition-based wait (never fixed sleeps)
agent-desktop wait --text "<text>" --app "<app>" --timeout 3000
agent-desktop wait --surface <kind> --app "<app>"
```

## Multi-Step Workflows, Sessions & MCP

- **Batching:** Combine known sequential steps in one process via `agent-desktop batch '<json-array>'` (pass `--stop-on-error` and inspect every entry's `ok`, because outer exit 0 can contain inner failures). Put an action immediately before its event `wait` in the same batch so the baseline is captured before the transition.
- **Sessions & Parallelism:** Isolate parallel tasks with `agent-desktop session start` and pass `--session <id>` or `AGENT_DESKTOP_SESSION`. Refs belong to their snapshot and session. Read-only observations run in parallel; multi-step mutations on the same window must be serialized.
- **Overlays & Popups:** If `data.surfaces` is non-empty (or `data.details.surfaces: "not_read"`), run `list-surfaces` and inspect the overlay before acting on the parent window.
- **Trace Review & Visual Cursor:** Sessions record traces by default (`trace show`, `trace export`). Optional `session start --cursor` shows a non-interactive presentation pointer (requires no `--headed`).
- **MCP Server Mode:** `agent-desktop mcp` exposes all commands over stdio as `desktop_<command>` (do not pass `--headed` unless requested).
- **CDP Handoff (Chromium/Electron apps):** `launch --cdp [<port>]` opens an unauthenticated loopback DevTools port on a fresh process (returns `data.cdp` for a CDP client). Request only when needed and run `close-app` promptly to end exposure.

## Refs & Error Handling Quick Map

| Code | Meaning & Next Step |
| --- | --- |
| `POLICY_DENIED` | Operation requires `--headed` (e.g. `focus-window`, physical drag/hover/right-click, opening menus/dialogs). Stop and ask the user. |
| `STALE_REF` | Element changed or disappeared (including table cells after text edit or virtualized rows after scroll). Re-run `snapshot` or `find`. |
| `AMBIGUOUS_TARGET` | Multiple windows/instances or identical sibling twins. Disambiguate with `--window-id <id>` or choose a distinct control. |
| `TREE_TOO_LARGE` | Snapshot ref map exceeded 1 MB (nothing sent). Use `snapshot --skeleton`, then drill one subtree with `--root`. |
| `ACTION_FAILED` | Check `disposition` and `details.post_state`. On `check: process_focus`, background key shortcuts are unsupported on Windows/Linux. |
| `PERM_DENIED` | Missing Accessibility permission, non-interactive session, or Windows UIPI integrity mismatch. Report to user. |

Check `data.complete` even when `ok: true`: `complete: false` or `truncated` means missing evidence, never proof of absence.
