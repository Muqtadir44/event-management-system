# Agent B — Test Design Review & Proposed Extensions

## Collaboration Metadata (07_AI_AGENTS.md §7.3)
- **Input artifacts:** `.agents/docs/01_REQUIREMENTS.md`, `.agents/docs/02_USER_STORIES.md`, `.agents/docs/03_TEST_STRATEGY.md`, `.agents/docs/04_TEST_CASES.md`, `qa-agents/artifacts/01_requirements_review.md`
- **Work performed:** Reviewed baseline `TC-001`–`TC-030` across Equivalence Partitioning, Boundary Value Analysis, Decision Table, and State Transition techniques; mapped additional BVA/security coverage to Vitest unit/API suites and drafted optional `TC-031`–`TC-035` proposals.
- **Findings and unresolved questions:** Baseline 30 E2E cases cover all `FR-001`–`FR-018`; 5 supplementary edge cases are proposed below for human approval before modifying `04_TEST_CASES.md`.
- **Output artifact path:** `qa-agents/artifacts/02_test_design_review.md`
- **IDs preserved:** `TC-001`–`TC-030`
- **Human approval required:** Yes (for adding `TC-031`–`TC-035` to baseline `04_TEST_CASES.md`)

## Technique Coverage Summary
- **Equivalence Partitioning:** Valid/invalid email formats (`TC-003`), valid/invalid credentials (`TC-006`, `TC-007`), title search matches vs unmatched queries (`TC-013`, `TC-014`).
- **Boundary Value Analysis:** Password `7`/`8`/`72`/`73` chars (`TC-004` + `tests/unit/auth.schema.test.ts`); capacity `0`/`1`/`-5`/`2.5` (`TC-020` + `tests/unit/event.schema.test.ts`); title `2`/`3`/`100`/`101`, venue `1`/`2`/`150`/`151`, description `2000`/`2001`, and `endDateTime == startDateTime` (`tests/unit/event.schema.test.ts`).
- **Decision Table (Auth × Role × Action):** Guest `401` (`TC-009`, `TC-011`), User `403` on Create/Update/Delete (`TC-010`, `TC-022`, `TC-025`), Admin `200`/`201` (`TC-017`, `TC-021`, `TC-024`).
- **State Transition:** Logged out → Register → Login → Dashboard → Logout → Protected route blocked (`TC-001`, `TC-006`, `TC-008`, `TC-009`).

## Proposed Supplementary Test Cases (Draft — Pending Human Approval)
| Candidate ID | Story / Req | Scenario | Current Coverage |
|---|---|---|---|
| TC-031 | US-001 / §1.2 | Registration payload tampering (`role: "ADMIN"`) creates `USER` only | Covered in `tests/unit/auth.api.test.ts` |
| TC-032 | US-001 / BR-001 | Duplicate email with mixed case & whitespace rejected (`409`) | Covered in `tests/unit/auth.api.test.ts` |
| TC-033 | US-005 / FR-010 | Status filter (`UPCOMING`/`COMPLETED`/`CANCELLED`) on Events list | Covered in `tests/unit/event.api.test.ts` |
| TC-034 | US-007 / AC-007.4 | Event `endDateTime` equal to `startDateTime` rejected (`400`) | Covered in `tests/unit/event.schema.test.ts` |
| TC-035 | US-004 / AC-004.2 | Standard `USER` cannot see Create/Edit/Delete controls or open `/events/new` | Covered inside Playwright `TC-010` |
