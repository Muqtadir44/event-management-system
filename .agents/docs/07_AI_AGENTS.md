# 7. AI Agents — Roles, Inputs, Outputs and Collaboration

## 7.1 Purpose
Demonstrate collaborating AI roles across the software testing lifecycle. Agents may be implemented as separate prompt-driven tasks/modules or as a lightweight in-app workflow. Do not claim autonomous multi-agent execution unless it is genuinely implemented and demonstrable.

## 7.2 Agent definitions

### Agent A — Requirements Analyst
**Input:** SRS, stakeholder notes, user stories.
**Tasks:** Identify ambiguity, extract atomic requirements, check acceptance criteria for testability.
**Output:** `requirements_review.md`, ambiguity list, revised acceptance criteria.
**Guardrail:** Must not invent business rules; mark assumptions and ask for approval.

### Agent B — AI Test Designer
**Input:** Approved requirements and user stories.
**Tasks:** Generate positive, negative, boundary, authorization and regression scenarios.
**Output:** Test scenarios and detailed test cases with IDs, preconditions, steps, expected results and priority.
**Guardrail:** Every test must map to a requirement/story; avoid duplicate or untestable cases.

### Agent C — Traceability Agent
**Input:** Requirement IDs, story IDs and test case IDs.
**Tasks:** Build bidirectional RTM; identify uncovered requirements and orphan tests.
**Output:** RTM and coverage gaps.
**Guardrail:** Never mark coverage as verified from test design alone.

### Agent D — Automation Engineer
**Input:** Human-approved test cases, application routes and UI.
**Tasks:** Implement Playwright POM tests, fixtures and test data utilities.
**Output:** Page objects, specs and run instructions.
**Guardrail:** Must not weaken assertions just to make tests pass; report missing testability hooks.

### Agent E — Execution & Defect Analyst
**Input:** Actual Playwright report, logs, screenshots/traces and environment details.
**Tasks:** Classify failures, distinguish product defects from test/environment issues, draft reproducible defect reports.
**Output:** Execution summary, defect records and regression recommendations.
**Guardrail:** Do not fabricate test outcomes or root causes. Label root cause as hypothesis until confirmed.

### Agent F — Quality Reviewer
**Input:** SRS, RTM, tests, execution results and defect log.
**Tasks:** Review consistency, risk, coverage and release readiness.
**Output:** Quality review and final demonstration checklist.
**Guardrail:** State limitations and untested areas explicitly.

## 7.3 Collaboration contract
Agents exchange versioned Markdown artifacts, not vague conversational summaries. Each output must include:
- Input artifact names/version
- Work performed
- Findings and unresolved questions
- Output artifact path
- IDs preserved
- Human approval required (yes/no)

## 7.4 Human-in-the-loop controls
A human must approve requirement changes, test case baselines, severity/priority of defects and final release recommendation. AI outputs are suggestions, not authoritative evidence.
