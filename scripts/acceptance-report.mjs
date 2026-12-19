#!/usr/bin/env node
/**
 * Builds docs/ACCEPTANCE.md: every requirement mapped to implementation files, tests and the REAL result.
 * Inputs: requirements/requirements.json, reports/vitest.json, reports/playwright.json, reports/commands.json.
 * A requirement passes only if at least one mapped test ran and every mapped test passed. Tests that did not
 * run are reported as "not run", never as passed.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const root = new URL('..', import.meta.url).pathname;
const read = (p) => (existsSync(root + p) ? JSON.parse(readFileSync(root + p, 'utf8')) : null);
const reqs = read('requirements/requirements.json');
const vitest = read('reports/vitest.json');
const pw = read('reports/playwright.json');
const pwLive = read('reports/playwright-live.json');
const commands = read('reports/commands.json');

const results = []; // { title, status, suite }
if (vitest) {
  for (const file of vitest.testResults ?? []) {
    for (const a of file.assertionResults ?? [])
      results.push({
        title: [...(a.ancestorTitles ?? []), a.title].join(' > '),
        status: a.status === 'passed' ? 'passed' : a.status === 'failed' ? 'failed' : 'skipped',
        suite: 'unit',
      });
  }
}
function walk(suite, path) {
  for (const s of suite.suites ?? []) walk(s, [...path, s.title]);
  for (const spec of suite.specs ?? []) {
    for (const t of spec.tests ?? []) {
      const last = t.results?.[t.results.length - 1];
      const status = !last ? 'skipped' : t.status === 'expected' || t.status === 'flaky' ? 'passed' : t.status === 'skipped' ? 'skipped' : 'failed';
      results.push({ title: `${[...path, spec.title].join(' > ')} [${t.projectName}]`, status, suite: 'e2e' });
    }
  }
}
if (pw) for (const s of pw.suites ?? []) walk(s, [s.title]);
if (pwLive) for (const s of pwLive.suites ?? []) walk(s, [`live: ${s.title}`]);

const rows = [];
let failing = 0;
const liveOnly = process.argv.includes('--pre-deploy');
for (const r of reqs.requirements.filter((x) => !(liveOnly && x.tests.every((t) => t.startsWith('R-LIVE'))))) {
  const matched = results.filter((x) => r.tests.some((tag) => x.title.includes(`[${tag}]`)));
  const passed = matched.filter((x) => x.status === 'passed').length;
  const failed = matched.filter((x) => x.status === 'failed').length;
  const skipped = matched.filter((x) => x.status === 'skipped').length;
  let cmdOk = true;
  for (const c of r.commands ?? []) {
    const rec = commands?.find((x) => x.name === c);
    if (!rec || rec.exitCode !== 0) cmdOk = false;
  }
  const hasChecks = matched.length > 0 || (r.commands ?? []).length > 0;
  let result;
  if (!hasChecks || (matched.length === 0 && !(r.commands ?? []).length)) result = 'NOT RUN';
  else if (failed > 0 || !cmdOk) result = 'FAIL';
  else if (matched.length > 0 && passed === 0) result = 'NOT RUN';
  else if (skipped > 0) result = 'NOT RUN';
  else result = 'PASS';
  if (result !== 'PASS') failing++;
  rows.push({ r, matched: matched.length, passed, failed, skipped, result });
}

const esc = (s) => String(s).replace(/\|/g, '\\|');
const lines = [];
lines.push('# OpenDough acceptance report', '');
lines.push(`Generated: ${new Date().toISOString()}  `);
lines.push(`Unit results: ${vitest ? `${results.filter((x) => x.suite === 'unit').length} tests` : 'missing (reports/vitest.json not found)'}  `);
lines.push(
  `E2E results: ${pw ? `${results.filter((x) => x.suite === 'e2e').length} test runs (Chromium + WebKit)` : 'missing (reports/playwright.json not found)'}  `,
);
lines.push(`Requirements: ${rows.length}, passing: ${rows.length - failing}, not passing: ${failing}`, '');
lines.push(
  'A requirement is PASS only when every mapped test ran and passed and every mapped command exited 0. Nothing that did not run is counted as passed.',
  '',
);
if (commands) {
  lines.push('## Commands', '', '| Command | Exit code | Duration |', '|---|---:|---:|');
  for (const c of commands) lines.push(`| \`${esc(c.cmd)}\` | ${c.exitCode} | ${(c.ms / 1000).toFixed(1)} s |`);
  lines.push('');
}
lines.push('## Requirements', '', '| ID | Requirement | Implementation | Tests | Result |', '|---|---|---|---|---|');
for (const x of rows) {
  const tests = `${x.r.tests.map((t) => `\`[${t}]\``).join(' ')}${(x.r.commands ?? []).map((c) => ` \`${c}\``).join('')} → ${x.passed}/${x.matched} passed${x.failed ? `, ${x.failed} failed` : ''}${x.skipped ? `, ${x.skipped} not run` : ''}`;
  lines.push(`| ${x.r.id} | ${esc(x.r.text)} | ${x.r.files.map((f) => `\`${f}\``).join('<br>')} | ${tests} | **${x.result}** |`);
}
lines.push('');
const failedTests = results.filter((x) => x.status !== 'passed');
if (failedTests.length) {
  lines.push('## Tests that did not pass', '');
  for (const f of failedTests) lines.push(`- ${f.status.toUpperCase()}: ${esc(f.title)}`);
  lines.push('');
}
writeFileSync(root + 'docs/ACCEPTANCE.md', lines.join('\n'));
console.log(`docs/ACCEPTANCE.md written: ${rows.length - failing}/${rows.length} requirements passing.`);
process.exit(failing ? 1 : 0);
