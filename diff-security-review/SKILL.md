---
name: diff-security-review
description: Use when running a focused security review of pending git branch or PR changes to uncover high-confidence exploitable vulnerabilities with strict false-positive filtering
---

# Diff Security Review

High-signal security review scoped strictly to vulnerabilities **newly introduced by the current branch or diff**. Prioritizes concrete exploitability (`>=80%` confidence) over theoretical hardening noise.

## 1. Gather Branch Scope & Context

Run read-only git commands via `run_command`:

```bash
git status --short
git log --oneline origin/HEAD..HEAD
git diff origin/HEAD...HEAD
git diff HEAD
```

Before judging the diff, inspect surrounding repo security conventions (auth middleware, ORM/parameterized queries, sanitization utilities, trust boundaries).

## 2. Vulnerability Categories to Inspect

- **Input validation & injection:** SQL/NoSQL injection, OS command injection, XXE, template injection (SSTI), path traversal, unsafe deserialization (`pickle`, unsafe YAML, `eval`).
- **Auth & access control:** Auth bypass, privilege escalation, broken IDOR/object-level authorization, insecure JWT/session handling.
- **Crypto & secrets:** Hardcoded live credentials/keys, broken crypto primitives, weak randomness for security tokens, TLS certificate validation bypass.
- **Web & data exposure:** Reflected/stored/DOM XSS (only via unsafe sinks like `dangerouslySetInnerHTML`, raw HTML interpolation, `bypassSecurityTrustHtml`), plaintext logging of secrets/PII, unintended endpoint data leaks.

*(Local-network-only exploitable flaws still count as HIGH severity.)*

## 3. Mandatory False-Positive Filter (Apply Before Reporting)

For multi-finding audits, run parallel read-only `invoke_subagent` verification passes to try to **disprove** each candidate finding. Drop any candidate below **8/10 confidence** or matching these hard exclusions:

- Pure DoS, ReDoS, rate-limiting, or CPU/memory exhaustion issues.
- Theoretical race conditions without a concrete exploit path.
- Missing client-side auth checks (trust boundary lives on the server).
- Standard React/Angular JSX rendering (auto-escaped unless using unsafe raw HTML sinks).
- Outdated third-party package advisories (audit separately via dependency scanners).
- Unit-test-only files, markdown docs, unvalidated UUIDs, or trusted env vars/CLI flags.
- SSRF that controls only a URL path (not host/protocol), log spoofing without secret/PII leakage, or missing optional defense-in-depth/audit logs.

## 4. Required Output Format

Report **HIGH** and **MEDIUM** findings only (`confidence >= 8/10`). If none qualify, state cleanly that no high-confidence security issues were introduced in the diff.

```markdown
### Vuln N: <category> — `path/to/file:line`
- **Severity:** High | Medium
- **Confidence:** X/10
- **Description:** Concrete flaw introduced in the diff.
- **Exploit Scenario:** Exact attacker input and impact path.
- **Recommendation:** Minimal secure code fix matching repo patterns.
```
