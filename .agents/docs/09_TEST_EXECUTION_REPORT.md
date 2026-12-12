# 9. Test Execution Report

> Populated strictly from actual Playwright execution (`test-results/results.json`) and Vitest verification runs.

## Run metadata
- Run ID: `pw-2026-12-11T15-37-21`
- Date/time: `2026-12-11T15:37:21.861Z` (Total Playwright duration: `335.0s` / `5.6m`)
- Application version / commit: `1.0.0` (Milestone F–H working tree)
- Environment: Windows (`Node v25.2.1`)
- Base URL: `http://127.0.0.1:5174` (isolated E2E API: `http://127.0.0.1:4100`)
- Browser and version: `Chromium 159.0.8154.6` (`Desktop Chrome`)
- Database: Supabase PostgreSQL 17.12 (isolated `schema=e2e_test`)
- Playwright version: `1.65.2`
- Executed by: `npm run test:e2e` (`tests/e2e/specs/*.spec.ts`)

## Summary

### Playwright E2E Suite (`TC-001`–`TC-030`)
| Metric | Value |
|---|---:|
| Planned test cases | 30 |
| Executed | 30 |
| Passed | 30 |
| Failed | 0 |
| Skipped | 0 |
| Not Run | 0 |
| Pass rate | 100.00% |

### Supplementary Vitest Unit & API Suite (`npm run test:unit`)
- `4/4` test files passed (`30/30` tests passed): `auth.schema.test.ts` (`6`), `auth.api.test.ts` (`8`), `event.schema.test.ts` (`8`), `event.api.test.ts` (`8`).

## Results by test case

| Test ID | Result | Duration | Evidence | Defect ID | Notes |
|---|---|---:|---|---|---|
| TC-001 | Passed | 9.60s | `test-results/results.json` (`auth.spec.ts`) | — | Redirect + login + no leaked password |
| TC-002 | Passed | 4.03s | `test-results/results.json` (`auth.spec.ts`) | — | Required field alerts rendered |
| TC-003 | Passed | 4.14s | `test-results/results.json` (`auth.spec.ts`) | — | Malformed email rejected |
| TC-004 | Passed | 4.03s | `test-results/results.json` (`auth.spec.ts`) | — | 7-char password rejected |
| TC-005 | Passed | 5.38s | `test-results/results.json` (`auth.spec.ts`) | — | Duplicate email rejected |
| TC-006 | Passed | 7.64s | `test-results/results.json` (`auth.spec.ts`) | — | Session cookie + `/dashboard` |
| TC-007 | Passed | 5.70s | `test-results/results.json` (`auth.spec.ts`) | — | Generic invalid credentials banner |
| TC-008 | Passed | 5.12s | `test-results/results.json` (`auth.spec.ts`) | — | Cookie cleared + `/api/auth/me` `401` |
| TC-009 | Passed | 6.40s | `test-results/results.json` (`authorization.spec.ts`) | — | Guest redirected to `/login` |
| TC-010 | Passed | 11.54s | `test-results/results.json` (`authorization.spec.ts`) | — | User `POST /api/events` → `403` + UI guard |
| TC-011 | Passed | 7.81s | `test-results/results.json` (`authorization.spec.ts`) | — | Guest `DELETE /api/events/:id` → `401` |
| TC-012 | Passed | 10.63s | `test-results/results.json` (`events-crud.spec.ts`) | — | 4 seeded events displayed |
| TC-013 | Passed | 9.07s | `test-results/results.json` (`events-crud.spec.ts`) | — | Title search filtered matching row |
| TC-014 | Passed | 10.43s | `test-results/results.json` (`events-crud.spec.ts`) | AUTO-001 (Closed) | Empty search state + Clear filters |
| TC-015 | Passed | 10.89s | `test-results/results.json` (`events-crud.spec.ts`) | — | Event detail fields verified |
| TC-016 | Passed | 9.28s | `test-results/results.json` (`events-crud.spec.ts`) | — | Unknown ID renders not-found state |
| TC-017 | Passed | 14.88s | `test-results/results.json` (`events-crud.spec.ts`) | — | Admin create persisted across reload |
| TC-018 | Passed | 7.76s | `test-results/results.json` (`events-crud.spec.ts`) | — | Missing title validation shown |
| TC-019 | Passed | 6.83s | `test-results/results.json` (`events-crud.spec.ts`) | — | End earlier than start rejected |
| TC-020 | Passed | 7.81s | `test-results/results.json` (`events-crud.spec.ts`) | — | Capacity `0` rejected |
| TC-021 | Passed | 25.13s | `test-results/results.json` (`events-crud.spec.ts`) | — | Admin edit persisted across reload |
| TC-022 | Passed | 10.65s | `test-results/results.json` (`authorization.spec.ts`) | — | User `PUT`/`PATCH` → `403`, unchanged |
| TC-023 | Passed | 9.17s | `test-results/results.json` (`events-crud.spec.ts`) | — | Cancel confirmation kept event |
| TC-024 | Passed | 16.09s | `test-results/results.json` (`events-crud.spec.ts`) | — | Confirm delete removed event (`404`) |
| TC-025 | Passed | 8.13s | `test-results/results.json` (`authorization.spec.ts`) | — | User `DELETE` → `403`, event intact |
| TC-026 | Passed | 16.16s | `test-results/results.json` (`dashboard.spec.ts`) | — | Counts matched API (`4 / 2 / 1`) |
| TC-027 | Passed | 12.66s | `test-results/results.json` (`dashboard.spec.ts`) | — | Upcoming list + detail navigation |
| TC-028 | Passed | 10.74s | `test-results/results.json` (`dashboard.spec.ts`) | — | Empty DB shows `0 / 0 / 0` + empty state |
| TC-029 | Passed | 18.69s | `test-results/results.json` (`accessibility-responsive.spec.ts`) | — | Desktop `1280x800` & mobile `375x667` OK |
| TC-030 | Passed | 16.29s | `test-results/results.json` (`accessibility-responsive.spec.ts`) | — | Tab/Enter keyboard navigation OK |

## Failure analysis
- **Final Run (`2026-12-11T15:37:21.861Z`):** `0` failures.
- **Prior Run History (Resolved):** During the initial full Playwright run, `TC-014` failed due to an automation locator strict-mode collision (`AUTO-001` / Jira `EMS-11`, classified as **Automation**, not a product defect), where `/clear filters|clear/i` matched both `"Clear"` and `"Clear filters"`. Updated `EventsPage.clearFiltersButton` to exact `'Clear filters'` and re-ran all 30 tests (`30/30` passed).

## Exit assessment
- High-priority cases executed: `100%` of `P0` and `P1` cases (`30/30` total).
- Critical/High defects open: `0` open product defects.
- Requirements with verified coverage: `18/18` FRs (`100%`) and `10/10` NFRs (`100%`).
- Known limitations: Playwright executed on Chromium only (Firefox/WebKit not executed); AI agents run via human-triggered prompt templates and deterministic TypeScript scripts; Supabase RLS advisory SQL pending user decision for PostgREST hardening.
- Recommendation: **Ready**

## Evidence
- Playwright HTML Report: `playwright-report/index.html`
- Playwright JSON Results: `test-results/results.json`
- Playwright JUnit XML: `test-results/junit.xml`
- Agent E Analysis & Agent F Quality Dashboard: `qa-agents/artifacts/05_execution_analysis.md`, `qa-agents/artifacts/quality-dashboard.html`
