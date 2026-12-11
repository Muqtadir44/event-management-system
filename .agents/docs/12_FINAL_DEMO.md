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
- [ ] App starts from a clean setup.
- [ ] Seed admin and standard user accounts work.
- [ ] Sample events are available.
- [ ] CRUD can be demonstrated without manual database edits.
- [ ] Playwright suite runs from documented command.
- [ ] HTML report is generated.
- [ ] RTM statuses match actual run evidence.
- [ ] Defect log contains only real defects (examples clearly labelled).
- [ ] No API keys, tokens or real user data are visible.
- [ ] Explain which AI-agent steps are automated and which require human approval.

## Questions to prepare for
- Why use POM?
- How is role authorization tested beyond hiding buttons?
- How do test cases map to requirements?
- How are boundary and negative cases selected?
- How do you distinguish product defects from automation failures?
- What evidence proves the reported pass rate?
- What is the role of each AI agent?
