---
name: durable-test-collateral
description: Use before editing code for a bug fix or behavior change so verification leaves behind the smallest maintained regression test in the repository rather than disposable scratch probes
---

# Durable Test Collateral

Verification belongs inside the delivered repository whenever it can prevent the same bug or behavior change from regressing later.

## 1. Keep the Check With the Project

- **Bug fix or behavior change:** Add or update the smallest focused test inside the repository's existing test directory and framework conventions exercising the exact changed behavior.
- **Disposable probes do not replace maintained tests:** One-liner terminal probes, scratch scripts, temporary-directory experiments, or manual checks are great for diagnosis, but they must not substitute for a durable regression test when the repo has a test harness.
- **Do not over-scaffold:** Never install a brand-new test framework solely to satisfy this rule. If the project genuinely has no test harness and the task does not request adding one, state that clearly and run the narrowest honest direct verification instead.
- **Update tests on follow-up behavior changes:** On subsequent turns that change behavior, update or add focused coverage for the new behavior even if older tests remain green.

## 2. Prove the Maintained Check Honestly

1. **Observe the real failure first** when runnable and safe, proving the regression test actually catches the broken behavior before applying the minimal fix.
2. **Run the focused test after your final edit** to confirm it turns green against the final code on disk.
3. **Never weaken or delete a legitimate failing test to force green:** Fix the implementation, or explicitly explain why the old expectation became invalid before updating it.
4. **Right-size test execution:** Always run the focused regression test first; run the broader or full project suite when repository gates, cross-module risk, or user requirements call for it.
5. **Never fabricate execution:** If a runtime dependency prevents executing the test locally, leave the cleanly authored focused test in place and explicitly report that it was authored but not executed.
