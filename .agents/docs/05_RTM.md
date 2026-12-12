# 5. Requirements Traceability Matrix (RTM)

Legend: Execution status updated strictly from actual Playwright (`test-results/results.json`, `2026-12-11T15:37:21.861Z`, Chromium `159.0.8154.6`) and Vitest (`npm run test:unit`) runs.

| Requirement / Story | Related acceptance criteria | Test case IDs | Automation planned | Execution status | Jira Key |
|---|---|---|---|---|---|
| FR-001 / US-001 | AC-001.1, AC-001.5 | TC-001, TC-002 | Yes (Playwright + Vitest) | Passed (2026-12-11) | EMS-1 |
| FR-002 / US-001 | AC-001.2, AC-001.3 | TC-002, TC-003, TC-004 | Yes (Playwright + Vitest) | Passed (2026-12-11) | EMS-1 |
| FR-003 / US-001 | AC-001.4 | TC-005 | Yes (Playwright + Vitest) | Passed (2026-12-11) | EMS-1 |
| FR-004 / US-002 | AC-002.1, AC-002.3 | TC-006 | Yes (Playwright + Vitest) | Passed (2026-12-11) | EMS-2 |
| FR-005 / US-002 | AC-002.2 | TC-007 | Yes (Playwright + Vitest) | Passed (2026-12-11) | EMS-2 |
| FR-006 / US-003 | AC-003.1, AC-003.2 | TC-008 | Yes (Playwright + Vitest) | Passed (2026-12-11) | EMS-3 |
| FR-007 / US-004 | AC-004.2, AC-004.4 | TC-009, TC-011 | Yes (Playwright + Vitest) | Passed (2026-12-11) | EMS-4 |
| FR-008 / US-004 | AC-004.1–AC-004.4 | TC-010, TC-022, TC-025 | Yes (Playwright + Vitest) | Passed (2026-12-11) | EMS-4 |
| FR-009 / US-005 | AC-005.1, AC-005.2 | TC-012 | Yes (Playwright + Vitest) | Passed (2026-12-11) | EMS-5 |
| FR-010 / US-005 | AC-005.3, AC-005.4 | TC-013, TC-014 | Yes (Playwright + Vitest) | Passed (2026-12-11) | EMS-5 |
| FR-011 / US-006 | AC-006.1–AC-006.3 | TC-015, TC-016 | Yes (Playwright + Vitest) | Passed (2026-12-11) | EMS-6 |
| FR-012 / US-007 | AC-007.1, AC-007.2, AC-007.6 | TC-017 | Yes (Playwright + Vitest) | Passed (2026-12-11) | EMS-7 |
| FR-015 / US-007 | AC-007.3–AC-007.5 | TC-018, TC-019, TC-020 | Yes (Playwright + Vitest) | Passed (2026-12-11) | EMS-7 |
| FR-013 / US-008 | AC-008.1–AC-008.4 | TC-021, TC-022 | Yes (Playwright + Vitest) | Passed (2026-12-11) | EMS-8 |
| FR-014 / US-009 | AC-009.1–AC-009.4 | TC-023, TC-024, TC-025 | Yes (Playwright + Vitest) | Passed (2026-12-11) | EMS-9 |
| FR-016 / US-010 | AC-010.1, AC-010.3 | TC-026, TC-028 | Yes (Playwright + Vitest) | Passed (2026-12-11) | EMS-10 |
| FR-017 / US-010 | AC-010.2 | TC-027 | Yes (Playwright + Vitest) | Passed (2026-12-11) | EMS-10 |
| FR-018 / US-010 | AC-010.4 | TC-014, TC-028 | Yes (Playwright + Vitest) | Passed (2026-12-11) | EMS-10 |
| NFR-001 | Password hashing & no plaintext exposure | TC-001, TC-006 | Yes (Playwright + Vitest `$2b$12$`) | Passed (2026-12-11) | EMS-1, EMS-2 |
| NFR-002 | Secrets in env vars, `.env` gitignored | TC-006 | Automated + Git/secret check | Passed (2026-12-11) | EMS-2 |
| NFR-003 | Server-side auth & RBAC middleware | TC-009, TC-010, TC-011, TC-022, TC-025 | Yes (Playwright + Vitest) | Passed (2026-12-11) | EMS-4 |
| NFR-004 | Client/server validation & Prisma ORM | TC-002, TC-003, TC-004, TC-018, TC-019, TC-020 | Yes (Playwright + Vitest BVA) | Passed (2026-12-11) | EMS-1, EMS-7 |
| NFR-005 | Responsive usability | TC-029 | Yes (Playwright) | Passed (2026-12-11) | — |
| NFR-006 | Accessibility basics | TC-030 | Yes (Playwright) | Passed (2026-12-11) | — |
| NFR-007 | Consistent navigation & feedback | TC-001, TC-007, TC-017, TC-021, TC-024 | Yes (Playwright) | Passed (2026-12-11) | EMS-1..EMS-9 |
| NFR-008 | Runnable locally via documented setup | TC-006, TC-012 | Automated + `npm run build` | Passed (2026-12-11) | — |
| NFR-009 | Repeatable tests & isolated `e2e_test` DB | TC-001, TC-028 | Yes (Playwright + Vitest) | Passed (2026-12-11) | — |
| NFR-010 | Reports from actual Playwright execution | TC-001, TC-030 | Yes (`qa:report` + `qa:metrics`) | Passed (2026-12-11) | — |

## Coverage rules
- Requirement coverage = requirements with at least one linked test / total in-scope requirements (`18/18` FRs = `100%`; `10/10` NFRs = `100%`).
- Test execution coverage = executed test cases / planned test cases (`30/30` = `100%`).
- Pass rate = passed / executed × 100 (`30/30` = `100%`). Exclude Not Run from denominator.
- A requirement is not considered verified merely because a test is written; it must have an executed test with evidence.
