---
name: diff-simplify
description: Use after implementing a feature or fix to review changed code for reuse, simplification, runtime efficiency, and root-cause altitude cleanups before committing
---

# Diff Simplify (4-Angle Cleanup Pass)

Improves code quality, clarity, and efficiency on the current diff **without changing intended behavior** and without turning into a bug-hunting review (use `defect-first-review` or `code-review` for correctness bugs).

## Phase 0 — Gather the Exact Diff

Collect the unified diff under review via `run_command`:

```bash
git diff @{upstream}...HEAD
# Fallback when no upstream is set:
git diff main...HEAD
# Always include uncommitted working-tree changes when present:
git diff HEAD
```

Treat this diff (or the specific branch/file range passed by the user) as the review scope.

## Phase 1 — Parallel 4-Angle Audit

Spawn 4 independent read-only subagents in parallel via `invoke_subagent` (using `TypeName: "research"`), or execute all 4 passes systematically on small diffs. Each angle reports `{ file, line, one-line summary, concrete cost, simpler replacement }`:

1. **Reuse:** Catch newly written helpers or logic that duplicate utilities already present in shared modules or neighboring files. Search the repo first and name the exact existing helper to call instead.
2. **Simplification:** Flag avoidable complexity introduced by the diff — redundant/derivable state, near-duplicate branches, excessive nesting, unnecessary wrapper layers, or dead code left behind. State the shorter equivalent.
3. **Efficiency:** Flag wasted runtime work — repeated I/O, redundant computation inside hot paths or startup, independent async calls serialized unnecessarily, and long-lived closures capturing large enclosing scopes (prefer small structs/objects holding only needed fields to prevent memory retention).
4. **Altitude:** Verify every fix addresses the root cause at the right architectural depth instead of bolting special cases onto shared infrastructure. Prefer one cleaner mechanism change over piling up local bandaids.

## Phase 2 — Deduplicate & Apply Safe Cleanups

1. Merge findings pointing at the same line or mechanism.
2. Apply clear improvements directly with `edit_file`.
3. **Skip** any suggestion that alters intended behavior, requires invasive refactors far outside the diff, or is a false positive — note skipped items briefly.
4. Re-run the affected project tests to confirm behavior remains 100% green after cleanup.
