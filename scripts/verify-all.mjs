#!/usr/bin/env node
/** Runs every release gate in order, records real exit codes, then writes the acceptance report. */
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';

const root = new URL('..', import.meta.url).pathname;
const steps = [
  ['lint', 'npm run lint'],
  ['typecheck', 'npm run typecheck'],
  ['test', 'npm test'],
  ['check:forbidden', 'npm run check:forbidden'],
  ['build', 'npm run build'],
  ['test:e2e', 'npm run test:e2e'],
];
const out = [];
for (const [name, cmd] of steps) {
  const t = Date.now();
  const r = spawnSync(cmd, { cwd: root, shell: true, stdio: 'inherit' });
  out.push({ name, cmd, exitCode: r.status ?? 1, ms: Date.now() - t });
}
mkdirSync(root + 'reports', { recursive: true });
writeFileSync(root + 'reports/commands.json', JSON.stringify(out, null, 2));
const rep = spawnSync('node scripts/acceptance-report.mjs --pre-deploy', { cwd: root, shell: true, stdio: 'inherit' });
const failed = out.filter((x) => x.exitCode !== 0);
if (failed.length) console.error(`Failed gates: ${failed.map((x) => x.name).join(', ')}`);
process.exit(failed.length || rep.status ? 1 : 0);
