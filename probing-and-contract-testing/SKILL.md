---
name: probing-and-contract-testing
description: Use when verifying mid-task branches, debugging silent cross-layer pipeline failures, or before signing off passing suites on numerical boundaries or producer-consumer contracts.
---

# Probing and Contract Testing

## Overview

Passing unit suites and written plans often hide cross-layer breaks, threshold rounding bugs, and hardcoded defaults. Verify repo state directly, probe real artifacts inline, trace one data path with bounded reads, and lock every boundary with RED contract tests before signing off.

**REQUIRED SUB-SKILLS:** `systematic-debugging`, `test-driven-development`, `verification-before-completion`.

## Ordered Execution Protocol

1. **Sync ground truth first.** Run `git status --short`, `git log -n 5 --oneline`, tags, and real test counts before trusting plans. Keep tree clean during diagnosis; never revert or bundle unrelated dirty files.
2. **Trace one lean thread end-to-end.** Follow data across boundaries (`producer -> serializer/normalizer -> consumer`) via symbol search and slices `<= 200` lines. Run sequentially by default; spawn subagents only for verified disjoint branches, never for parallel full-file reads.
3. **Probe before concluding.** Run short inline probes (`python -c`) on real functions and artifacts (`.pt`, `.onnx`, headers) to measure numbers, dtypes, and shapes directly.
4. **Lock blind spots with RED contract tests.** Before editing production code, write failing contract tests covering all 5 rows below. Never sign off on "temporary default limits" when a contract test is missing.
5. **Fix surgically, then prove the chain.** Patch once at root cause, turn RED tests GREEN, run consumer smoke checks (`--mock` or headless) plus the full suite, and report exact observed counts.

## Mandatory Contract Matrix

| Blind Spot | Probe & Lock in RED Tests |
|---|---|
| **Exact thresholds & dtypes** | Test `== threshold` and `nextafter`; catch `float32` vs `float64` casts (`float(x)` vs vectorized ops). |
| **Scalar vs batch parity** | Feed identical values through 1D scalar and 2D batched branches; assert matching values and dtypes. |
| **Non-default shapes** | Break hardcoded defaults (`hidden_dim != 256`, custom `obs_dim`, varied `dt`/decimation). |
| **Malformed inputs & fallbacks** | Pass `None`, `NaN`, `Inf`, negative variance, and shape mismatches; require explicit errors, no silent fallback. |
| **Producer-consumer round-trip** | Compare reference source outputs against loaded `.onnx`, C headers, or viewer/runtime loops with normalizer metadata. |

## Rationalization Table

| Excuse | Reality |
|---|---|
| "455/455 tests pass, including new PR tests." | Happy-path suites miss threshold dtypes, non-default widths, and bad inputs. Lock contracts directly. |
| "Plan says not started / completed." | Docs drift mid-task. Trust `git status` and actual files first. |
| "Accept temporary default-256 / unvalidated RMS limit." | Hardcoded assumptions break silently next run. Reject workarounds; lock non-default shapes and fail-loud guards. |
| "Spawn 3 agents to read every full file." | Parallel bulk reads bloat context, burn rate limits, and miss seam bugs. Trace sequentially in slices. |
| "Looks fine by inspection." | IEEE-754 promotion and swallowed exceptions look fine by eye. Inline probes expose them. |

## Red Flags - STOP

- Signing off without inline probes on real artifacts or exact threshold values
- Reading files `> 250` lines whole or spawning parallel agents for discovery
- Accepting silent `except Exception:` fallbacks or hardcoded constants without contract tests
- Editing unrelated files or claiming passes without running checks after the final edit
