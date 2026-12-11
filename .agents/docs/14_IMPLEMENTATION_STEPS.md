# 14. How to Start in Antigravity — Step by Step

## Step 1 — Prepare the workspace
1. Create a folder named `event-management-system`.
2. Extract/copy this documentation pack into that folder under `docs/`.
3. Open that folder in Antigravity.
4. Ensure the workspace is trusted and Antigravity can read/write project files.
5. Do not paste all requirements as separate chat messages; the master prompt tells the agent to read the docs.

## Step 2 — Start with the master prompt
1. Open `docs/13_ANTIGRAVITY_MASTER_PROMPT.md`.
2. Copy the prompt section into Antigravity.
3. Ask it to read the documentation and create `IMPLEMENTATION_PLAN.md`.
4. Review the plan before allowing implementation. Confirm that scope remains limited to authentication, event CRUD and dashboard.

## Step 3 — Build in milestones
Ask Antigravity to complete one milestone at a time:
- Milestone A: workspace inspection and implementation plan.
- Milestone B: scaffold, Prisma schema, SQLite setup, migration and seed.
- Milestone C: registration, login, logout, protected routes and server-side role checks.
- Milestone D: event CRUD API, validation and API error handling.
- Milestone E: React dashboard, event list, forms, details and responsive styling.
- Milestone F: Playwright config, POM classes and tests mapped to TC IDs.
- Milestone G: AI agent prompt templates/workflow; optional orchestration.
- Milestone H: run tests, generate reports, update RTM and defect log.

After each milestone, ask: “Run the relevant checks, show the exact commands and outputs, fix failures, and summarize changed files before moving on.”

## Step 4 — Verify the application manually
- Register a standard user.
- Log in as the seeded Admin.
- Create, view, edit and delete an event.
- Log in as standard User and verify CRUD controls are unavailable.
- Verify direct API calls are also blocked for the standard User.
- Log out and try opening a protected route.

## Step 5 — Run Playwright
Use the actual scripts generated in `package.json`. Typical commands may look like:
```bash
npm install
npx playwright install
npm run test:e2e
npm run test:e2e:report
```
These are illustrative. Follow the final project README if commands differ. Start the app and database first unless Playwright `webServer` starts them automatically.

## Step 6 — Complete the academic evidence
- Update each test case status based on the actual run.
- Update RTM execution status.
- Save Playwright HTML report and failure traces/screenshots.
- Create defect reports only for confirmed product defects.
- Update quality metrics from actual result files.
- Prepare the final demo using `12_FINAL_DEMO.md`.

## Step 7 — Keep the scope under control
Do not let Antigravity add ticket booking, payments, attendee management, email notifications or complex event workflows unless your instructor explicitly approves a scope change. The project is about demonstrating software testing deliverables, not building a large commercial product.

## Important advice
Antigravity can generate code quickly, but generated code is not automatically correct. Review authentication, authorization, validation, test assertions and execution evidence yourself. Ask it to explain important implementation decisions and show test output rather than merely saying “completed”.
