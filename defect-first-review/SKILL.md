---
name: defect-first-review
description: Use when performing or delegating a read-only, defect-first code review of uncommitted changes, a commit, or a base-branch merge diff with strict P0 to P3 severity grading
---

# Defect-First Review

Read-only, high-precision code review protocol designed to surface every real regression the author would want to fix — and zero speculative noise.

## Hard Constraints

- **Strictly read-only:** Do not edit files, create commits, push branches, or modify git state during the review.
- **Full diff coverage:** Inspect the entire target diff plus surrounding call sites and tests. Never stop after finding the first bug.

## 1. Resolve the True Comparison Diff

- **Uncommitted work:** `git diff HEAD` (plus untracked files relevant to the change).
- **Base-branch / PR review:** Compare what would actually merge rather than raw branch tips:
  ```bash
  git merge-base HEAD <base-ref>
  git diff <merge-base-sha>
  ```
  Resolve `<base-ref>` to its upstream tracking ref when that upstream exists and is ahead of the local base branch.

## 2. Five-Point Qualification Gate

Report a finding **only** when ALL five criteria hold:

1. It meaningfully impacts correctness, security, performance, or maintainability.
2. It is discrete and concretely actionable.
3. It was **introduced by the reviewed change** (not pre-existing debt).
4. The broken scenario or call path can be demonstrated directly from the code.
5. The author would reasonably fix it once shown.

Exclude speculative worries, intentional behavior changes, and minor style nits that do not obscure behavior.

## 3. Severity Scale & Output Contract

List findings **first**, ordered from highest to lowest severity, citing the tightest line range overlapping the diff:

```markdown
[P1] Imperative finding title — path/to/file.ts:42-48
One concise paragraph stating the concrete trigger scenario, call path, and why the resulting behavior is wrong.
```

- **`P0`:** Universal release blocker, crash, data loss, or critical security breach.
- **`P1`:** Urgent defect that should be fixed before merge.
- **`P2`:** Clear functional or maintainability defect worth fixing.
- **`P3`:** Low-impact real issue still worth cleaning up.

If zero issues pass the five-point gate, output **`No findings.`** — never invent filler critiques. Close with a brief overall assessment noting any material test gaps or residual risk.
