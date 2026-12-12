# 12. Final Demonstration Plan

Target duration: 8–12 minutes.

## Demo sequence
1. **Problem and scope (1 min):** Explain that EMS is a deliberately small application used to demonstrate an AI-assisted testing lifecycle.
2. **Application overview (2 min):** Show login, dashboard, event list and responsive layout.
3. **Authentication and authorization (1 min):** Demonstrate Admin and User roles; show that a User cannot perform admin CRUD actions.
4. **CRUD (2 min):** As Admin, create an event, view it, edit it and delete it.
5. **Test design and traceability (1 min):** Open AI-generated test cases and RTM; explain requirement-to-test mapping.
6. **Automation (2 min):** Run Playwright POM suite and show HTML report, screenshots/traces on failure.
7. **AI agents (1 min):** Explain each agent's role and show artifacts passed between them.
8. **Quality and limitations (1 min):** Show actual pass rate, open defects, coverage and known limitations.

## Demo preparation checklist
- [x] App starts from a clean setup (`npm run db:migrate:deploy`, `npm run db:seed`, `npm run dev`).
- [x] Seed admin (`admin@ems.local`) and standard user (`user@ems.local`) accounts work (verified via Vitest + Playwright).
- [x] Sample events are available (5 deterministic events seeded in `public.events`; isolated `e2e_test` schema for Playwright).
- [x] CRUD can be demonstrated without manual database edits (Admin UI + `/api/events`).
- [x] Playwright suite runs from documented command (`npm run test:e2e`, `30/30` passed).
- [x] HTML report is generated (`playwright-report/index.html` + `qa-agents/artifacts/quality-dashboard.html`).
- [x] RTM statuses match actual run evidence (`05_RTM.md` updated from `test-results/results.json`).
- [x] Defect log contains only real issues (`0` open product defects; closed automation issue `AUTO-001` recorded, `DEF-EXAMPLE-001` clearly labelled illustrative).
- [x] No API keys, tokens or real user data are visible (`.env` gitignored, `CLIENT_SECRET_HITS=0`).
- [x] Explain which AI-agent steps are automated and which require human approval (deterministic TypeScript orchestration scripts in `qa-agents/scripts/` + human-triggered prompt templates in `qa-agents/prompts/`).

## Questions to prepare for
- Why use POM?
- How is role authorization tested beyond hiding buttons?
- How do test cases map to requirements?
- How are boundary and negative cases selected?
- How do you distinguish product defects from automation failures?
- What evidence proves the reported pass rate?
- What is the role of each AI agent?
