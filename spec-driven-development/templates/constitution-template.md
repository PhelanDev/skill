# [PROJECT_NAME] Constitution

> **Architectural Source of Truth**: This constitution defines the non-negotiable architectural principles governing all code and specifications within this project.

---

## Core Principles (The Nine Articles)

### Article I: Library-First Principle
Every feature MUST begin its existence as a standalone, self-contained library or module with clear boundaries. No business logic shall be tightly coupled directly into UI or top-level entrypoints without an abstracted boundary.

### Article II: CLI & Observable Interface Mandate
Every standalone component or service MUST expose its operations via a clear, testable interface:
- Standard input/output protocol (stdin/arguments -> stdout/JSON, errors -> stderr).
- Support for structured output (JSON) for programmatic verification.

### Article III: Test-First Imperative (NON-NEGOTIABLE)
All implementation MUST strictly follow Test-Driven Development (TDD):
1. Unit and contract tests are written first.
2. Tests are confirmed to FAIL (Red phase).
3. Minimal implementation is written to make tests pass (Green phase).
4. Code written before tests must be deleted.

### Article IV: Security & Boundary Enforcement
All external inputs crossing system boundaries MUST be strictly validated and sanitized. Zero trust at trust boundaries. Never hardcode credentials, secrets, or API keys.

### Article V: Observability & Structured Logging
All background jobs, transactions, and API endpoints must emit structured, traceable logs. No silent failures.

### Article VI: Versioning & Contract Stability
Public API contracts and shared data schemas MUST be versioned. Breaking changes require explicit deprecation plans and migration steps.

### Article VII: Simplicity Gate
- Maximum 3 sub-projects or modules for initial implementation.
- Zero future-proofing: no speculative features or unused generic abstractions.
- Adhere strictly to the Ponytail Protocol: shortest working diff wins.

### Article VIII: Anti-Abstraction Gate
- Trust and utilize native framework/standard library features directly.
- Cấm interface chỉ có 1 implementation, cấm factory chỉ có 1 product, cấm wrapper trung gian chỉ làm nhiệm vụ ủy quyền (delegate).
- Single model representation wherever possible.

### Article IX: Integration-First Testing
- Contract tests are mandatory before implementation.
- Prefer testing with real databases and real services over brittle, over-mocked test suites.

---

## Governance & Compliance

- **Authority**: This constitution supersedes all ad-hoc decisions or conversational preferences.
- **Phase -1 Checks**: Every feature plan (`plan.md`) must pass the Constitutional Gate prior to generating implementation tasks.
- **Amendments**: Modifying this constitution requires documented rationale, approval, and an assessment of existing features.

**Version**: 1.0.0 | **Ratified**: [DATE]
