# 3. Test Strategy and AI Test Design Approach

## 3.1 Testing objectives
- Verify the functional requirements and user stories.
- Validate authentication and server-side role authorization.
- Test event CRUD, field validation, dashboard data and user feedback.
- Automate stable end-to-end flows using Playwright and Page Object Model.
- Demonstrate AI-assisted generation/review of scenarios, traceability and defect analysis while retaining human review.

## 3.2 Test levels
1. Unit tests: validation helpers, date rules, service functions.
2. API/integration tests: authentication, authorization and event endpoints.
3. UI end-to-end tests: user journeys through browser using Playwright.
4. Exploratory/manual tests: visual layout, keyboard navigation and edge cases.

## 3.3 Test types
Functional, negative, boundary, authorization/security, regression, responsive UI and basic accessibility checks.

## 3.4 Test design techniques
- Equivalence partitioning: valid/invalid email, password and event fields.
- Boundary value analysis: title lengths 2/3/100/101; capacity 0/1; password 7/8 characters.
- Decision table: authenticated/unauthenticated × Admin/User × CRUD action.
- State transition: logged out → logged in → logged out.
- Error guessing: duplicate email, stale event ID, invalid date ordering, direct API access, double-submit.

## 3.5 Test environment
- Local development environment.
- SQLite test database or isolated seeded database.
- Playwright-managed browser (Chromium required; Firefox/WebKit optional).
- Deterministic seed data with stable IDs or unique test-generated records.
- Use environment variables for base URL and test credentials.
- Never point destructive tests at production data.

## 3.6 Entry criteria
- Requirements and acceptance criteria reviewed.
- Application starts and database is initialized.
- Test data/seed script available.
- Playwright dependencies installed.

## 3.7 Exit criteria
- All High-priority test cases executed.
- No open Critical/High defects for the demonstrated scope.
- Test results and failures are recorded honestly.
- RTM updated with actual test execution status.
- Known limitations disclosed in the final demonstration.

## 3.8 Risk-based priority
- P0: Authentication bypass, privilege escalation, data corruption.
- P1: Core event CRUD failure, invalid data accepted, dashboard materially incorrect.
- P2: Search/filter issue, non-critical UI feedback.
- P3: Minor visual inconsistency.

## 3.9 AI test design workflow
1. Requirements Analyst extracts atomic requirements and acceptance criteria.
2. Test Designer proposes positive, negative, boundary and role-based cases.
3. Traceability Agent maps each requirement/story to test cases.
4. Human reviewer approves test cases before automation.
5. Automation Agent implements approved cases in Playwright POM.
6. Execution/Defect Agent summarizes actual run output and drafts defect records.
7. Human reviewer confirms severity, root-cause hypothesis and release recommendation.

AI-generated content is a draft, not proof. Validate all assertions against implemented behavior and approved requirements.
