# 5. Requirements Traceability Matrix (RTM)

Legend: P = planned test coverage. Update execution status after real test runs.

| Requirement / Story | Related acceptance criteria | Test case IDs | Automation planned | Execution status |
|---|---|---|---|---|
| FR-001 / US-001 | AC-001.1 | TC-001, TC-002 | Yes | Not Run |
| FR-002 / US-001 | AC-001.2, AC-001.3 | TC-002, TC-003, TC-004 | Yes | Not Run |
| FR-003 / US-001 | AC-001.4 | TC-005 | Yes | Not Run |
| FR-004 / US-002 | AC-002.1, AC-002.3 | TC-006 | Yes | Not Run |
| FR-005 / US-002 | AC-002.2 | TC-007 | Yes | Not Run |
| FR-006 / US-003 | AC-003.1, AC-003.2 | TC-008 | Yes | Not Run |
| FR-007 / US-004 | AC-004.2, AC-004.4 | TC-009, TC-011 | Yes | Not Run |
| FR-008 / US-004 | AC-004.1–AC-004.4 | TC-010, TC-022, TC-025 | Yes | Not Run |
| FR-009 / US-005 | AC-005.1, AC-005.2 | TC-012 | Yes | Not Run |
| FR-010 / US-005 | AC-005.3, AC-005.4 | TC-013, TC-014 | Yes | Not Run |
| FR-011 / US-006 | AC-006.1–AC-006.3 | TC-015, TC-016 | Yes | Not Run |
| FR-012 / US-007 | AC-007.1, AC-007.2, AC-007.6 | TC-017 | Yes | Not Run |
| FR-015 / US-007 | AC-007.3–AC-007.5 | TC-018, TC-019, TC-020 | Yes | Not Run |
| FR-013 / US-008 | AC-008.1–AC-008.3 | TC-021 | Yes | Not Run |
| FR-014 / US-009 | AC-009.1–AC-009.3 | TC-023, TC-024 | Yes | Not Run |
| FR-016 / US-010 | AC-010.1, AC-010.3 | TC-026, TC-028 | Yes | Not Run |
| FR-017 / US-010 | AC-010.2 | TC-027 | Yes | Not Run |
| FR-018 / US-010 | AC-010.4 | TC-014, TC-028 | Yes | Not Run |
| NFR-005 | Responsive usability | TC-029 | Partial/manual | Not Run |
| NFR-006 | Accessibility basics | TC-030 | Partial/manual | Not Run |

## Coverage rules
- Requirement coverage = requirements with at least one linked test / total in-scope requirements.
- Test execution coverage = executed test cases / planned test cases.
- Pass rate = passed / executed × 100. Exclude Not Run from denominator.
- A requirement is not considered verified merely because a test is written; it must have an executed test with evidence.
