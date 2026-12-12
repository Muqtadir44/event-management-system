# Event Management System (EMS) — AI-Assisted Applied Software Testing

Academic capstone project for **Applied Software Testing (MS Software Engineering)**.  
The Event Management System is a focused, full-stack System Under Test (SUT) designed to demonstrate a complete, evidence-driven AI-assisted software testing lifecycle: requirements analysis, test design, bidirectional traceability, Playwright Page Object Model (POM) + Vitest automation, real execution reporting, defect management, and quality metrics.

---

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite 6, Tailwind CSS, React Router v6, Lucide Icons
- **Backend:** Node.js, Express, TypeScript, Zod validation
- **Database & ORM:** Supabase PostgreSQL + Prisma ORM (`prisma/schema.prisma`)
- **Authentication & RBAC:** `bcryptjs` (12 rounds) + JWT (`HS256`) stored in HTTP-only `ems_token` cookie; server-side `requireAuth` (`401`) and `requireAdmin` (`403`) middleware
- **Testing & QA:** Vitest (unit, BVA & isolated API integration tests), Playwright Test + TypeScript (POM E2E suite with HTML, JSON, JUnit reports and failure traces/screenshots), and 6-agent QA prompt/orchestration scripts (`qa-agents/`)

---

## MVP Scope & Business Rules

- **Roles:** `Guest` (register/login only), `USER` (read-only dashboard & event discovery), `ADMIN` (full event CRUD).
- **Implemented Features:** Registration (`US-001`), Login (`US-002`), Logout (`US-003`), Server-side RBAC (`US-004`), Event List & Title/Status Search (`US-005`), Event Details & 404 handling (`US-006`), Admin Create/Update/Delete with Confirmation Dialog (`US-007`–`US-009`), Dashboard KPI Summary & Recent/Upcoming Events (`US-010`).
- **Event Status Rule:** `isCancelled` persists explicit cancellations (`CANCELLED`); active events deterministically derive `UPCOMING`, `ONGOING`, or `COMPLETED` from `startDateTime` / `endDateTime` relative to server UTC `now`.
- **Database Constraints:** PostgreSQL `CHECK` constraints enforce `capacity > 0` (`BR-005`) and `end_date_time > start_date_time` (`BR-004`).

---

## Setup & Local Run Instructions

### 1. Install Dependencies & Playwright Browser
```bash
npm install
npx playwright install chromium
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` (`.env` is gitignored — **never commit secrets**):
```bash
cp .env.example .env
```
Populate the following in `.env`:
- `DATABASE_URL` & `DIRECT_URL` — Supabase Transaction Pooler (`6543`, `?pgbouncer=true&schema=public`) and Session Pooler (`5432`, `?schema=public`)
- `TEST_DATABASE_URL` & `TEST_DIRECT_URL` — Same Supabase pooler strings targeting `?schema=e2e_test` (isolates automated tests from `public` demo data)
- `JWT_SECRET` — Minimum 32-character random secret

### 3. Deploy Migrations, Seed Demo Data & Sync Isolated Test Schema
```bash
npm run db:generate
npm run db:migrate:deploy
npm run db:seed
npm run db:test:setup
```

### 4. Start Development Servers
```bash
npm run dev
```
- **Frontend UI (Vite):** `http://localhost:5173` (proxies `/api` to `:4000`)
- **Backend API (Express):** `http://localhost:4000` (`GET /api/health`)

### Local Demo Seed Credentials (Fake Local-Only Accounts)
| Role | Email | Password |
|---|---|---|
| `ADMIN` | `admin@ems.local` | `AdminPass123!` |
| `USER` | `user@ems.local` | `UserPass123!` |

*(Both accounts are created idempotently by `prisma/seed.ts` for local demonstration only.)*

---

## Testing & AI QA Orchestration Commands

| Command | Purpose |
|---|---|
| `npm run typecheck` | Typecheck `server` (+ `qa-agents/scripts`), `client`, and `tests/e2e` |
| `npm run build` | Run full typecheck, Vite client production build, and Express TypeScript build |
| `npm run test:unit` | Run Vitest unit, BVA, and isolated `e2e_test` API integration tests (`30` tests) |
| `npm run test:e2e` | Run Playwright POM E2E suite on isolated ports (`127.0.0.1:5174` / `4100`, `schema=e2e_test`, `30` tests) |
| `npm run test:e2e:headed` | Run Playwright suite in headed Chromium |
| `npm run test:e2e:ui` | Open Playwright interactive UI runner |
| `npm run test:e2e:report` | Open generated Playwright HTML report (`playwright-report/index.html`) |
| `npm run qa:trace` | Run Agent C bidirectional RTM & spec traceability audit (`qa-agents/artifacts/03_traceability_audit.md`) |
| `npm run qa:report` | Run Agent E parser on `test-results/results.json` (`qa-agents/artifacts/05_execution_analysis.md`) |
| `npm run qa:metrics` | Run Agent F metrics & HTML quality dashboard generator (`qa-agents/artifacts/quality-dashboard.html`) |
| `npm run qa:orchestrate` | Run Stages 1–4 across existing reports (pass `-- --run-tests` to also execute Vitest + Playwright) |

---

## Verified Execution Summary

- **Vitest Unit & Isolated API Suite (`npm run test:unit`):** `30/30` passed across 4 files (`auth.schema`, `auth.api`, `event.schema`, `event.api`).
- **Playwright POM E2E Suite (`npm run test:e2e`):** `30/30` passed (`100.00%`) in Chromium covering `TC-001` through `TC-030` (`test-results/results.json`, `test-results/junit.xml`, `playwright-report/index.html`).
- **Requirements Traceability (`.agents/docs/05_RTM.md`):** `18/18` FRs (`100%`) and `10/10` NFRs mapped and verified.
- **Defects:** `0` open product defects (`1` closed automation locator issue `AUTO-001` fixed in `tests/e2e/pages/EventsPage.ts`).
- **Quality Dashboard:** Open `qa-agents/artifacts/quality-dashboard.html` in a browser to inspect real computed metrics.

---

## Workspace MCP & Documentation Structure

- **Documentation Pack:** `.agents/docs/` (`01_REQUIREMENTS.md` through `14_IMPLEMENTATION_STEPS.md`)
- **Workspace-Scoped MCP Config:** `.agents/plugins/ems-mcp/mcp_config.json`
  - **Supabase MCP (`ems-mcp_supabase`):** Read-only (`read_only=true`), scoped to `sgolkgmgqohqlqrikzyt` (`https://sgolkgmgqohqlqrikzyt.supabase.co`).
  - **Atlassian Jira MCP (`ems-mcp_atlassian`):** Connected to `https://nu-team-rionoud1.atlassian.net` space **`EMS` (`event-management-system`)**, containing synced User Stories `US-001`–`US-010` (`EMS-1`–`EMS-10`) and automation issue `AUTO-001`.
- **AI Testing Agents:** Human-triggered prompt templates in `qa-agents/prompts/` and handoff artifacts in `qa-agents/artifacts/`.

---

## Known Limitations

1. **Browser Matrix:** Playwright E2E tests were executed on **Chromium** only; Firefox and WebKit were not run.
2. **AI Agent Runtime:** The 6-agent lifecycle (`07_AI_AGENTS.md`) uses structured human-triggered prompt templates and deterministic TypeScript analysis scripts rather than autonomous external LLM API calls.
3. **Supabase RLS Advisory:** `ems-mcp_supabase` flagged Row Level Security (RLS) disabled on PostgreSQL tables (`public.*` and `e2e_test.*`). Express connects server-side via Prisma (`postgres`), and client code never holds Supabase keys; run the `ENABLE ROW LEVEL SECURITY` statements from Milestone B in Supabase SQL Editor if you want to block PostgREST `anon`/`authenticated` Data API access.
4. **Jira `EMS` Space Work Types:** `EMS` is configured as a team-managed `business` project exposing `Task` and `Sub-task` work types, so User Stories and `AUTO-001` are tracked as labeled `Task` items.
