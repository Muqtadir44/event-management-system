import fs from 'node:fs';
import path from 'node:path';
import {
  ARTIFACTS_DIR,
  ensureDir,
  loadDefectsRegistry,
  parsePlaywrightResults,
  parseRequirements,
  parseRtm,
  parseTestCases,
  scanAutomatedSpecs,
} from './lib/parsers.js';

interface ModuleMetrics {
  module: string;
  total: number;
  passed: number;
  failed: number;
  skipped: number;
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderDashboardHtml(metrics: Record<string, unknown>, byModule: ModuleMetrics[]): string {
  const exec = metrics.execution as {
    hasExecutionData: boolean;
    startTime: string | null;
    playwrightVersion: string | null;
    baseURL: string | null;
    plannedTestCases: number;
    executed: number;
    passed: number;
    failed: number;
    skipped: number;
    passRatePct: number | null;
    failureRatePct: number | null;
    executionProgressPct: number;
  };
  const cov = metrics.coverage as {
    automationCoveragePct: number;
    automatedTestCases: number;
    functionalRequirementsTotal: number;
    functionalRequirementsCoveredInRtm: number;
    functionalRequirementsVerified: number;
    functionalCoveragePct: number;
    functionalVerifiedPct: number;
    nonFunctionalRequirementsTotal: number;
    nonFunctionalRequirementsCoveredInRtm: number;
    nonFunctionalRequirementsVerified: number;
  };
  const defects = metrics.defects as {
    openTotal: number;
    openCriticalOrHigh: number;
    openBySeverity: Record<string, number>;
    resolvedAutomationIssuesCount: number;
  };

  const passDisplay = exec.passRatePct !== null ? `${exec.passRatePct}%` : 'No execution data';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>EMS Quality Dashboard — Evidence Summary</title>
  <style>
    body { font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; background: #f8fafc; color: #0f172a; margin: 0; padding: 24px; }
    .container { max-width: 1080px; margin: 0 auto; }
    .header { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px 24px; margin-bottom: 20px; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; }
    h1 { margin: 0; font-size: 20px; }
    .meta { font-size: 13px; color: #475569; margin-top: 4px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-bottom: 20px; }
    .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px 20px; }
    .card-label { font-size: 12px; font-weight: 600; text-transform: uppercase; color: #64748b; }
    .card-value { font-size: 28px; font-weight: 700; margin-top: 8px; }
    .card-sub { font-size: 12px; color: #64748b; margin-top: 4px; }
    .panel { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px 24px; margin-bottom: 20px; }
    h2 { margin: 0 0 14px 0; font-size: 16px; }
    table { width: 100%; border-collapse: collapse; font-size: 14px; }
    th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid #e2e8f0; }
    th { font-size: 12px; text-transform: uppercase; color: #475569; background: #f8fafc; }
    .bar-wrap { background: #e2e8f0; height: 10px; border-radius: 999px; overflow: hidden; min-width: 140px; }
    .bar-pass { background: #10b981; height: 100%; }
    .badge { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 12px; font-weight: 600; }
    .badge-ok { background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; }
    .badge-warn { background: #fffbeb; color: #92400e; border: 1px solid #fde68a; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div>
        <h1>Event Management System — Quality Dashboard</h1>
        <div class="meta">
          Playwright ${escapeHtml(exec.playwrightVersion ?? 'N/A')} · Base URL: ${escapeHtml(exec.baseURL ?? 'N/A')} · Last Run: ${escapeHtml(exec.startTime ?? 'No execution data')}
        </div>
      </div>
      <div>
        <span class="badge ${exec.hasExecutionData && exec.failed === 0 ? 'badge-ok' : 'badge-warn'}">
          ${exec.hasExecutionData ? `${exec.passed}/${exec.executed} Passed` : 'No execution data'}
        </span>
      </div>
    </div>

    <div class="grid">
      <div class="card">
        <div class="card-label">Executed / Planned</div>
        <div class="card-value">${exec.executed} / ${exec.plannedTestCases}</div>
        <div class="card-sub">Execution progress: ${exec.executionProgressPct}%</div>
      </div>
      <div class="card">
        <div class="card-label">Pass Rate</div>
        <div class="card-value">${escapeHtml(passDisplay)}</div>
        <div class="card-sub">Failed: ${exec.failed} · Skipped: ${exec.skipped}</div>
      </div>
      <div class="card">
        <div class="card-label">Verified FR Coverage</div>
        <div class="card-value">${cov.functionalRequirementsVerified} / ${cov.functionalRequirementsTotal}</div>
        <div class="card-sub">Planned RTM: ${cov.functionalRequirementsCoveredInRtm}/${cov.functionalRequirementsTotal} (${cov.functionalCoveragePct}%)</div>
      </div>
      <div class="card">
        <div class="card-label">Open Critical/High Defects</div>
        <div class="card-value">${defects.openCriticalOrHigh}</div>
        <div class="card-sub">Total open: ${defects.openTotal} · Resolved automation issues: ${defects.resolvedAutomationIssuesCount}</div>
      </div>
    </div>

    <div class="panel">
      <h2>Results by Module</h2>
      <table>
        <thead>
          <tr><th>Module</th><th>Total</th><th>Passed</th><th>Failed</th><th>Pass Distribution</th></tr>
        </thead>
        <tbody>
          ${
            byModule.length === 0
              ? '<tr><td colspan="5">No execution data</td></tr>'
              : byModule
                  .map((m) => {
                    const pct = m.total > 0 ? Math.round((m.passed / m.total) * 100) : 0;
                    return `<tr>
                      <td>${escapeHtml(m.module)}</td>
                      <td>${m.total}</td>
                      <td>${m.passed}</td>
                      <td>${m.failed}</td>
                      <td><div class="bar-wrap"><div class="bar-pass" style="width:${pct}%"></div></div></td>
                    </tr>`;
                  })
                  .join('\n')
          }
        </tbody>
      </table>
    </div>

    <div class="panel">
      <h2>Planned vs. Verified Coverage (11_QUALITY_DASHBOARD.md)</h2>
      <table>
        <thead>
          <tr><th>Dimension</th><th>Planned / RTM Linked</th><th>Verified by Executed Pass</th></tr>
        </thead>
        <tbody>
          <tr>
            <td>Functional Requirements (FR-001–FR-018)</td>
            <td>${cov.functionalRequirementsCoveredInRtm} / ${cov.functionalRequirementsTotal} (${cov.functionalCoveragePct}%)</td>
            <td>${cov.functionalRequirementsVerified} / ${cov.functionalRequirementsTotal} (${cov.functionalVerifiedPct}%)</td>
          </tr>
          <tr>
            <td>Non-Functional Requirements (NFR-001–NFR-010)</td>
            <td>${cov.nonFunctionalRequirementsCoveredInRtm} / ${cov.nonFunctionalRequirementsTotal}</td>
            <td>${cov.nonFunctionalRequirementsVerified} / ${cov.nonFunctionalRequirementsTotal} (E2E automated)</td>
          </tr>
          <tr>
            <td>Playwright Automation Coverage</td>
            <td colspan="2">${cov.automatedTestCases} / ${exec.plannedTestCases} (${cov.automationCoveragePct}%)</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</body>
</html>
`;
}

function main(): void {
  ensureDir(ARTIFACTS_DIR);

  const { frIds, nfrIds } = parseRequirements();
  const plannedCases = parseTestCases();
  const rtmRows = parseRtm();
  const automatedSpecs = scanAutomatedSpecs();
  const report = parsePlaywrightResults();
  const defects = loadDefectsRegistry();

  const automatedTcSet = new Set(automatedSpecs.map((s) => s.tcId));
  const passedTcSet = new Set(
    report.cases.filter((c) => c.status === 'Passed').map((c) => c.tcId),
  );

  const rtmReqSet = new Set(rtmRows.flatMap((r) => r.reqIds));
  const frCoveredInRtm = frIds.filter((id) => rtmReqSet.has(id)).length;
  const nfrCoveredInRtm = nfrIds.filter((id) => rtmReqSet.has(id)).length;

  const verifiedReqSet = new Set<string>();
  for (const row of rtmRows) {
    const hasPassedTc = row.tcIds.some((tcId) => passedTcSet.has(tcId));
    if (hasPassedTc) {
      for (const reqId of row.reqIds) {
        verifiedReqSet.add(reqId);
      }
    }
  }

  const frVerified = frIds.filter((id) => verifiedReqSet.has(id)).length;
  const nfrVerified = nfrIds.filter((id) => verifiedReqSet.has(id)).length;

  const executed = report.cases.filter((c) => c.status !== 'Skipped').length;
  const passed = report.cases.filter((c) => c.status === 'Passed').length;
  const failed = report.cases.filter((c) => c.status === 'Failed').length;
  const skipped = report.cases.filter((c) => c.status === 'Skipped').length;

  const moduleMap = new Map<string, ModuleMetrics>();
  for (const c of report.cases) {
    const entry = moduleMap.get(c.module) ?? {
      module: c.module,
      total: 0,
      passed: 0,
      failed: 0,
      skipped: 0,
    };
    entry.total += 1;
    if (c.status === 'Passed') entry.passed += 1;
    else if (c.status === 'Failed') entry.failed += 1;
    else entry.skipped += 1;
    moduleMap.set(c.module, entry);
  }
  const byModule = Array.from(moduleMap.values());

  const openBySeverity = {
    Critical: defects.openProductDefects.filter((d) => d.severity === 'Critical').length,
    High: defects.openProductDefects.filter((d) => d.severity === 'High').length,
    Medium: defects.openProductDefects.filter((d) => d.severity === 'Medium').length,
    Low: defects.openProductDefects.filter((d) => d.severity === 'Low').length,
  };

  const metrics = {
    generatedAt: new Date().toISOString(),
    execution: {
      hasExecutionData: report.hasExecutionData,
      startTime: report.startTime,
      durationMs: report.durationMs,
      playwrightVersion: report.playwrightVersion,
      baseURL: report.baseURL,
      plannedTestCases: plannedCases.length,
      executed,
      passed,
      failed,
      skipped,
      notRun: Math.max(0, plannedCases.length - report.cases.length),
      executionProgressPct:
        plannedCases.length > 0 ? Number(((executed / plannedCases.length) * 100).toFixed(2)) : 0,
      passRatePct: executed > 0 ? Number(((passed / executed) * 100).toFixed(2)) : null,
      failureRatePct: executed > 0 ? Number(((failed / executed) * 100).toFixed(2)) : null,
    },
    coverage: {
      automatedTestCases: plannedCases.filter((tc) => automatedTcSet.has(tc.id)).length,
      automationCoveragePct:
        plannedCases.length > 0
          ? Number(
              (
                (plannedCases.filter((tc) => automatedTcSet.has(tc.id)).length /
                  plannedCases.length) *
                100
              ).toFixed(2),
            )
          : 0,
      functionalRequirementsTotal: frIds.length,
      functionalRequirementsCoveredInRtm: frCoveredInRtm,
      functionalRequirementsVerified: frVerified,
      functionalCoveragePct:
        frIds.length > 0 ? Number(((frCoveredInRtm / frIds.length) * 100).toFixed(2)) : 0,
      functionalVerifiedPct:
        frIds.length > 0 ? Number(((frVerified / frIds.length) * 100).toFixed(2)) : 0,
      nonFunctionalRequirementsTotal: nfrIds.length,
      nonFunctionalRequirementsCoveredInRtm: nfrCoveredInRtm,
      nonFunctionalRequirementsVerified: nfrVerified,
    },
    defects: {
      openTotal: defects.openProductDefects.length,
      openCriticalOrHigh: openBySeverity.Critical + openBySeverity.High,
      openBySeverity,
      resolvedAutomationIssuesCount: defects.resolvedAutomationIssues.length,
    },
    byModule,
  };

  const jsonPath = path.join(ARTIFACTS_DIR, 'quality-metrics.json');
  const htmlPath = path.join(ARTIFACTS_DIR, 'quality-dashboard.html');

  fs.writeFileSync(jsonPath, JSON.stringify(metrics, null, 2), 'utf8');
  fs.writeFileSync(htmlPath, renderDashboardHtml(metrics, byModule), 'utf8');

  console.log(
    `[Agent F] Quality metrics & dashboard generated -> ${path.relative(process.cwd(), jsonPath)}, ` +
      `${path.relative(process.cwd(), htmlPath)} (PassRate=${metrics.execution.passRatePct ?? 'N/A'}%, ` +
      `VerifiedFR=${frVerified}/${frIds.length})`,
  );
}

main();
