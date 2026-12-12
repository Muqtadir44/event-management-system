# 10. Defect Management and Analysis

## 10.1 Defect lifecycle
New → Triaged → In Progress → Fixed → Retest → Closed
Alternative outcomes: Rejected, Duplicate, Deferred, Cannot Reproduce.

## 10.2 Severity
- **Critical:** Authentication bypass, privilege escalation, widespread data loss or application unusable.
- **High:** Core event CRUD blocked, unauthorized data modification, major incorrect data.
- **Medium:** Important feature partially fails with workaround.
- **Low:** Minor UI, wording or cosmetic issue.

## 10.3 Priority
- P0: Fix immediately before demonstration.
- P1: Fix before release/demo if in core scope.
- P2: Schedule when practical.
- P3: Cosmetic/backlog.

Severity describes impact; priority describes fix urgency. Do not treat them as interchangeable.

## 10.4 Defect report template
```text
Defect ID:
Title:
Module:
Reported by:
Date:
Environment / build:
Severity:
Priority:
Status:
Linked Requirement / User Story:
Linked Test Case:

Preconditions:
Steps to Reproduce:
1.
2.
3.

Expected Result:
Actual Result:
Reproducibility:
Evidence (screenshot / trace / logs):
Impact:
Workaround:
Suspected Root Cause (label as hypothesis unless confirmed):
Retest Notes:
```

## 10.5 Example defect — illustrative only, not a real finding
- ID: DEF-EXAMPLE-001
- Title: Standard user can invoke event deletion endpoint
- Severity: Critical
- Priority: P0
- Linked requirements: FR-008, BR-003
- Reproduction: Authenticate as a standard User; send DELETE request for an existing event.
- Expected: HTTP 403 and event remains.
- Actual: To be filled only after testing.
- Status: Example template; not an actual project defect.

## 10.6 Defect analysis
Group failures by module, severity, recurrence and root-cause category. Distinguish product defects from flaky automation, environment failures and bad test data. Re-run failed tests after fixes and add regression coverage.

## 10.7 Actual Project Defect & Automation Issue Log
- **Open Product Defects:** `0` (`Critical: 0`, `High: 0`, `Medium: 0`, `Low: 0`).
- **Resolved Automation Issues:** `1` (`AUTO-001` — closed after fix & full 30/30 regression pass).

```text
Defect / Issue ID: AUTO-001 (Jira: EMS-11)
Title: Strict-mode locator matched both 'Clear' and 'Clear filters' buttons on EventsPage
Module: events-crud (tests/e2e/pages/EventsPage.ts)
Reported by: Agent E (Execution & Defect Analyst)
Date: 2026-12-11
Environment / build: Windows, Chromium 159.0.8154.6, Playwright 1.65.2, isolated e2e_test schema
Severity: Low
Priority: P2
Status: Closed
Classification: Automation Issue (NOT a Product Defect)
Linked Requirement / User Story: FR-010, FR-018 / US-005
Linked Test Case: TC-014

Preconditions: Events page open with unmatched search query active.
Steps to Reproduce:
1. Search for 'NonExistentEventTitleXYZ999' on /events.
2. Click eventsPage.clearFiltersButton using regex /clear filters|clear/i.

Expected Result: Clicks 'Clear filters' button in the empty state and restores the 4 baseline events.
Actual Result: Playwright threw strict mode violation matching 2 buttons ('Clear' in search bar and 'Clear filters' in empty state).
Reproducibility: 100% prior to fix.
Evidence (screenshot / trace / logs): Initial run failure output in task-508 (EventsPage.ts:22).
Impact: Blocked TC-014 automation step only; application UI behaved correctly.
Workaround: None needed after fix.
Confirmed Root Cause: Broad case-insensitive regex locator in EventsPage.ts.
Retest Notes: Updated EventsPage.clearFiltersButton to page.getByRole('button', { name: 'Clear filters', exact: true }) and re-ran full Playwright suite; TC-014 and all 30/30 tests passed in 10.43s.
```
