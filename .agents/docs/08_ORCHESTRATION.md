# 8. Optional End-to-End AI Testing Orchestration

## 8.1 Goal
Provide one repeatable workflow that coordinates the AI testing roles and invokes Playwright. This is optional in the course deliverables; a documented and demonstrable semi-automated workflow is acceptable if full agent orchestration is not feasible.

## 8.2 Workflow
```text
Approved SRS + User Stories
          |
          v
Requirements Analyst
          |
          v
AI Test Designer ----> Human test-case approval
          |
          v
Traceability Agent --> RTM + coverage gaps
          |
          v
Automation Engineer --> Playwright POM suite
          |
          v
Playwright Test Execution
          |
          v
Execution & Defect Analyst --> report + draft defects
          |
          v
Quality Reviewer ----> human release decision
```

## 8.3 Orchestration stages
1. Validate required input files and IDs.
2. Generate/review test cases from approved requirements.
3. Check every in-scope requirement has at least one test.
4. Require human approval before generating or changing automation.
5. Run lint/type checks and Playwright suite.
6. Parse actual Playwright JSON/JUnit output.
7. Ask the Defect Analyst to summarize failures using logs and evidence.
8. Update RTM execution status and quality metrics.
9. Produce a final report with known limitations.

## 8.4 Failure handling
- Missing requirements: stop and request clarification.
- Orphan test case: flag for review.
- Playwright infrastructure failure: classify as Environment/Automation, not automatically as product defect.
- Failed assertion: investigate with trace/screenshot/API evidence.
- AI service unavailable: allow manual test execution and reporting.
- Never auto-delete data outside the isolated test database.

## 8.5 Academic demonstration
Show the input requirements, generated test cases, RTM, a Playwright run, a real failure or pass result, and the resulting report. If orchestration is only prompt-driven/manual, disclose that clearly.
