# Tasks Breakdown: [FEATURE_NAME]

**Feature Directory**: `specs/[NNN-feature-name]/`
**Source Plan**: [specs/[NNN-feature-name]/plan.md](plan.md)
**Status**: Ready for Implementation / In-Progress / Converged

---

## 📋 Execution Guidelines
1. **Parallel Execution `[P]`**: Tasks marked with `[P]` are fully decoupled and can be picked up concurrently by independent subagents.
2. **Strict TDD Order**: Every task creating application code MUST have a corresponding test step executed and failing first.
3. **Ponytail Protocol**: Zero over-engineering. Shortest working diff wins.

---

## Phase 1: Environment & Contracts Setup
- [ ] **Task 1.1 `[P]`**: Set up contract specifications and schema files in `specs/[NNN-feature-name]/contracts/`.
  - Deliverable: Validated contract definition.
  - Review check: Contract syntax and schemas pass validation.
- [ ] **Task 1.2 `[P]`**: Configure test fixtures and database mocks/containers if required.

---

## Phase 2: Test Foundation (RED Phase)
- [ ] **Task 2.1**: Implement contract and integration tests for primary user scenario.
  - Files: `tests/contract/test_[feature].ts`
  - Step: Run tests and confirm they FAIL with expected missing implementation errors.

---

## Phase 3: Core Implementation (GREEN Phase)
- [ ] **Task 3.1**: Implement minimal data models and repositories.
  - Files: `src/models/[entity].ts`
  - Rule: Minimal implementation just enough to satisfy data tests.
- [ ] **Task 3.2**: Implement business service logic.
  - Files: `src/services/[service].ts`
  - Step: Run tests to confirm GREEN.
- [ ] **Task 3.3**: Expose CLI/API entrypoints.
  - Files: `src/cli/[command].ts` or `src/api/[route].ts`
  - Step: Run all contract and integration test suites.

---

## Phase 4: Refactor & Verification
- [ ] **Task 4.1**: Refactor code according to Ponytail Protocol (eliminate unnecessary layers, optimize loops).
- [ ] **Task 4.2**: Run full project verification suite (`npm test` / `pytest` / `cargo test`).

---

## Phase 5: Convergence Audit (`/sdd-converge`)
<!--
  APPEND-ONLY SECTION:
  When `/sdd-converge` runs, it appends any missing criteria or drift fixes here.
  Do NOT manually delete or rewrite previous phases.
-->
- [ ] **Task 5.0**: Run `/sdd-converge` verification against `spec.md` and `plan.md`.
  - Result: [Pending Audit]
