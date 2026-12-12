import { execFileSync } from 'node:child_process';
import path from 'node:path';

const tsxCli = path.resolve('node_modules', 'tsx', 'dist', 'cli.mjs');

function runStage(label: string, args: string[]): void {
  console.log(`\n=== ${label} ===`);
  execFileSync(process.execPath, args, { stdio: 'inherit' });
}

function main(): void {
  const runTests = process.argv.includes('--run-tests');

  console.log('EMS AI Testing Lifecycle Orchestrator (08_ORCHESTRATION.md)');
  console.log(`Mode: ${runTests ? 'Full Execution + Analysis' : 'Artifact & Report Analysis'}`);

  runStage('Stage 1 — Agent C: Verify Bidirectional Traceability', [
    tsxCli,
    'qa-agents/scripts/verify-traceability.ts',
  ]);

  if (runTests) {
    runStage('Stage 2a — Vitest Unit & API Integration Suite', [
      path.resolve('node_modules', 'vitest', 'vitest.mjs'),
      'run',
    ]);
    runStage('Stage 2b — Playwright POM E2E Suite', [
      path.resolve('node_modules', 'playwright', 'cli.js'),
      'test',
    ]);
  } else {
    console.log('\n=== Stage 2 — Test Execution Skipped (pass --run-tests to execute Vitest + Playwright) ===');
  }

  runStage('Stage 3 — Agent E: Parse Execution Report & Triage Failures', [
    tsxCli,
    'qa-agents/scripts/parse-execution-report.ts',
  ]);

  runStage('Stage 4 — Agent F: Compute Quality Metrics & Dashboard', [
    tsxCli,
    'qa-agents/scripts/compute-quality-metrics.ts',
  ]);

  console.log(
    '\nOrchestration complete. Human review required before updating baseline docs or release sign-off (07_AI_AGENTS.md §7.4).',
  );
}

main();
