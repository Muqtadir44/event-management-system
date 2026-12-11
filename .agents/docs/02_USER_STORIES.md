# 2. User Stories and Acceptance Criteria

Use the IDs below consistently in test cases and the RTM.

## Epic A — Account and access

### US-001: Register an account
As a visitor, I want to create an account so that I can access the system.
- AC-001.1: Name, email and password are required.
- AC-001.2: Email must have a valid format.
- AC-001.3: Password must contain at least 8 characters.
- AC-001.4: Duplicate email registration is rejected with a clear message.
- AC-001.5: A successful registration persists the user and does not expose the password.

### US-002: Log in
As a registered user, I want to log in so that I can access protected pages.
- AC-002.1: Valid credentials establish an authenticated session.
- AC-002.2: Invalid credentials are rejected without revealing whether the email exists.
- AC-002.3: Successful login navigates to the dashboard.

### US-003: Log out
As an authenticated user, I want to log out so that my session is ended.
- AC-003.1: Logout clears the authentication cookie/session.
- AC-003.2: Visiting a protected route after logout redirects to login or returns 401 from the API.

### US-004: Enforce role permissions
As an Admin, I want event management actions restricted to Admins so that standard users cannot change event data.
- AC-004.1: Admin can access create/edit/delete controls.
- AC-004.2: Standard User cannot see or invoke admin-only actions.
- AC-004.3: Direct API requests by a standard user receive 403.
- AC-004.4: Unauthenticated API requests receive 401.

## Epic B — Event discovery and management

### US-005: Browse events
As an authenticated user, I want to see the event list so that I can discover available events.
- AC-005.1: Event list displays title, date/time, venue and status.
- AC-005.2: Empty state is shown when no events exist.
- AC-005.3: Search filters events by title.
- AC-005.4: Invalid or unmatched searches show a useful empty state.

### US-006: View event details
As an authenticated user, I want to view an event's details so that I can understand its information.
- AC-006.1: Selecting an event opens its detail view.
- AC-006.2: All saved event fields are displayed accurately.
- AC-006.3: Unknown event IDs show a not-found state.

### US-007: Create an event
As an Admin, I want to create an event so that it appears in the system.
- AC-007.1: Admin can open the create form.
- AC-007.2: Valid required fields save successfully.
- AC-007.3: Missing title, venue, date/time or capacity is rejected.
- AC-007.4: End date/time earlier than or equal to start date/time is rejected.
- AC-007.5: Capacity must be a positive integer.
- AC-007.6: Newly created event appears in the list/dashboard.

### US-008: Update an event
As an Admin, I want to edit an event so that its details remain accurate.
- AC-008.1: Existing values populate the edit form.
- AC-008.2: Valid changes persist after save and reload.
- AC-008.3: Invalid changes are rejected and useful validation is shown.
- AC-008.4: A standard user cannot update through the API.

### US-009: Delete an event
As an Admin, I want to delete an event so that obsolete records can be removed.
- AC-009.1: Delete action asks for confirmation.
- AC-009.2: Cancel leaves the event unchanged.
- AC-009.3: Confirm removes the event from the list.
- AC-009.4: A standard user cannot delete through the API.

## Epic C — Dashboard

### US-010: View dashboard summary
As an authenticated user, I want a concise dashboard so that I can understand event activity.
- AC-010.1: Total, upcoming and past counts are displayed.
- AC-010.2: Recent/upcoming events are displayed.
- AC-010.3: Counts reflect persisted event data after create, update or delete.
- AC-010.4: Dashboard has loading, error and empty states.

## UI guidance
Use a restrained, elegant admin layout: left sidebar, top header, neutral background, clear typography, compact statistic cards, readable data table, consistent form controls, responsive navigation. Avoid excessive gradients, animations and decorative charts.
