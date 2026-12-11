# Event Management System — AI-Assisted Applied Software Testing

This pack defines the project scope, requirements, test design, traceability, Playwright automation architecture, AI-agent responsibilities, execution evidence, defect management, optional orchestration/dashboard, and final demonstration.

## Project goal
Build a small, polished Event Management System and demonstrate a repeatable AI-assisted software testing lifecycle. The application is the system under test; the testing workflow is the academic focus.

## Recommended stack
- Frontend: React + TypeScript + Vite
- Styling: Tailwind CSS
- Backend: Node.js + Express + TypeScript
- Database: SQLite with Prisma ORM
- Authentication: bcrypt password hashing + JWT in secure HTTP-only cookie
- UI automation: Playwright + TypeScript using Page Object Model
- Reports: Playwright HTML report plus JSON/JUnit output where practical

If Antigravity detects an existing project, inspect and preserve its conventions instead of replacing it. Do not introduce extra frameworks without a clear reason.

## MVP boundaries
- Registration, login, logout, protected pages, role-based authorization.
- Admin can create, read, update, delete and search/filter events.
- Standard user can browse and view event details. No ticket payments, email/SMS, calendar sync, venue maps, or complex approval workflows.
- Dashboard shows event counts and recent/upcoming events.
- Seed a documented development admin account and sample events. Never use a real password.

## Suggested repository layout
```text
event-management-system/
  client/
  server/
  prisma/
  docs/
    00_README.md
    01_REQUIREMENTS.md
    02_USER_STORIES.md
    03_TEST_STRATEGY.md
    04_TEST_CASES.md
    05_RTM.md
    06_AUTOMATION_FRAMEWORK.md
    07_AI_AGENTS.md
    08_ORCHESTRATION.md
    09_TEST_EXECUTION_REPORT.md
    10_DEFECT_MANAGEMENT.md
    11_QUALITY_DASHBOARD.md
    12_FINAL_DEMO.md
    13_ANTIGRAVITY_MASTER_PROMPT.md
    14_IMPLEMENTATION_STEPS.md
  tests/
    e2e/
      pages/
      specs/
      fixtures/
      utils/
  playwright.config.ts
```

## Definition of done
1. App runs locally using documented commands.
2. Authentication and role restrictions work on both UI and API.
3. Event CRUD persists to SQLite and validates input.
4. Playwright tests use POM and cover positive, negative and authorization cases.
5. Requirements, test cases and RTM IDs are consistent.
6. Test report is generated from actual execution; never invent pass/fail results.
7. Known defects are recorded with reproducible steps and severity.
8. README includes setup, environment variables, seed credentials and test commands.
