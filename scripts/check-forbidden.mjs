#!/usr/bin/env node
/**
 * Fails when production code or tests contain deferred-work markers, filler content or disabled tests.
 * Dependencies, generated output and the specification (project.md) are not scanned.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const SCAN = ['src', 'tests', 'e2e', 'scripts', 'index.html', 'README.md', 'CONTRIBUTING.md', 'docs', '.github'];
const SKIP_DIRS = new Set(['node_modules', 'dist', 'dev-dist', 'coverage', 'reports', 'playwright-report', 'test-results', '.git']);
const SKIP_FILES = new Set(['project.md', 'scripts/check-forbidden.mjs', 'docs/ACCEPTANCE.md']);
const EXT = /\.(ts|tsx|js|mjs|cjs|css|html|md|json|ya?ml)$/;

const RULES = [
  { re: /\b(TODO|FIXME|XXX|HACK|TBD)\b/, why: 'deferred-work marker' },
  { re: /lorem ipsum/i, why: 'filler text' },
  { re: /coming soon|yakında/i, why: '"coming soon" content' },
  { re: /not implemented|henüz uygulanmadı/i, why: 'unimplemented feature' },
  { re: /\b(it|test|describe)\.(skip|only|todo|fixme)\s*\(/, why: 'skipped or focused test' },
  { re: /\b(xit|xdescribe|fit|fdescribe)\s*\(/, why: 'skipped or focused test' },
  { re: /placeholder (image|text|data|content|photo)/i, why: 'placeholder content' },
  { re: /\b(dummy|mock) (data|record|recipe|photo|score|stat)/i, why: 'mock production data' },
];

const hits = [];
function walk(p) {
  const rel = relative(ROOT, p);
  let st;
  try {
    st = statSync(p);
  } catch {
    return;
  }
  if (st.isDirectory()) {
    if (SKIP_DIRS.has(p.split('/').pop())) return;
    for (const f of readdirSync(p)) walk(join(p, f));
    return;
  }
  if (!EXT.test(p) || SKIP_FILES.has(rel)) return;
  const lines = readFileSync(p, 'utf8').split('\n');
  lines.forEach((line, i) => {
    for (const r of RULES) if (r.re.test(line)) hits.push(`${rel}:${i + 1}  ${r.why}: ${line.trim().slice(0, 120)}`);
  });
}

for (const s of SCAN) walk(join(ROOT, s));
if (hits.length) {
  console.error(`check:forbidden found ${hits.length} problem(s):\n${hits.join('\n')}`);
  process.exit(1);
}
console.log('check:forbidden: no forbidden markers found.');
