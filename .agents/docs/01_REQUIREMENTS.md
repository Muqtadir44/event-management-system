# 1. Software Requirements Specification (SRS)

## 1.1 Purpose
The Event Management System (EMS) is a small web application for managing events. It is developed as the System Under Test (SUT) for an Applied Software Testing course. The project demonstrates requirements analysis, test design, traceability, UI automation, defect management and AI-assisted testing.

## 1.2 User roles
- **Guest:** Not authenticated. Can access registration and login pages only.
- **User:** Authenticated standard account. Can view the dashboard and browse event listings/details.
- **Admin:** Authenticated administrator. Can perform all event CRUD operations.

A user must not gain admin access by editing client-side state or request payloads.

## 1.3 Functional requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-001 | The system shall allow a visitor to register with name, email and password. | High |
| FR-002 | The system shall validate required fields, email format and password policy during registration. | High |
| FR-003 | The system shall prevent registration with an email address already in use. | High |
| FR-004 | The system shall allow registered users to log in using valid credentials. | High |
| FR-005 | The system shall reject invalid login credentials with a safe, non-revealing message. | High |
| FR-006 | The system shall allow an authenticated user to log out and invalidate the session. | High |
| FR-007 | The system shall restrict dashboard and event routes to authenticated users. | High |
| FR-008 | The system shall enforce Admin-only authorization for event create, update and delete operations on the server. | High |
| FR-009 | The system shall allow authenticated users to view a paginated or reasonably bounded list of events. | High |
| FR-010 | The system shall allow users to search events by title and filter by status/date where supported. | Medium |
| FR-011 | The system shall allow users to view an event's details. | High |
| FR-012 | The system shall allow Admins to create an event. | High |
| FR-013 | The system shall allow Admins to update an existing event. | High |
| FR-014 | The system shall allow Admins to delete an event after confirmation. | High |
| FR-015 | The system shall validate event fields and reject invalid dates/capacity. | High |
| FR-016 | The dashboard shall display total, upcoming and past event counts. | Medium |
| FR-017 | The dashboard shall display a recent/upcoming events section. | Medium |
| FR-018 | The system shall display clear loading, empty, success and error states. | Medium |

## 1.4 Non-functional requirements

| ID | Requirement |
|---|---|
| NFR-001 | Passwords shall be stored as secure hashes; plaintext passwords shall never be persisted or logged. |
| NFR-002 | Authentication secrets shall be stored in environment variables, not committed to source control. |
| NFR-003 | Protected API endpoints shall validate authentication and authorization server-side. |
| NFR-004 | Inputs shall be validated on both client and server; database access shall use Prisma parameterized operations. |
| NFR-005 | The interface shall be responsive at desktop and common mobile widths. |
| NFR-006 | UI controls shall have accessible labels, keyboard focus states and semantic elements. |
| NFR-007 | The application shall provide consistent navigation and feedback for success and failure. |
| NFR-008 | The project shall be runnable locally using documented setup commands. |
| NFR-009 | Automated tests shall be repeatable and use isolated test data where possible. |
| NFR-010 | Test reports shall be based on actual Playwright execution results. |

## 1.5 Data model

### User
- id: unique identifier
- name: required string
- email: required unique normalized email
- passwordHash: required string
- role: `USER` or `ADMIN`
- createdAt, updatedAt

### Event
- id: unique identifier
- title: required string, 3–100 characters
- description: optional string, maximum 2,000 characters
- startDateTime: required valid date/time
- endDateTime: required and later than startDateTime
- venue: required string, 2–150 characters
- capacity: required positive integer
- status: `UPCOMING`, `ONGOING`, `COMPLETED`, or `CANCELLED` (system may derive temporal status; document the chosen implementation)
- createdAt, updatedAt

Do not silently mix manually editable status with date-derived status. Choose and document one consistent rule.

## 1.6 Business rules
- BR-001: Email addresses are trimmed and normalized to lowercase before uniqueness checks.
- BR-002: Password minimum length is 8 characters.
- BR-003: Only Admin can create, edit or delete events.
- BR-004: Event end date/time must be later than start date/time.
- BR-005: Capacity must be a positive integer.
- BR-006: Deleting an event requires an explicit confirmation in the UI.
- BR-007: A logged-out user cannot access protected screens or APIs.
- BR-008: A standard user attempting an admin action receives HTTP 403; unauthenticated requests receive HTTP 401.

## 1.7 Out of scope
Payments, ticket issuance, attendee check-in, email/SMS notifications, third-party calendar integration, multi-tenant organizations, venue booking, and advanced analytics.

## 1.8 Assumptions and open decisions
- Single organization / single application instance.
- SQLite is suitable for a local academic demonstration.
- Seed admin credentials are for local development only and must be clearly documented.
- If the instructor expects registration for events, treat it as a separately approved scope change; do not add it silently.
