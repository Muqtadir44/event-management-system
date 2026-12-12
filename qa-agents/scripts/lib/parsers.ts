import fs from 'node:fs';
import path from 'node:path';

export const ROOT_DIR = process.cwd();
export const DOCS_DIR = path.join(ROOT_DIR, '.agents', 'docs');
export const SPECS_DIR = path.join(ROOT_DIR, 'tests', 'e2e', 'specs');
export const ARTIFACTS_DIR = path.join(ROOT_DIR, 'qa-agents', 'artifacts');
export const PLAYWRIGHT_RESULTS_PATH = path.join(ROOT_DIR, 'test-results', 'results.json');

export interface TestCaseDef {
  id: string;
  storyOrReq: string;
  scenario: string;
  priority: string;
}

export interface RtmRow {
  reqLabel: string;
  reqIds: string[];
  acIds: string[];
  tcIds: string[];
  automationPlanned: string;
  executionStatus: string;
}

export interface AutomatedSpecTest {
  tcId: string;
  title: string;
  specFile: string;
}

export interface ParsedExecutionCase {
  tcId: string;
  title: string;
  specFile: string;
  module: string;
  status: 'Passed' | 'Failed' | 'Skipped';
  durationMs: number;
  errorMessage: string | null;
  attachments: Array<{ name: string; path?: string; contentType?: string }>;
}

export interface ParsedExecutionReport {
  hasExecutionData: boolean;
  startTime: string | null;
  durationMs: number;
  playwrightVersion: string | null;
  baseURL: string | null;
  userAgent: string | null;
  stats: {
    expected: number;
    unexpected: number;
    skipped: number;
    flaky: number;
  };
  cases: ParsedExecutionCase[];
}

export interface DefectRecord {
  id: string;
  title: string;
  module: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  priority: 'P0' | 'P1' | 'P2' | 'P3';
  status: string;
  linkedReq: string;
  linkedTc: string;
  classification: string;
  resolution?: string;
}

export interface DefectsRegistry {
  openProductDefects: DefectRecord[];
  resolvedAutomationIssues: DefectRecord[];
}

export function ensureDir(dirPath: string): void {
  fs.mkdirSync(dirPath, { recursive: true });
}

function uniqueSorted(items: string[]): string[] {
  return Array.from(new Set(items)).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

export function expandAcReferences(text: string): string[] {
  const results = new Set<string>();

  const rangePattern = /(AC-\d{3})\.(\d+)\s*[–-]\s*(?:AC-\d{3}\.)?(\d+)/g;
  for (const match of text.matchAll(rangePattern)) {
    const prefix = match[1];
    const start = Number(match[2]);
    const end = Number(match[3]);
    if (!Number.isNaN(start) && !Number.isNaN(end) && end >= start && end - start <= 20) {
      for (let i = start; i <= end; i += 1) {
        results.add(`${prefix}.${i}`);
      }
    }
  }

  for (const match of text.matchAll(/AC-\d{3}\.\d+/g)) {
    results.add(match[0]);
  }

  return uniqueSorted(Array.from(results));
}

export function parseRequirements(): { frIds: string[]; nfrIds: string[] } {
  const content = fs.readFileSync(path.join(DOCS_DIR, '01_REQUIREMENTS.md'), 'utf8');
  const frIds = Array.from(content.matchAll(/^\|\s*(FR-\d{3})\s*\|/gm)).map((m) => m[1]);
  const nfrIds = Array.from(content.matchAll(/^\|\s*(NFR-\d{3})\s*\|/gm)).map((m) => m[1]);
  return {
    frIds: uniqueSorted(frIds),
    nfrIds: uniqueSorted(nfrIds),
  };
}

export function parseUserStories(): { usIds: string[]; acIds: string[] } {
  const content = fs.readFileSync(path.join(DOCS_DIR, '02_USER_STORIES.md'), 'utf8');
  const usIds = Array.from(content.matchAll(/^###\s+(US-\d{3}):/gm)).map((m) => m[1]);
  const acIds = Array.from(content.matchAll(/^-\s+(AC-\d{3}\.\d+):/gm)).map((m) => m[1]);
  return {
    usIds: uniqueSorted(usIds),
    acIds: uniqueSorted(acIds),
  };
}

export function parseTestCases(): TestCaseDef[] {
  const content = fs.readFileSync(path.join(DOCS_DIR, '04_TEST_CASES.md'), 'utf8');
  const cases: TestCaseDef[] = [];

  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('| TC-')) {
      continue;
    }
    const cols = trimmed
      .split('|')
      .slice(1, -1)
      .map((c) => c.trim());
    if (cols.length >= 7) {
      cases.push({
        id: cols[0],
        storyOrReq: cols[1],
        scenario: cols[2],
        priority: cols[6],
      });
    }
  }

  return cases;
}

export function parseRtm(): RtmRow[] {
  const content = fs.readFileSync(path.join(DOCS_DIR, '05_RTM.md'), 'utf8');
  const rows: RtmRow[] = [];

  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('|')) {
      continue;
    }
    const cols = trimmed
      .split('|')
      .slice(1, -1)
      .map((c) => c.trim());
    if (cols.length < 5) {
      continue;
    }
    const reqCol = cols[0];
    if (!/(FR|NFR)-\d{3}/.test(reqCol)) {
      continue;
    }
    const reqIds = Array.from(reqCol.matchAll(/(?:FR|NFR|US)-\d{3}/g)).map((m) => m[0]);
    const acIds = expandAcReferences(cols[1]);
    const tcIds = uniqueSorted(Array.from(cols[2].matchAll(/TC-\d{3}/g)).map((m) => m[0]));

    rows.push({
      reqLabel: reqCol,
      reqIds,
      acIds,
      tcIds,
      automationPlanned: cols[3],
      executionStatus: cols[4],
    });
  }

  return rows;
}

export function scanAutomatedSpecs(): AutomatedSpecTest[] {
  if (!fs.existsSync(SPECS_DIR)) {
    return [];
  }

  const files = fs
    .readdirSync(SPECS_DIR)
    .filter((file) => file.endsWith('.spec.ts'))
    .sort();
  const discovered: AutomatedSpecTest[] = [];

  for (const file of files) {
    const content = fs.readFileSync(path.join(SPECS_DIR, file), 'utf8');
    const regex = /test\(\s*['"`](\[(TC-\d{3})\][^'"`]*)['"`]/g;
    for (const match of content.matchAll(regex)) {
      discovered.push({
        tcId: match[2],
        title: match[1],
        specFile: file,
      });
    }
  }

  return discovered;
}

interface RawPwAttachment {
  name: string;
  path?: string;
  contentType?: string;
}

interface RawPwResult {
  status?: string;
  duration?: number;
  errors?: Array<{ message?: string }>;
  attachments?: RawPwAttachment[];
}

interface RawPwSpec {
  title?: string;
  file?: string;
  tests?: Array<{ results?: RawPwResult[] }>;
}

interface RawPwSuite {
  title?: string;
  file?: string;
  specs?: RawPwSpec[];
  suites?: RawPwSuite[];
}

interface RawPwJson {
  config?: {
    version?: string;
    filteredProjects?: Array<{
      use?: {
        baseURL?: string;
        userAgent?: string;
      };
    }>;
  };
  suites?: RawPwSuite[];
  stats?: {
    startTime?: string;
    duration?: number;
    expected?: number;
    unexpected?: number;
    skipped?: number;
    flaky?: number;
  };
}

export function parsePlaywrightResults(): ParsedExecutionReport {
  if (!fs.existsSync(PLAYWRIGHT_RESULTS_PATH)) {
    return {
      hasExecutionData: false,
      startTime: null,
      durationMs: 0,
      playwrightVersion: null,
      baseURL: null,
      userAgent: null,
      stats: { expected: 0, unexpected: 0, skipped: 0, flaky: 0 },
      cases: [],
    };
  }

  const raw = JSON.parse(fs.readFileSync(PLAYWRIGHT_RESULTS_PATH, 'utf8')) as RawPwJson;
  const cases: ParsedExecutionCase[] = [];

  const visitSuite = (suite: RawPwSuite, fallbackFile: string) => {
    const currentFile = suite.file || fallbackFile;
    for (const spec of suite.specs ?? []) {
      const title = spec.title || '';
      const tcMatch = title.match(/\[(TC-\d{3})\]/);
      const tcId = tcMatch ? tcMatch[1] : 'UNMAPPED';
      const specFile = path.basename(spec.file || currentFile || 'unknown.spec.ts');
      const moduleName = specFile.replace(/\.spec\.ts$/, '');

      const lastResult = spec.tests?.[0]?.results?.slice(-1)[0];
      const rawStatus = lastResult?.status || 'skipped';
      const status: 'Passed' | 'Failed' | 'Skipped' =
        rawStatus === 'passed' ? 'Passed' : rawStatus === 'skipped' ? 'Skipped' : 'Failed';

      const errorMessage =
        lastResult?.errors && lastResult.errors.length > 0
          ? lastResult.errors
              .map((e) => e.message || '')
              .filter(Boolean)
              .join('\n')
          : null;

      cases.push({
        tcId,
        title,
        specFile,
        module: moduleName,
        status,
        durationMs: lastResult?.duration ?? 0,
        errorMessage,
        attachments: (lastResult?.attachments ?? []).map((att) => ({
          name: att.name,
          path: att.path,
          contentType: att.contentType,
        })),
      });
    }

    for (const child of suite.suites ?? []) {
      visitSuite(child, currentFile);
    }
  };

  for (const suite of raw.suites ?? []) {
    visitSuite(suite, suite.file || '');
  }

  cases.sort((a, b) => a.tcId.localeCompare(b.tcId, undefined, { numeric: true }));

  const firstUse = raw.config?.filteredProjects?.[0]?.use;
  return {
    hasExecutionData: true,
    startTime: raw.stats?.startTime ?? null,
    durationMs: Math.round(raw.stats?.duration ?? 0),
    playwrightVersion: raw.config?.version ?? null,
    baseURL: firstUse?.baseURL ?? null,
    userAgent: firstUse?.userAgent ?? null,
    stats: {
      expected: raw.stats?.expected ?? 0,
      unexpected: raw.stats?.unexpected ?? 0,
      skipped: raw.stats?.skipped ?? 0,
      flaky: raw.stats?.flaky ?? 0,
    },
    cases,
  };
}

export function loadDefectsRegistry(): DefectsRegistry {
  const defectsPath = path.join(ARTIFACTS_DIR, 'defects.json');
  if (!fs.existsSync(defectsPath)) {
    return { openProductDefects: [], resolvedAutomationIssues: [] };
  }
  return JSON.parse(fs.readFileSync(defectsPath, 'utf8')) as DefectsRegistry;
}
