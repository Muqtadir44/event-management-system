# 11. Quality Dashboard (Optional)

## Purpose
Summarize test health for the final demonstration. Metrics must be calculated from actual test and execution artifacts.

## Required metrics
- Requirement coverage: requirements linked to at least one test / total in-scope requirements.
- Verified requirement coverage: requirements with at least one passed executed test / total in-scope requirements.
- Execution progress: executed test cases / planned test cases.
- Pass rate: passed / executed × 100.
- Failure rate: failed / executed × 100.
- Open defects by severity.
- Defect distribution by module.
- Automation coverage: automated test cases / planned test cases.

## Dashboard layout
- Header with project name, build and last-run timestamp.
- KPI cards: total tests, executed, pass rate, open high/critical defects.
- Bar chart: pass/fail/skip by run or module.
- Table: latest failed tests and linked defects.
- Coverage panel: requirements covered vs uncovered.
- Filters: run, module, priority and status.

## Data integrity
- Use Playwright JSON/JUnit results and the RTM as sources.
- Show “No execution data” before the first run.
- Do not hardcode attractive sample metrics.
- Clearly label planned coverage separately from verified coverage.
- If this dashboard is not implemented, present the metric definitions and execution report instead.

## Implemented Artifacts & Live Snapshot (2026-12-11)
- **Generator Script:** `npm run qa:metrics` ([compute-quality-metrics.ts](file:///d:/FAST/applied-software-testing/project/event-management-system-25k8216/qa-agents/scripts/compute-quality-metrics.ts))
- **Machine-Readable Metrics:** [quality-metrics.json](file:///d:/FAST/applied-software-testing/project/event-management-system-25k8216/qa-agents/artifacts/quality-metrics.json)
- **Self-Contained HTML Dashboard:** [quality-dashboard.html](file:///d:/FAST/applied-software-testing/project/event-management-system-25k8216/qa-agents/artifacts/quality-dashboard.html)
- **Verified Snapshot (`test-results/results.json` from `2026-12-11T15:37:21.861Z`):**
  - Planned / Executed / Passed / Failed: `30 / 30 / 30 / 0` (`100%` pass rate)
  - Automation Coverage: `30 / 30` (`100%`)
  - Functional Requirements Verified: `18 / 18` (`100%`)
  - Open Product Defects: `0` (`1` closed automation issue `AUTO-001`)
