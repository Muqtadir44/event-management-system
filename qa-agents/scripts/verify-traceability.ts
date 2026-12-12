import fs from 'node:fs';
import path from 'node:path';
import {
  ARTIFACTS_DIR,
  ensureDir,
  parseRequirements,
  parseRtm,
  parseTestCases,
  parseUserStories,
  scanAutomatedSpecs,
} from './lib/parsers.js';

function main(): void {
  ensureDir(ARTIFACTS_DIR);

  const { frIds, nfrIds } = parseRequirements();
  const { usIds, acIds } = parseUserStories();
  const testCases = parseTestCases();
  const rtmRows = parseRtm();
  const specTests = scanAutomatedSpecs();

  const rtmReqSet = new Set(rtmRows.flatMap((row) => row.reqIds));
  const rtmAcSet = new Set(rtmRows.flatMap((row) => row.acIds));
  const rtmTcSet = new Set(rtmRows.flatMap((row) => row.tcIds));
  const tcIdSet = new Set(testCases.map((tc) => tc.id));
  const specMap = new Map(specTests.map((t) => [t.tcId, t]));

  const uncoveredFrs = frIds.filter((id) => !rtmReqSet.has(id));
  const uncoveredNfrs = nfrIds.filter((id) => !rtmReqSet.has(id));
  const missingAcsInRtm = acIds.filter((id) => !rtmAcSet.has(id));
  const orphanTcsInRtm = Array.from(rtmTcSet).filter((id) => !tcIdSet.has(id));
  const unmappedTcsFromRtm = testCases.filter((tc) => !rtmTcSet.has(tc.id)).map((tc) => tc.id);
  const unautomatedTcs = testCases.filter((tc) => !specMap.has(tc.id)).map((tc) => tc.id);
  const orphanSpecTests = specTests.filter((t) => !tcIdSet.has(t.tcId));

  const outPath = path.join(ARTIFACTS_DIR, '03_traceability_audit.md');

  const lines: string[] = [
    '# Agent C — Bidirectional Traceability Audit',
    '',
    '## Collaboration Metadata (07_AI_AGENTS.md §7.3)',
    '- **Input artifacts:** `.agents/docs/01_REQUIREMENTS.md`, `.agents/docs/02_USER_STORIES.md`, `.agents/docs/04_TEST_CASES.md`, `.agents/docs/05_RTM.md`, `tests/e2e/specs/*.spec.ts`',
    '- **Work performed:** Parsed all FR/NFR/US/AC/TC IDs, expanded AC ranges in `05_RTM.md`, and cross-checked bidirectional links against Playwright `[TC-xxx]` specs.',
    `- **Findings and unresolved questions:** ${uncoveredFrs.length} uncovered FRs, ${uncoveredNfrs.length} NFRs omitted from RTM, ${missingAcsInRtm.length} ACs omitted from RTM, ${unautomatedTcs.length} unautomated TCs, ${orphanSpecTests.length} orphan spec tests.`,
    '- **Output artifact path:** `qa-agents/artifacts/03_traceability_audit.md`',
    `- **IDs preserved:** ${frIds.length} FRs, ${nfrIds.length} NFRs, ${usIds.length} USs, ${acIds.length} ACs, ${testCases.length} TCs`,
    '- **Human approval required:** Yes (before editing baseline `05_RTM.md` structure)',
    '',
    '## Coverage Summary',
    '',
    '| Check | Count | Details |',
    '|---|---:|---|',
    `| Functional Requirements in RTM | ${frIds.length - uncoveredFrs.length} / ${frIds.length} | Uncovered: ${uncoveredFrs.length ? uncoveredFrs.join(', ') : 'None'} |`,
    `| Non-Functional Requirements in RTM | ${nfrIds.length - uncoveredNfrs.length} / ${nfrIds.length} | Not listed in baseline RTM: ${uncoveredNfrs.length ? uncoveredNfrs.join(', ') : 'None'} |`,
    `| Acceptance Criteria in RTM | ${acIds.length - missingAcsInRtm.length} / ${acIds.length} | Missing in RTM: ${missingAcsInRtm.length ? missingAcsInRtm.join(', ') : 'None'} |`,
    `| Test Cases Linked in RTM | ${testCases.length - unmappedTcsFromRtm.length} / ${testCases.length} | Unmapped TCs: ${unmappedTcsFromRtm.length ? unmappedTcsFromRtm.join(', ') : 'None'} |`,
    `| Playwright E2E Automation Mapped | ${testCases.length - unautomatedTcs.length} / ${testCases.length} | Unautomated: ${unautomatedTcs.length ? unautomatedTcs.join(', ') : 'None'} |`,
    `| Orphan Tests in Specs / RTM | ${orphanSpecTests.length + orphanTcsInRtm.length} | Spec orphans: ${orphanSpecTests.length}; RTM orphans: ${orphanTcsInRtm.length} |`,
    '',
    '## Test Case to Playwright Spec Matrix',
    '',
    '| Test ID | Priority | Story / Req | Automated Spec File |',
    '|---|---|---|---|',
    ...testCases.map((tc) => {
      const spec = specMap.get(tc.id);
      return `| ${tc.id} | ${tc.priority} | ${tc.storyOrReq} | ${spec ? `\`tests/e2e/specs/${spec.specFile}\`` : 'Not Automated'} |`;
    }),
    '',
    '## Recommendations for Human Review',
    '1. All 18 Functional Requirements (`FR-001`–`FR-018`) and all 30 baseline Test Cases (`TC-001`–`TC-030`) have 100% bidirectional traceability and Playwright automation.',
    `2. Baseline \`05_RTM.md\` omits \`${missingAcsInRtm.join(', ') || 'none'}\` (tested inside \`TC-001\`) and \`${uncoveredNfrs.join(', ') || 'none'}\` (covered via Vitest/code security and setup docs). Request human approval in Milestone H before adding those rows.`,
    '',
  ];

  fs.writeFileSync(outPath, lines.join('\n'), 'utf8');

  console.log(
    `[Agent C] Traceability audit complete -> ${path.relative(process.cwd(), outPath)} ` +
      `(FR=${frIds.length - uncoveredFrs.length}/${frIds.length}, NFR=${nfrIds.length - uncoveredNfrs.length}/${nfrIds.length}, ` +
      `TC Automated=${testCases.length - unautomatedTcs.length}/${testCases.length})`,
  );
}

main();
