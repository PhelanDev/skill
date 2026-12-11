# agent-desktop on Windows (UI Automation Reference)

Windows-specific setup, PowerShell syntax traps, UIA behavior, and troubleshooting for `agent-desktop`.

## PowerShell 5.1 & Environment Traps

1. **Always single-quote refs:** `'@s8f3k2p9:e1'` — unquoted `@token` triggers PowerShell splatting.
2. **Windows PowerShell 5.1 strips double quotes in JSON args:** Escape quotes before passing JSON to `batch` (`$escaped = $json -replace '"', '\"'; agent-desktop batch $escaped`).
3. **Avoid trailing newlines on `--stdin`:** PowerShell pipes append CRLF. For exact secret/text input use `cmd /c "agent-desktop set-value '@ref' --stdin < file.txt"`.
4. **Environment variables:** Use `$env:AGENT_DESKTOP_SESSION = '<id>'`.
5. **No VC++ Redistributable needed:** The Windows binary statically links the Microsoft C runtime.

## Session, UIPI & Permissions

- Must run in the signed-in user's interactive desktop session (`WinSta0\Default`). Windows services, locked desktops, SSH logins, and other user sessions fail.
- `agent-desktop status` checks `permissions.accessibility` (`granted`, `denied`, `unknown`). `automation` is `not_required`.
- **UIPI (User Interface Privilege Isolation):** A normal-integrity caller can sometimes observe an elevated (Administrator) window, but Windows blocks sending input to it (`PERM_DENIED`). Observation never proves input permission — ask the user to run at matching integrity when targeting elevated apps.

## Headless vs Headed Behavior on Windows

- **Covered windows work headless**, but **minimized windows** mark all controls `offscreen` (ref actions fail), and headless `restore` on a minimized window returns `POLICY_DENIED` (restoring a maximized window works headless).
- **Headless routes:** Use UIA patterns (`Invoke`, `Value`, `Toggle`, `SelectionItem`, `ExpandCollapse`), legacy MSAA, and native Win32 control messages (`EM_REPLACESEL` for Edit/RichEdit `set-value`/`clear` without stealing focus).
- **Requires `--headed` (stop and ask user):** `focus-window`, `right-click`, `focus`, expanding popups/combo boxes/menus, `scroll-to` on Win32 tree views, physical `drag`/`hover`/`mouse-wheel`, and opening/mutating a closed Action Center.
- **`type` vs `set-value`:** Headless `type` works on native Edit/RichEdit or empty writable `ValuePattern` controls; non-empty non-native fields return `POLICY_DENIED` -> use `set-value` instead. Never use `type --interval-ms` on non-native controls.
- **`press` background limit:** `press --app` / `--window-id` works headless ONLY if that process owns the foreground window (otherwise `ACTION_FAILED` with `check: process_focus`, `not_delivered`), except `press escape` on an open menu/combo box/split button which collapses it via `ExpandCollapsePattern.Collapse`.
- **2048-char value read limit:** `get --property value` returns `ACTION_FAILED` (`value_exceeds_read_limit`) on fields >2048 chars; do not retry `get`, though `clear`/`set-value`/`click` still work.
- **`launch` target rules:** Accepts an absolute path, a bare executable in `System32`/`Windows`, a registry `App Paths` name (e.g. `chrome`), or a packaged UWP app ID from `Get-StartApps` (`<family>!<app>` or `shell:AppsFolder\<id>`). Does not search arbitrary `PATH` or display names.
- **Virtualized lists & grids:** Use `select '@list' "<name>"` to reach offscreen rows via `ItemContainerPattern`. Grid rows are identified by row name; cell refs become `STALE_REF` after edits or scrolling.

## Windows Troubleshooting Table

| Error Pattern | Root Cause & Resolution |
| --- | --- |
| `INTERNAL`: `EnumWindows failed` | Caller is outside interactive desktop (`WinSta0\Default`, e.g., service/SSH/sandbox). Run inside interactive user session. |
| `PERM_DENIED`: `UI Automation access is denied` | Restricted token or non-interactive session. Run with standard interactive user token. |
| `PERM_DENIED`: UIPI / integrity | Target app runs elevated (Admin). Ask user to match integrity level. |
| `POLICY_DENIED`: foreground / physical / minimized restore / Action Center | Route requires `--headed`. Stop and ask user explicitly. |
| `PERM_DENIED`: `private file DACL grants an untrusted principal` | State/trace folder grants write to `Users` or untrusted principals. Restrict DACL to User/SYSTEM/Administrators or set `AGENT_DESKTOP_HOME` to a new folder under `%USERPROFILE%`. |
| `INTERNAL`: `lease_directory_untrusted` | Per-user lock folder under `C:\ProgramData\agent-desktop` owned by another account/elevation. Remove folder as Admin so `agent-desktop` recreates it cleanly. |
| `TIMEOUT` on `close-app` (`dialog_pending`) | Unsaved-changes dialog is open (`details.sheets`). Handle dialog or ask user before `--force`. |
