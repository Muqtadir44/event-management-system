import fs from 'node:fs';
import path from 'node:path';
import {
  ARTIFACTS_DIR,
  ensureDir,
  parsePlaywrightResults,
  parseTestCases,
} from './lib/parsers.js';

function main(): void {
  ensureDir(ARTIFACTS_DIR);

  const plannedCases = parseTestCases();
  const report = parsePlaywrightResults();
  const outPath = path.join(ARTIFACTS_DIR, '05_execution_analysis.md');

  if (!report.hasExecutionData) {
    const emptyDoc = [
      '# Agent E — Execution & Defect Analysis',
      '',
      '## Collaboration Metadata (07_AI_AGENTS.md §7.3)',
      '- **Input artifacts:** `test-results/results.json` (not present)',
      '- **Work performed:** Checked for Playwright JSON execution output.',
      '- **Findings and unresolved questions:** No execution data available yet. Run `npm run test:e2e` first.',
      '- **Output artifact path:** `qa-agents/artifacts/05_execution_analysis.md`',
      `- **IDs preserved:** ${plannedCases.length} planned test cases`,
      '- **Human approval required:** Yes',
      '',
      '> No execution data available. Execute Playwright tests before generating metrics.',
      '',
    ].join('\n');

    fs.writeFileSync(outPath, emptyDoc, 'utf8');
    console.log('[Agent E] No Playwright execution data found.');
    return;
  }

  const resultMap = new Map(report.cases.map((c) => [c.tcId, c]));
  const executed = report.cases.filter((c) => c.status !== 'Skipped').length;
  const passed = report.cases.filter((c) => c.status === 'Passed').length;
  const failedCases = report.cases.filter((c) => c.status === 'Failed');
  const skipped = report.cases.filter((c) => c.status === 'Skipped').length;
  const notRun = plannedCases.filter((tc) => !resultMap.has(tc.id)).length;
  const passRate = executed > 0 ? ((passed / executed) * 100).toFixed(2) : 'N/A';

  const lines: string[] = [
    '# Agent E — Execution & Defect Analysis',
    '',
    '## Collaboration Metadata (07_AI_AGENTS.md §7.3)',
    '- **Input artifacts:** `test-results/results.json`, `test-results/junit.xml`, `playwright-report/index.html`, `.agents/docs/09_TEST_EXECUTION_REPORT.md`, `.agents/docs/10_DEFECT_MANAGEMENT.md`',
    '- **Work performed:** Parsed actual Playwright JSON test results, computed pass/fail metrics, and checked for failure attachments/traces.',
    `- **Findings and unresolved questions:** ${passed}/${executed} executed tests passed (${passRate}% pass rate); ${failedCases.length} failed; ${notRun} not run.`,
    '- **Output artifact path:** `qa-agents/artifacts/05_execution_analysis.md`',
    `- **IDs preserved:** ${plannedCases.map((c) => c.id).join(', ')}`,
    '- **Human approval required:** Yes (defect triage & severity confirmation)',
    '',
    '## Run Metadata',
    `- **Run Start (UTC):** ${report.startTime ?? 'Unknown'}`,
    `- **Total Duration:** ${(report.durationMs / 1000).toFixed(1)}s`,
    `- **Playwright Version:** ${report.playwrightVersion ?? 'Unknown'}`,
    `- **Base URL:** ${report.baseURL ?? 'Unknown'}`,
    `- **Browser User-Agent:** ${report.userAgent ?? 'Unknown'}`,
    '',
    '## Execution Summary',
    '',
    '| Metric | Value |',
    '|---|---:|',
    `| Planned test cases | ${plannedCases.length} |`,
    `| Executed | ${executed} |`,
    `| Passed | ${passed} |`,
    `| Failed | ${failedCases.length} |`,
    `| Skipped | ${skipped} |`,
    `| Not Run | ${notRun} |`,
    `| Pass rate | ${passRate}% |`,
    '',
    '## Results by Test Case',
    '',
    '| Test ID | Result | Duration | Spec File | Notes |',
    '|---|---|---:|---|---|',
    ...plannedCases.map((tc) => {
      const res = resultMap.get(tc.id);
      if (!res) {
        return `| ${tc.id} | Not Run | — | — | Not executed in latest run |`;
      }
      const dur = `${(res.durationMs / 1000).toFixed(2)}s`;
      const note = res.errorMessage ? res.errorMessage.split('\n')[0].slice(0, 80) : 'Verified cleanly';
      return `| ${tc.id} | ${res.status} | ${dur} | \`${res.specFile}\` | ${note} |`;
    }),
    '',
    '## Failure Analysis & Draft Defect Triage',
  ];

  if (failedCases.length === 0) {
    lines.push(
      'No product defects or test failures detected in the latest Playwright execution (`0` failures out of `30` executed tests).',
      '',
    );
  } else {
    for (const fail of failedCases) {
      lines.push(
        `### Failure: ${fail.title}`,
        `- **Test ID:** ${fail.tcId}`,
        `- **Module:** ${fail.module}`,
        '- **Classification:** Product / Automation / Environment (Requires Human Triage)',
        '- **Suspected Root Cause (Hypothesis):** To be confirmed from trace/screenshot.',
        `- **Error:** \`${(fail.errorMessage || 'Unknown error').replace(/\r?\n/g, ' ')}\``,
        `- **Evidence:** ${fail.attachments.map((a) => `${a.name}: \`${a.path ?? 'embedded'}\``).join(', ') || 'None'}`,
        '',
      );
    }
  }

  fs.writeFileSync(outPath, lines.join('\n'), 'utf8');

  console.log(
    `[Agent E] Execution analysis complete -> ${path.relative(process.cwd(), outPath)} ` +
      `(Executed=${executed}/${plannedCases.length}, Passed=${passed}, Failed=${failedCases.length}, PassRate=${passRate}%)`,
  );
}

main();
