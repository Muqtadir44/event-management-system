# 13. Antigravity Master Prompt

Copy the prompt below into Antigravity after opening a new, empty project folder (or the existing project folder you want it to inspect).

---

You are a senior full-stack engineer, software test architect and AI-assisted QA automation engineer. Build a complete, runnable academic project named **Event Management System (EMS)**. This is for an Applied Software Testing course. The goal is not only to build the application but to demonstrate the complete testing lifecycle described in the Markdown documents in `docs/`.

## First: inspect and plan
1. Inspect the current workspace before changing anything.
2. Read every Markdown file in `docs/`, especially requirements, user stories, test cases, RTM and automation framework.
3. If the workspace is empty, scaffold the recommended stack: React + TypeScript + Vite + Tailwind, Node.js + Express + TypeScript, Prisma + SQLite, bcrypt and JWT in an HTTP-only cookie, Playwright Test + TypeScript.
4. If an existing project is present, preserve its conventions and report any stack deviation before implementation.
5. Create `IMPLEMENTATION_PLAN.md` with milestones, file structure and acceptance checklist. Do not start by generating the entire application in one huge step.

## Product scope
Implement only the approved MVP:
- Register, login, logout.
- USER and ADMIN roles.
- Protected dashboard and event routes.
- Event list, details, search.
- Admin-only event create/read/update/delete.
- Dashboard counts: total, upcoming, past; recent/upcoming event list.
- Responsive, elegant dashboard with sidebar, header, statistic cards and clean tables/forms.
- Validation, empty/loading/error/success states.
Do not add ticket payments, attendee registration, notifications, external integrations or unrelated modules.

## Security and correctness
- Hash passwords with bcrypt; never store plaintext passwords.
- Normalize email and enforce uniqueness.
- Keep JWT secret in environment variables.
- Prefer secure HTTP-only cookies for browser authentication; configure SameSite and Secure appropriately for local vs production.
- Add server-side auth middleware and server-side role middleware.
- API must return 401 for unauthenticated and 403 for authenticated non-admin CRUD attempts.
- Validate every request on the server, not only in React.
- Validate event end > start and capacity is a positive integer.
- Do not expose password hashes or tokens in API responses/logs.
- Include safe error handling and avoid leaking stack traces in production mode.
- Add `.env.example`; never commit actual `.env` or secrets.

## UI expectations
- Professional, restrained design; no excessive animation or visual clutter.
- Use accessible labels, semantic buttons, visible focus states and responsive layout.
- Use consistent date/time formatting and timezone handling.
- Confirm before deleting an event.
- Keep components reusable but do not over-engineer.

## Database and seed
- Define Prisma User and Event models consistent with `01_REQUIREMENTS.md`.
- Provide migration/setup instructions and deterministic seed data.
- Create one development Admin and one standard User. Put clearly fake local-only credentials in README and environment/seed documentation. Do not use real personal credentials.
- Ensure seed can be safely rerun or document reset behavior.

## Testing deliverables
- Install and configure Playwright.
- Implement Page Object Model classes for login, registration, dashboard, event list and event form.
- Implement tests mapped to the IDs in `04_TEST_CASES.md`.
- Prioritize authentication, role authorization, event CRUD and validation.
- Use stable role/label/test-id locators; no fixed sleeps.
- Make tests independent and isolate test data.
- Add API-level tests or Playwright API requests to prove server-side 401/403 authorization.
- Generate Playwright HTML report and retain trace/screenshots on failures.
- Update docs only with facts verified from implementation and actual execution.
- Do not mark tests Passed unless they have actually run and passed.

## AI agents
Implement a demonstrable AI-assisted workflow using the roles defined in `07_AI_AGENTS.md`: Requirements Analyst, Test Designer, Traceability Agent, Automation Engineer, Execution & Defect Analyst and Quality Reviewer.
If no model API key or agent runtime is configured, do not fake live AI calls. Provide prompt templates and a clear human-triggered workflow that accepts the Markdown artifacts and produces reviewable outputs. If a model integration is implemented, keep keys server-side, use environment variables, handle unavailable service gracefully, and document exactly what is automated.
Orchestration is optional. If implemented, follow `08_ORCHESTRATION.md` and require human approval before changing baseline requirements or test cases.

## Engineering workflow
Work in milestones:
A. Workspace inspection and plan.
B. Project scaffold, database schema, migrations and seed.
C. Authentication and role authorization.
D. Event CRUD API and validation.
E. React UI and dashboard.
F. Playwright POM framework and automated tests.
G. AI-agent prompts/workflow and optional orchestration.
H. Actual test execution, defect analysis and documentation.
After each milestone:
- Run relevant checks.
- Fix errors before continuing.
- Summarize files changed, commands run, results and remaining issues.
- Do not silently skip failed commands.

## Completion criteria
- App runs locally using documented commands.
- All core user stories are implemented.
- Admin can complete event CRUD; User cannot mutate events.
- Playwright POM tests exist and run.
- Actual test report is generated.
- RTM and execution report are consistent with evidence.
- README has complete setup and run instructions.
- No fake AI output, fake metrics or fabricated defects.
- Provide a final summary with exact commands, local URLs, seed credentials, test results and known limitations.

Start by reading the docs and producing the implementation plan. Then ask for approval before proceeding to the scaffold if significant ambiguity or a conflicting existing codebase is found. Otherwise proceed milestone by milestone.
