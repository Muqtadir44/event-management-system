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
