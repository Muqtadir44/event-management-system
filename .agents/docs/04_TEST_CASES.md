# 4. Test Scenarios and Test Cases

## Conventions
- IDs: TC-xxx.
- Priority: P0 highest, then P1, P2.
- Status: Not Run until executed. Never mark Passed without evidence from an actual run.
- Test data: use unique emails and event titles per run where possible.

| Test ID | Story / Req | Scenario | Preconditions | Steps | Expected result | Priority |
|---|---|---|---|---|---|---|
| TC-001 | US-001 / FR-001 | Register with valid data | Guest | Open register; enter valid name/email/password; submit | Account created; no plaintext password exposed | P1 |
| TC-002 | US-001 / FR-002 | Required registration fields | Guest | Submit empty form | Required-field validation appears; no account created | P1 |
| TC-003 | US-001 / FR-002 | Invalid email format | Guest | Enter malformed email and submit | Email validation shown; request rejected | P1 |
| TC-004 | US-001 / FR-002 | Password below minimum | Guest | Enter 7-character password | Password validation shown; request rejected | P1 |
| TC-005 | US-001 / FR-003 | Duplicate email | Existing account | Register again with same email | Duplicate email rejected safely | P1 |
| TC-006 | US-002 / FR-004 | Login with valid credentials | Existing user | Enter correct credentials; submit | Session established; dashboard shown | P0 |
| TC-007 | US-002 / FR-005 | Login with invalid credentials | Existing user | Enter incorrect password | Login rejected with generic message | P0 |
| TC-008 | US-003 / FR-006 | Logout invalidates session | Logged in | Click logout; revisit dashboard | Session cleared; protected page inaccessible | P0 |
| TC-009 | US-004 / FR-007 | Guest opens protected route | Logged out | Navigate directly to dashboard URL | Redirect to login or equivalent access denial | P0 |
| TC-010 | US-004 / FR-008 | Standard user attempts create API | User token/session | POST event endpoint as User | HTTP 403; no event created | P0 |
| TC-011 | US-004 / FR-008 | Guest attempts delete API | No session | DELETE event endpoint | HTTP 401; event unchanged | P0 |
| TC-012 | US-005 / FR-009 | View event list | Logged in; seeded events | Open Events page | Event rows show expected core fields | P1 |
| TC-013 | US-005 / FR-010 | Search by title | Logged in; known event | Search exact/partial title | Matching event(s) shown | P2 |
| TC-014 | US-005 / FR-018 | Search with no matches | Logged in | Search unique nonexistent title | Useful empty state shown | P2 |
| TC-015 | US-006 / FR-011 | View event detail | Event exists | Open event details | Saved fields match source data | P1 |
| TC-016 | US-006 / FR-011 | Open unknown event | Logged in | Navigate to unknown event ID | Not-found state; no crash | P2 |
| TC-017 | US-007 / FR-012 | Admin creates valid event | Admin logged in | Open create; enter valid values; save | Event persists and appears in list | P0 |
| TC-018 | US-007 / FR-015 | Create with missing title | Admin logged in | Submit form without title | Validation shown; event not created | P1 |
| TC-019 | US-007 / FR-015 | End before start | Admin logged in | Enter end earlier than start; save | Validation shown; API rejects invalid event | P1 |
| TC-020 | US-007 / FR-015 | Capacity is zero | Admin logged in | Enter capacity 0; save | Validation shown; event not created | P1 |
| TC-021 | US-008 / FR-013 | Admin updates event | Admin; event exists | Edit title/venue; save; reload | Updated values persist | P0 |
| TC-022 | US-008 / FR-008 | User attempts update API | User; event exists | Send PUT/PATCH request | HTTP 403; data unchanged | P0 |
| TC-023 | US-009 / FR-014 | Admin cancels delete | Admin; event exists | Click delete; cancel confirmation | Event remains | P1 |
| TC-024 | US-009 / FR-014 | Admin confirms delete | Admin; event exists | Click delete; confirm | Event removed from list and API | P0 |
| TC-025 | US-009 / FR-008 | User attempts delete API | User; event exists | Send DELETE request | HTTP 403; event remains | P0 |
| TC-026 | US-010 / FR-016 | Dashboard summary counts | Seeded known data | Open dashboard | Counts equal database/API result | P1 |
| TC-027 | US-010 / FR-017 | Dashboard recent events | Seeded events | Open dashboard | Expected recent/upcoming events shown | P2 |
| TC-028 | US-010 / FR-018 | Dashboard empty state | Empty test database | Open dashboard | Zero counts and useful empty state | P2 |
| TC-029 | NFR-005 | Responsive layout | App available | Test at desktop and mobile viewport | Navigation/content remain usable; no critical overflow | P2 |
| TC-030 | NFR-006 | Keyboard form navigation | App available | Use Tab/Enter through login and event form | Focus visible; controls operable and labelled | P2 |

## Additional API assertions
For authentication and CRUD endpoints, assert HTTP status, response schema, persistence and authorization. Do not rely only on UI hiding buttons. Confirm the server rejects unauthorized requests.

## Test execution record
For each test, capture: run date, environment, browser, result, evidence path, linked defect ID (if failed), and notes. Update status only after execution.
