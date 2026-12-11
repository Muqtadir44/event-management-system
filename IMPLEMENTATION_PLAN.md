# Implementation Plan — Event Management System (EMS)

**Course:** Applied Software Testing — MS Software Engineering  
**Milestone:** A — Workspace Inspection, Architecture & Testing Lifecycle Plan  
**Status:** Awaiting Human Approval before Milestone B (Scaffolding & Database Setup)

---

## 1. Project Overview & Academic Objective

The **Event Management System (EMS)** is a focused, clean System Under Test (SUT) built to demonstrate a **complete, evidence-backed AI-assisted software testing lifecycle** rather than a large commercial CRUD product. Every architectural and UI choice prioritizes clear testability, server-side security boundaries, deterministic test execution, bidirectional traceability, and verifiable reporting.

### Strict MVP Scope (per `01_REQUIREMENTS.md` & `02_USER_STORIES.md`)
- **Authentication & Role-Based Access Control (Epic A):**
  - Visitor registration with name, email, and password (`US-001`, `FR-001`–`FR-003`).
  - Login with email and password (`US-002`, `FR-004`–`FR-005`).
  - Logout invalidating session cookie (`US-003`, `FR-006`).
  - `USER` and `ADMIN` roles enforced server-side (`US-004`, `FR-007`–`FR-008`), returning HTTP `401` for unauthenticated requests and HTTP `403` for non-admin mutation attempts.
- **Event Discovery & Admin CRUD (Epic B):**
  - Authenticated event list with pagination/bounded results, title search, and status filtering (`US-005`, `FR-009`–`FR-010`).
  - Event details view and clean not-found handling (`US-006`, `FR-011`).
  - Admin-only event creation, update, and deletion with explicit confirmation dialog (`US-007`–`US-009`, `FR-012`–`FR-015`).
- **Dashboard Summary (Epic C):**
  - Total, upcoming, and past event counts plus recent/upcoming events table with loading, empty, and error states (`US-010`, `FR-016`–`FR-018`).
- **Explicitly Out of Scope:**
  - Ticket payments, attendee registration/check-in, email/SMS notifications, calendar sync, multi-tenant organizations, venue booking, and decorative analytics.

---

## 2. Verified MCP Environment Baseline

Both workspace-scoped MCP servers configured in `.agents/plugins/ems-mcp/mcp_config.json` were verified live in **read-only** mode:

| Integration | Status | Authentication | Access / Scope | Verified Live Details |
|---|---|---|---|---|
| **Supabase MCP (`ems-mcp_supabase`)** | Connected | OAuth 2.1 (`mcp-remote`) | Read-only (`read_only=true`), project-scoped | URL: `https://sgolkgmgqohqlqrikzyt.supabase.co` (`project_ref=sgolkgmgqohqlqrikzyt`); `public` schema currently has `0` tables. |
| **Atlassian / Jira MCP (`ems-mcp_atlassian`)** | Connected | OAuth 2.1 (`mcp-remote`) | Read-only verification performed | Site: `https://nu-team-rionoud1.atlassian.net` (`cloudId: d3b9e776-78f3-4791-a1e3-f443e9081bc5`); Project **`event-management-system`** (Key: **`EMS`**, ID: `10003`, team-managed `business` project, `0` issues, work types: `Task`, `Sub-task`). |

- Global `C:\Users\kalho\.gemini\config\mcp_config.json` is confirmed empty; all MCP definitions remain workspace-local under `.agents/plugins/ems-mcp/`.
- Zero secrets, PATs, or Jira API tokens are stored inside repository files.

---

## 3. Identified Technical Conflicts, Missing Requirements & Proposed Resolutions

### Conflict 1 — Database Engine (`SQLite` in Docs vs. Configured `Supabase PostgreSQL`)
- **Conflict:** `README.md`, `01_REQUIREMENTS.md` (§1.8), `03_TEST_STRATEGY.md` (§3.5), `13_ANTIGRAVITY_MASTER_PROMPT.md`, and `14_IMPLEMENTATION_STEPS.md` recommend `Prisma + SQLite`, whereas the workspace was explicitly configured with **Supabase PostgreSQL** (`sgolkgmgqohqlqrikzyt`). Furthermore, `TC-028` requires testing an empty database without destroying seeded demo data.
- **Proposed Resolution:** Retain **Node.js + Express + TypeScript + Prisma ORM + bcrypt + HTTP-only JWT cookies** (preserving all `NFR-001`–`NFR-004` and server-side `401`/`403` guarantees), set Prisma `provider = "postgresql"` targeting Supabase `sgolkgmgqohqlqrikzyt` via server-only `DATABASE_URL` / `DIRECT_URL` in `.env`, and isolate Playwright E2E runs using a dedicated PostgreSQL schema (`?schema=e2e_test` or a controlled test-schema reset utility) so `TC-028` never wipes `public` demo records. *(Requires user approval before enabling Supabase writes or running `prisma migrate`.)*

### Conflict 2 — Documentation Directory Path (`.agents/docs/` vs. `docs/`)
- **Conflict:** `README.md`, `08_ORCHESTRATION.md`, `13_ANTIGRAVITY_MASTER_PROMPT.md`, and `14_IMPLEMENTATION_STEPS.md` reference `docs/01_REQUIREMENTS.md`..`docs/14_IMPLEMENTATION_STEPS.md` (and `00_README.md`), while the files are stored in `.agents/docs/` (with `README.md`).
- **Proposed Resolution:** Treat `.agents/docs/` as the single canonical specification source (avoiding duplicate copies that drift) and point QA automation/orchestration scripts to `.agents/docs/`, writing generated QA execution/agent outputs into `qa-agents/artifacts/`.

### Conflict 3 — Jira Project `EMS` Work Types (`Task` / `Sub-task` only vs. `Epic` / `Story` / `Bug`)
- **Conflict:** Live Jira inspection shows project `EMS` (`event-management-system`) is a `business` space with only `Task` (`10013`) and `Sub-task` (`10014`) issue types, while `02_USER_STORIES.md` uses Epics/Stories and `10_DEFECT_MANAGEMENT.md` models Defects/Bugs.
- **Proposed Resolution:** Either (a) enable `Epic`, `Story`, and `Bug` work types in Jira Space Settings (or use a Jira Software project), OR (b) map User Stories and Defects cleanly onto `Task` + `Sub-task` using standardized prefixes (`[US-001]`, `[DEF-001]`) and labels (`story`, `defect`, `severity:critical`, `priority:P0`, `tc-010`). *(No Jira writes until approved.)*

### Ambiguity 4 — Event `status` Derivation vs. Manual `CANCELLED` & Dashboard Counts (`01_REQUIREMENTS.md` §1.5 & `FR-016`)
- **Ambiguity:** `01_REQUIREMENTS.md` §1.5 warns not to silently mix manually editable status with date-derived status, and `FR-016` requires `total`, `upcoming`, and `past` dashboard counts.
- **Chosen Rule:** Persist `isCancelled: Boolean @default(false)` in the database. Admins may explicitly cancel/uncancel an event, while non-cancelled events deterministically derive temporal status at the API service layer against server UTC `now`:
  - `isCancelled === true` → `CANCELLED`
  - `now < startDateTime` → `UPCOMING`
  - `startDateTime <= now <= endDateTime` → `ONGOING`
  - `now > endDateTime` → `COMPLETED`
- **Dashboard KPI Rule (`FR-016`):** `total` = count of all events; `upcoming` = `!isCancelled && startDateTime > now` (`UPCOMING`); `past` = `!isCancelled && endDateTime < now` (`COMPLETED`); API response also returns `ongoing` and `cancelled` counts for full transparency.

### Ambiguity 5 — Post-Registration Flow (`US-001`) & Privilege Escalation Guard (`01_REQUIREMENTS.md` §1.2)
- **Ambiguity:** `US-001` does not specify whether registration auto-authenticates or redirects to `/login`.
- **Chosen Rule:** `POST /api/auth/register` always assigns `role = 'USER'` (ignoring/stripping any client-supplied `role` per §1.2), normalizes `email = email.trim().toLowerCase()` (`BR-001`), hashes passwords with `bcrypt` (12 salt rounds), returns `201 Created` with `{ user: { id, name, email, role, createdAt } }` (never exposing `passwordHash`), and redirects the UI to `/login?registered=true` with a success banner so `TC-001` (register) and `TC-006` (login) test cleanly separated state transitions.

### Audit Finding 6 — Requirement & RTM Traceability Gaps (Pre-Implementation Agent A & C Review)
- `AC-001.5` (registration persists user and hides password) is exercised in `TC-001` but omitted from `05_RTM.md` row 1.
- `AC-004.2` (Standard `USER` cannot see Create/Edit/Delete UI buttons) has API coverage (`TC-010`, `TC-022`, `TC-025`) but lacks an explicit UI assertion in `04_TEST_CASES.md`.
- Boundary Value Analysis cases from `01_REQUIREMENTS.md` §1.5 & `03_TEST_STRATEGY.md` §3.4 (`title` 2/3/100/101 chars, `venue` 1/2/150/151 chars, `description` 2000/2001 chars, `endDateTime == startDateTime` per `AC-007.4`, negative/non-integer `capacity` per `BR-005`, mixed-case/whitespace duplicate email per `BR-001`) are not individually enumerated in `TC-001`–`TC-030`.
- `NFR-001`–`NFR-004` and `NFR-007`–`NFR-010` are not yet listed in `05_RTM.md`.
- **Resolution:** Preserve `TC-001`–`TC-030` unchanged; cover all BVA rules in Vitest unit + API tests, and have Agent B/C draft `TC-031`–`TC-035` + proposed RTM additions in `qa-agents/artifacts/requirements_review.md` for human sign-off before editing baseline docs (`07_AI_AGENTS.md` §7.4).

---

## 4. Dependencies Between Application & Testing Workflow

```mermaid
flowchart TD
    Docs["Baseline Docs (.agents/docs/01..05)"] --> AgentAC["Agent A & Agent C: Requirements Review & RTM Baseline"]
    AgentAC --> Gate1["Human Gate: Scope & Test Case Approval"]
    Gate1 --> AppBuild["App Implementation: Prisma + Express API + React UI"]
    AppBuild --> TestHooks["Testability Contract: 401/403 APIs, Labels, Roles, data-testid, E2E Schema"]
    TestHooks --> AgentD["Agent D: Vitest Unit/BVA + Playwright POM Suite"]
    AgentD --> Run["Actual Execution: HTML + JSON + JUnit + Traces"]
    Run --> AgentE["Agent E: Execution Report & Defect Triage (Markdown + Jira EMS)"]
    AgentE --> AgentF["Agent F: Quality Metrics & Release Readiness Review"]
```

### Key Architectural Dependencies Driven by Testing
1. **Playwright POM (`06_AUTOMATION_FRAMEWORK.md`) → React UI Contract:**
   - Stable semantic labels (`<label htmlFor=...>`), accessible button names, explicit route paths (`/login`, `/register`, `/dashboard`, `/events`, `/events/new`, `/events/:id`, `/events/:id/edit`), `role="alertdialog"` confirmation modal (`BR-006`), and targeted `data-testid` attributes (`stat-total`, `stat-upcoming`, `stat-past`, `event-row`, `empty-state`, `error-banner`).
2. **Authorization & Negative Tests (`TC-010`, `TC-011`, `TC-022`, `TC-025`) → Server Middleware:**
   - Independent server-side `requireAuth` (`401`) and `requireAdmin` (`403`) middleware so security holds even when bypassing React UI.
3. **Deterministic E2E & Empty DB (`TC-028`) → Test Data Isolation:**
   - Seed script (`prisma/seed.ts`) + isolated E2E reset helper targeting the test schema/records without corrupting demo data.
4. **Honest Reporting (`NFR-010`, `09_TEST_EXECUTION_REPORT.md`, `11_QUALITY_DASHBOARD.md`):**
   - Execution reports, RTM execution status, defect logs, and quality dashboard metrics are populated **only** by parsing real Playwright JSON/JUnit output after execution.

---

## 5. Proposed Folder Structure

```text
event-management-system-25k8216/
├── .agents/
│   ├── docs/                        # Provided academic specification pack (01–14 + README)
│   └── plugins/ems-mcp/             # Workspace-scoped Supabase + Jira MCP configuration
├── prisma/
│   ├── schema.prisma                # User & Event models (PostgreSQL / Supabase)
│   ├── migrations/                  # Versioned SQL migrations
│   └── seed.ts                      # Deterministic idempotent seed (local Admin + User + sample events)
├── server/
│   ├── src/
│   │   ├── app.ts                   # Express app setup (CORS, cookie-parser, routes, error handler)
│   │   ├── index.ts                 # HTTP server entrypoint
│   │   ├── config/env.ts            # Zod-validated server env vars (DATABASE_URL, JWT_SECRET, PORT)
│   │   ├── lib/prisma.ts            # PrismaClient singleton
│   │   ├── middleware/
│   │   │   ├── auth.ts              # requireAuth (401) & requireAdmin (403)
│   │   │   └── errorHandler.ts      # Safe JSON error formatting (no stack leaks in production)
│   │   ├── schemas/                 # Zod validation schemas (auth.schema.ts, event.schema.ts)
│   │   ├── services/                # auth.service.ts, event.service.ts (status derivation + counts)
│   │   └── routes/                  # auth.routes.ts, event.routes.ts, dashboard.routes.ts, health.routes.ts
│   └── tsconfig.json
├── client/
│   ├── src/
│   │   ├── api/client.ts            # Fetch client with credentials: 'include' & typed API errors
│   │   ├── context/AuthContext.tsx  # Session state (/api/auth/me), login, logout
│   │   ├── components/
│   │   │   ├── Layout.tsx           # Restrained sidebar + top header + responsive mobile menu
│   │   │   ├── ProtectedRoute.tsx   # Redirects unauthenticated users to /login (FR-007)
│   │   │   ├── StatCard.tsx         # Dashboard KPI cards (Total, Upcoming, Past)
│   │   │   └── ConfirmDialog.tsx    # Accessible delete confirmation dialog (BR-006)
│   │   ├── pages/
│   │   │   ├── LoginPage.tsx
│   │   │   ├── RegisterPage.tsx
│   │   │   ├── DashboardPage.tsx
│   │   │   ├── EventsListPage.tsx
│   │   │   ├── EventDetailPage.tsx
│   │   │   └── EventFormPage.tsx    # Admin Create/Edit form with client + server validation
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── vite.config.ts               # Proxies /api -> http://localhost:4000 in development
│   └── tsconfig.json
├── tests/
│   ├── unit/                        # Vitest unit tests (Zod BVA, status derivation, email normalization)
│   └── e2e/
│       ├── pages/                   # POM: BasePage, LoginPage, RegisterPage, DashboardPage, EventsPage, EventFormPage, EventDetailPage
│       ├── specs/                   # auth.spec.ts, authorization.spec.ts, events-crud.spec.ts, dashboard.spec.ts, accessibility-responsive.spec.ts
│       ├── fixtures/test.ts         # Isolated Admin/User contexts & test data helpers
│       └── utils/                   # apiClient.ts, testData.ts, dbReset.ts
├── qa-agents/                       # 6-Agent Testing Workflow (07_AI_AGENTS.md & 08_ORCHESTRATION.md)
│   ├── prompts/                     # 01_requirements_analyst.md .. 06_quality_reviewer.md
│   ├── scripts/                     # verify-traceability.ts, parse-execution-report.ts, compute-quality-metrics.ts
│   └── artifacts/                   # Versioned Markdown handoff artifacts & computed quality metrics JSON
├── playwright.config.ts             # HTML + JSON + JUnit reporters, trace/screenshot on failure
├── vitest.config.ts
├── .env.example                     # Safe placeholders only (never commit .env)
├── .gitignore
├── package.json                     # Workspace scripts (dev, build, db:migrate, db:seed, test:unit, test:e2e, qa:verify)
├── IMPLEMENTATION_PLAN.md
└── README.md
```

---

## 6. Database Design (`prisma/schema.prisma`)

- **Provider:** `postgresql` (Supabase project `sgolkgmgqohqlqrikzyt`), accessed strictly server-side via `DATABASE_URL` and `DIRECT_URL`. Frontend never holds DB credentials or Supabase secret/service-role keys.
- **Enum:** `Role { USER, ADMIN }`
- **`User` (`users` table):**
  - `id`: `String @id @default(uuid())`
  - `name`: `String` (trimmed, 2–100 chars)
  - `email`: `String @unique` (trimmed and lowercased per `BR-001`)
  - `passwordHash`: `String` (`bcrypt` cost 12; excluded from all API DTOs per `NFR-001`)
  - `role`: `Role @default(USER)`
  - `createdEvents`: `Event[]` (optional `createdById` audit relation)
  - `createdAt`, `updatedAt`: `DateTime`
- **`Event` (`events` table):**
  - `id`: `String @id @default(uuid())`
  - `title`: `String` (3–100 chars, indexed)
  - `description`: `String?` (max 2,000 chars)
  - `startDateTime`: `DateTime` (indexed)
  - `endDateTime`: `DateTime` (must be strictly greater than `startDateTime` per `BR-004`)
  - `venue`: `String` (2–150 chars)
  - `capacity`: `Int` (positive integer `>= 1` per `BR-005`)
  - `isCancelled`: `Boolean @default(false)` (supports explicit `CANCELLED` status alongside temporal derivation)
  - `createdById`: `String?` (`User` FK, `onDelete: SetNull`)
  - `createdAt`, `updatedAt`: `DateTime`
- **Deterministic Seed (`prisma/seed.ts`):**
  - Idempotent upsert of clearly fake local-only accounts (`admin@ems.local` / `AdminPass123!` as `ADMIN`, `user@ems.local` / `UserPass123!` as `USER`) plus sample `UPCOMING`, `ONGOING`, `COMPLETED`, and `CANCELLED` events.

---

## 7. API Architecture & Security Specification

### Session & Middleware
- JWT signed with `JWT_SECRET` (`HS256`, 8h expiry), stored in HTTP-only cookie `ems_token` (`httpOnly: true`, `sameSite: 'lax'`, `secure: NODE_ENV === 'production'`, `path: '/'`).
- `requireAuth`: returns `401` `{ error: { code: "UNAUTHENTICATED", message: "Authentication required" } }` if cookie/token is missing or invalid.
- `requireAdmin`: returns `403` `{ error: { code: "FORBIDDEN", message: "Admin privileges required" } }` if `req.user.role !== 'ADMIN'`.

### Endpoints
| Method & Path | Access | Behavior & Status Codes |
|---|---|---|
| `GET /api/health` | Public | Returns `200 { status: "ok" }` for health/readiness checks |
| `POST /api/auth/register` | Public | Validates name, email, password (`>= 8`), normalizes email, enforces `role: "USER"`, returns `201` (or `400` validation / `409` duplicate email) |
| `POST /api/auth/login` | Public | Verifies bcrypt hash, sets `ems_token` cookie, returns `200` user DTO (or `401` generic `"Invalid email or password"`) |
| `POST /api/auth/logout` | Any | Clears `ems_token` cookie, returns `200` |
| `GET /api/auth/me` | `requireAuth` | Returns `200` current user DTO (or `401`) |
| `GET /api/dashboard/summary` | `requireAuth` | Returns `200` `{ counts: { total, upcoming, past, ongoing, cancelled }, upcomingEvents }` |
| `GET /api/events` | `requireAuth` | Returns `200` bounded/paginated events supporting `?search=`, `?status=`, `?page=`, `?pageSize=` |
| `GET /api/events/:id` | `requireAuth` | Returns `200` event DTO with computed `status`, or `404` for unknown ID |
| `POST /api/events` | `requireAuth` + `requireAdmin` | Validates all fields (`BR-004`, `BR-005`), returns `201` (or `400`/`401`/`403`) |
| `PUT /api/events/:id` | `requireAuth` + `requireAdmin` | Validates all fields, returns `200` (or `400`/`401`/`403`/`404`) |
| `DELETE /api/events/:id` | `requireAuth` + `requireAdmin` | Deletes event, returns `200` (or `401`/`403`/`404`) |

---

## 8. Comprehensive Testing & AI-Assisted QA Strategy

### Multi-Level Test Pyramid
1. **Unit Tests (`tests/unit/` via Vitest):**
   - Equivalence partitioning & Boundary Value Analysis (`03_TEST_STRATEGY.md` §3.4): password `7` vs `8`; title `2`/`3`/`100`/`101`; venue `1`/`2`/`150`/`151`; description `2000`/`2001`; capacity `-1`/`0`/`1`/`1.5`; `endDateTime <= startDateTime`; email trim/lowercase normalization; temporal status derivation.
2. **API Authorization & Contract Tests (`tests/e2e/specs/authorization.spec.ts`):**
   - Playwright `APIRequestContext` proving `401` for guests (`TC-011`) and `403` for `USER` on `POST`/`PUT`/`DELETE /api/events` (`TC-010`, `TC-022`, `TC-025`), privilege-escalation payload rejection on `/api/auth/register`, and absence of `passwordHash` in responses.
3. **Browser E2E Suite (`tests/e2e/` via Playwright Test + TypeScript POM):**
   - Page Objects: `BasePage`, `LoginPage`, `RegisterPage`, `DashboardPage`, `EventsPage`, `EventFormPage`, `EventDetailPage`.
   - Specs covering all `TC-001`–`TC-030` (plus `AC-004.2` UI button visibility), zero fixed sleeps, isolated test records, desktop + mobile (`375×667`) checks (`TC-029`), and Tab/Enter keyboard accessibility checks (`TC-030`).
   - Outputs HTML (`playwright-report/`), JSON (`test-results/results.json`), JUnit (`test-results/junit.xml`), and failure traces/screenshots.

### 6-Agent AI Testing Lifecycle (`07_AI_AGENTS.md` & `08_ORCHESTRATION.md`)
- Implement versioned prompt templates (`qa-agents/prompts/`) and deterministic verification scripts (`qa-agents/scripts/`):
  - `verify-traceability.ts`: checks bidirectional mapping between `01_REQUIREMENTS.md`, `04_TEST_CASES.md`, `05_RTM.md`, and Playwright spec tags.
  - `parse-execution-report.ts`: transforms real `test-results/results.json` into execution tables and draft defect templates for any failures.
  - `compute-quality-metrics.ts`: calculates real requirement coverage, verified coverage, execution progress, pass/fail rates, and automation coverage (never hardcoded).
- With human approval, sync approved User Stories (`US-001`–`US-010`) and any confirmed real Defects (`10_DEFECT_MANAGEMENT.md`) to Jira project `EMS` via `ems-mcp_atlassian`.

---

## 9. Milestone Roadmap & Acceptance Checklist

- **Milestone A (Current):** Workspace & MCP inspection, conflict analysis, `IMPLEMENTATION_PLAN.md` → *Human Approval Gate*.
- **Milestone B:** Monorepo scaffold, Prisma PostgreSQL schema, `.env.example`, `.gitignore`, migration & seed → Verify DB tables via `ems-mcp_supabase` & seed execution.
- **Milestone C:** Express authentication (`register`, `login`, `logout`, `me`), `bcrypt`, HTTP-only JWT cookie, `requireAuth` (`401`) & `requireAdmin` (`403`) + unit/API checks.
- **Milestone D:** Event CRUD + Dashboard summary APIs, Zod server validation, status derivation + unit/API tests.
- **Milestone E:** React + Tailwind UI (Sidebar/Header layout, Auth pages, Dashboard, Events List/Search, Event Detail, Admin Form, Confirm Dialog, responsive & accessible states) + production build & typecheck.
- **Milestone F:** Playwright POM framework (`pages/`, `fixtures/`, `utils/`) + `TC-001`–`TC-030` specs + Vitest BVA unit suite.
- **Milestone G:** 6 AI Testing Agent prompt packs, traceability/metrics scripts, optional Quality Dashboard panel, and Jira `EMS` sync (with approval).
- **Milestone H:** Clean full execution, real Playwright HTML/JSON/JUnit evidence, honest defect triage (`10_DEFECT_MANAGEMENT.md` + Jira `EMS`), updated `05_RTM.md` & `09_TEST_EXECUTION_REPORT.md`, final `README.md` & `12_FINAL_DEMO.md` check.
