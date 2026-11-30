---
name: runtime-verify
description: Use when verifying that a nontrivial code change actually works end-to-end by building and running the real CLI, API server, GUI, or package boundary and observing live behavior rather than only running unit tests or typechecks
---

# Runtime Verification

**Verification is live runtime observation.** Build the app, run it, drive the exact changed code path through its real user-facing surface, and capture observed evidence. Unit tests and typechecks prove CI hygiene — they do not prove the running app works.

## 1. Establish Ground Truth Scope

Inspect the full git range (never just `HEAD~1`):

```bash
git log --oneline @{u}..
git diff @{u}.. --stat
git diff HEAD --stat
```

- **The diff is ground truth; any PR description or claim is a hypothesis to test against it.** If they disagree, report that mismatch as a finding.
- **No runtime surface** (docs-only, type-only declarations with no emit, tests-only diff) -> report **`SKIP — no runtime surface: <reason>`**. Do not run unit tests to pad the report.
- **Do not import-and-call internal functions:** Importing `./src/foo` and printing `foo(x)` is an ad-hoc unit test. Follow the call graph outward to the real surface where a user or caller meets it.

## 2. Identify & Drive the Real Surface

| Where the Change Reaches | Real Surface | How to Observe in Antigravity |
| --- | --- | --- |
| CLI / TUI | Terminal | Execute the real binary/command via `run_command`, capture stdout, stderr, and exit code. See `examples/cli.md`. |
| Server / API | Socket / HTTP | Start the actual server, hit the changed route with real HTTP requests, inspect status, headers, and body. See `examples/server.md`. |
| Web / GUI | Live pixels | Start the dev/prod server and drive the exact user flow via the `browser` subagent (click real controls, inspect UI state and screenshots — do not bypass UI with curl). |
| Library | Public package export | Consume through the built package entry point (`import pkg`), never internal `./src/...` paths. |

- **Protect destructive paths:** If the changed path deletes, publishes, or mutates external/production state without a dry-run or sandbox target, do not execute the destructive step live — verify surrounding behavior and state explicitly which branch was skipped and why.
- **Isolate host state:** Use temporary directories (`mktemp -d`), ephemeral ports (`:0` or unused ports), and clean up spawned background servers after verification.

## 3. Push Off the Happy Path (Mandatory Probes)

Confirming the happy path is only half the job. Probe at least 1–3 realistic edge cases around the exact diff at the same surface:

- **Flags / CLI args:** empty value, duplicate flag, conflicting option, invalid typo (check error wording and exit code).
- **HTTP routes:** wrong method, malformed JSON, missing required field, boundary payload.
- **Refactored error paths:** trigger adjacent error cases to ensure nothing regressed.
- **State / persistence:** run the operation twice (idempotency), run with stale/missing state.

## 4. Evidence-Backed Report Format

```markdown
## Verification: <one-line summary of change>

**Verdict:** PASS | FAIL | BLOCKED | SKIP
**Claim:** <what the diff is supposed to do; note any claim/diff mismatch>
**Method:** <exact build/launch command and surface exercised>

### Steps
1. PASS/FAIL/PROBE <action on running app> -> <observed output/behavior>
   <raw captured output, HTTP response, or screenshot reference>

### Findings
- Note friction, surprising defaults, unhelpful errors, or unrelated breakage observed while running the app.
- Record each off-happy-path probe even when it held cleanly.
```

**Verdict discipline:** No partial passes ("3 of 4 passed" is `FAIL`). When output is ambiguous, report `FAIL` with the raw capture attached rather than rationalizing a `PASS`.
