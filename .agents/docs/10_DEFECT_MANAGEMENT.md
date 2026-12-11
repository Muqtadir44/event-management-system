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
