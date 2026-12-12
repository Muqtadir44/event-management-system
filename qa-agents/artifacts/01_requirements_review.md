# Agent A — Requirements Review & Ambiguity Resolution

## Collaboration Metadata (07_AI_AGENTS.md §7.3)
- **Input artifacts:** `.agents/docs/01_REQUIREMENTS.md`, `.agents/docs/02_USER_STORIES.md`, `.agents/docs/README.md`
- **Work performed:** Audited 18 Functional Requirements (`FR-001`–`FR-018`), 10 Non-Functional Requirements (`NFR-001`–`NFR-010`), 8 Business Rules (`BR-001`–`BR-008`), and 10 User Stories (`US-001`–`US-010`) for testability, ambiguity, and workspace alignment.
- **Findings and unresolved questions:** Identified 6 architecture/traceability items; baseline `.agents/docs/` remains unmodified pending Milestone H human review.
- **Output artifact path:** `qa-agents/artifacts/01_requirements_review.md`
- **IDs preserved:** `FR-001`–`FR-018`, `NFR-001`–`NFR-010`, `BR-001`–`BR-008`, `US-001`–`US-010`, `AC-001.1`–`AC-010.4`
- **Human approval required:** Yes

## Findings & Documented Resolutions
1. **Database Engine (`SQLite` vs. Configured `Supabase PostgreSQL`):**
   - *Finding:* `.agents/docs/` specifies SQLite (`01_REQUIREMENTS.md` §1.8), while the project workspace uses Supabase PostgreSQL (`sgolkgmgqohqlqrikzyt`).
   - *Resolution (Approved in Milestone B):* Prisma `postgresql` targeting Supabase with isolated `e2e_test` schema for automated tests so `TC-028` empty-DB runs never alter `public` demo data.
2. **Event Status Derivation Rule (`01_REQUIREMENTS.md` §1.5):**
   - *Finding:* §1.5 prohibits silently mixing manually editable status with date-derived status.
   - *Assumption / Rule:* Persist `isCancelled` (`Boolean`) for explicit cancellation; derive `UPCOMING`, `ONGOING`, and `COMPLETED` deterministically at the API layer against server UTC `now`. Dashboard `total`, `upcoming` (`UPCOMING`), and `past` (`COMPLETED`) match this single rule.
3. **Post-Registration Redirect (`US-001`):**
   - *Finding:* `US-001` does not specify post-registration navigation.
   - *Assumption / Rule:* `POST /api/auth/register` always assigns `role = 'USER'` (ignoring client `role`) and redirects UI to `/login?registered=true`, keeping `US-001` and `US-002` cleanly testable as distinct transitions.
4. **Baseline Traceability Gaps:**
   - `AC-001.5` (registration persists user without exposing password) and `NFR-001`–`NFR-004`, `NFR-007`–`NFR-010` are omitted from baseline `05_RTM.md`.
   - Detailed Boundary Value Analysis points from `03_TEST_STRATEGY.md` §3.4 (`title` 2/3/100/101, `venue` 1/2/150/151, `description` 2000/2001, `endDateTime == startDateTime`) are covered in Vitest unit/BVA suites (`tests/unit/`) and proposed as candidate E2E cases in `02_test_design_review.md`.
5. **Jira `EMS` Space Work Types:**
   - Live inspection via `ems-mcp_atlassian` confirmed `EMS` is a `business` space with `Task` and `Sub-task` types (`Epic`/`Story`/`Bug` not enabled).
6. **Documentation Directory Location:**
   - Baseline specification files reside in `.agents/docs/` rather than `docs/`.
